const express = require("express");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const { Pool } = require("pg");
const path = require("path");
const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");
const searchRoutes = require("./routes/searchRoutes");
const userRoutes = require("./routes/userRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const collectionRoutes = require("./routes/collectionRoutes");
const validatorRoutes = require("./routes/validatorRoutes");
const interestRoutes = require("./routes/interestRoutes");
const messageRoutes = require("./routes/messageRoutes");
const { notFoundHandler, errorHandler } = require("./middlewares/handleErrors");
const { sequelize, Post, User, Media, Tag, Rating, Notification } = require("./models");
const { applyMediaVisibilityToPosts } = require("./utils/mediaVisibility");

const app = express();
// Nombre de la cookie de sesión y confianza en proxy inverso (Vercel)
const SESSION_COOKIE_NAME = "connect.sid";

app.set("trust proxy", 1);

// Renderizado 100% server-side con PUG
app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const getSessionPool = () => {
    if (process.env.DATABASE_URL) {
        const dbUrl = new URL(process.env.DATABASE_URL);
        return new Pool({
            host: dbUrl.hostname,
            port: Number.parseInt(dbUrl.port, 10) || 5432,
            database: dbUrl.pathname.slice(1),
            user: decodeURIComponent(dbUrl.username),
            password: decodeURIComponent(dbUrl.password),
            ssl: {
                require: true,
                rejectUnauthorized: false
            }
        });
    }

    return new Pool({
        host: process.env.DB_HOST || "localhost",
        port: Number.parseInt(process.env.DB_PORT, 10) || 5432,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD
    });
};

const sessionPool = getSessionPool();

// Sesiones persistentes en PostgreSQL con cookie httpOnly y renovación por actividad (rolling)
app.use(
    session({
        store: new PgSession({
            pool: sessionPool,
            tableName: "session",
            createTableIfMissing: true
        }),
        secret: process.env.SESSION_SECRET || "fotaza_session_secret",
        resave: false,
        saveUninitialized: false,
        rolling: true,
        name: SESSION_COOKIE_NAME,
        cookie: {
            secure: process.env.NODE_ENV === "production",
            httpOnly: true,
            maxAge: 10 * 60 * 1000
        }
    })
);
// Middleware global: hidrata req.currentUser / res.locals e invalida sesiones de cuentas inactivas
app.use(async (req, res, next) => {
    req.currentUser = null;

    if (!req.session?.userId) {
        res.locals.sessionUser = null;
        return next();
    }

    try {
        const currentUser = await User.findByPk(req.session.userId, {
            attributes: ["id", "username", "email", "role", "status"]
        });

        if (!currentUser || currentUser.status !== "active") {
            return req.session.destroy((error) => {
                if (error) {
                    return next(error);
                }

                res.clearCookie(SESSION_COOKIE_NAME);

                if (req.accepts("html")) {
                    return res.redirect("/auth/login");
                }

                return res.status(401).json({
                    message: "Tu sesión ya no es válida. Inicia sesión nuevamente."
                });
            });
        }

        req.currentUser = currentUser;
        res.locals.sessionUser = currentUser;

        // Contar notificaciones no leídas
        const unreadCount = await Notification.count({
            where: {
                user_id: currentUser.id,
                is_read: false
            }
        });
        res.locals.unreadNotifications = unreadCount;

        return next();
    } catch (error) {
        return next(error);
    }
});
app.use(express.static(path.join(__dirname, "..", "public")));

// Portada principal con criterio de balance 50/50 (destacadas + recientes)
app.get("/", async (req, res, next) => {
    try {
        const allPosts = await Post.findAll({
            where: { status: "active" },
            include: [
                {
                    model: User,
                    as: "user",
                    attributes: ["id", "username"]
                },
                {
                    model: Media,
                    as: "media",
                    attributes: ["id", "type", "url", "license", "watermark_text"]
                },
                {
                    model: Rating,
                    as: "ratings",
                    attributes: ["points"]
                },
                {
                    model: Tag,
                    as: "tags",
                    attributes: ["id", "name"],
                    through: {
                        attributes: []
                    }
                }
            ],
            order: [["created_at", "DESC"]],
            limit: 30
        });

        const postsWithStats = allPosts.map((post) => {
            const ratings = post.ratings || [];
            const count = ratings.length;
            const avg = count
                ? (ratings.reduce((sum, r) => sum + Number(r.points), 0) / count).toFixed(1)
                : "0.0";
            post.ratingCount = count;
            post.ratingAverage = avg;
            return post;
        });

        // Criterio de balance: preferencia a bien valoradas (>= 3.5 con >= 2 votos) + 50% recientes
        const wellRatedPosts = postsWithStats
            .filter((p) => p.ratingCount >= 2 && Number.parseFloat(p.ratingAverage) >= 3.5)
            .sort((a, b) => Number.parseFloat(b.ratingAverage) - Number.parseFloat(a.ratingAverage) || b.ratingCount - a.ratingCount);

        const wellRatedIds = new Set(wellRatedPosts.map((p) => p.id));

        const balancePosts = postsWithStats
            .filter((p) => !wellRatedIds.has(p.id))
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        const combined = [
            ...wellRatedPosts.slice(0, 4),
            ...balancePosts.slice(0, 4)
        ];

        const finalSelection = combined.length ? combined : postsWithStats.slice(0, 8);
        const visibleFeaturedPosts = applyMediaVisibilityToPosts(finalSelection, Boolean(req.currentUser));

        const featuredTags = await Tag.findAll({
            attributes: ["id", "name"],
            order: [["created_at", "DESC"]],
            limit: 8
        });

        res.render("index", {
            title: "Inicio",
            featuredPosts: visibleFeaturedPosts,
            featuredTags
        });
    } catch (error) {
        next(error);
    }
});

app.get("/health", async (req, res) => {
    try {
        await sequelize.authenticate();

        res.status(200).json({
            status: "ok",
            database: "connected"
        });
    } catch (error) {
        res.status(503).json({
            status: "degraded",
            database: "unavailable"
        });
    }
});

app.use("/auth", authRoutes);
app.use("/posts", postRoutes);
app.use("/search", searchRoutes);
app.use("/users", userRoutes);
app.use("/notifications", notificationRoutes);
app.use("/collections", collectionRoutes);
app.use("/validator", validatorRoutes);
app.use("/interests", interestRoutes);
app.use("/interests", messageRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

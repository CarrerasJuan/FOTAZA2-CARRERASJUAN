const express = require("express");
const session = require("express-session");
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
const { Post, User, Media, Tag, Rating } = require("./models");
const { applyMediaVisibilityToPosts } = require("./utils/mediaVisibility");

const app = express();
const SESSION_COOKIE_NAME = "connect.sid";

app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
    session({
        secret: process.env.SESSION_SECRET || "fotaza_session_secret",
        resave: false,
        saveUninitialized: false,
        name: SESSION_COOKIE_NAME
    })
);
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

        if (!currentUser) {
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
        return next();
    } catch (error) {
        return next(error);
    }
});
app.use(express.static(path.join(__dirname, "..", "public")));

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
            const avg = count ? (ratings.reduce((sum, r) => sum + r.points, 0) / count).toFixed(1) : "0.0";
            post.ratingCount = count;
            post.ratingAverage = avg;
            return post;
        });

        // Regla de balance según rúbrica: preferencia a bien valoradas con votos considerables
        const wellRatedPosts = postsWithStats
            .filter((p) => p.ratingCount >= 2 && Number.parseFloat(p.ratingAverage) >= 3.5)
            .sort((a, b) => Number.parseFloat(b.ratingAverage) - Number.parseFloat(a.ratingAverage) || b.ratingCount - a.ratingCount);

        const wellRatedIds = new Set(wellRatedPosts.map((p) => p.id));

        // Balance con publicaciones que no están en ese grupo (recientes de nuevos creadores)
        const balancePosts = postsWithStats
            .filter((p) => !wellRatedIds.has(p.id))
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        // Mezcla equilibrada: hasta 4 destacadas + hasta 4 del grupo balance
        const combined = [
            ...wellRatedPosts.slice(0, 4),
            ...balancePosts.slice(0, 4)
        ];

        const finalSelection = combined.length ? combined : postsWithStats.slice(0, 8);
        const postsWithVisibility = applyMediaVisibilityToPosts(finalSelection, Boolean(req.currentUser));

        const featuredTags = await Tag.findAll({
            attributes: ["id", "name"],
            order: [["created_at", "DESC"]],
            limit: 8
        });

        res.render("index", {
            title: "Inicio",
            featuredPosts: postsWithVisibility,
            featuredTags,
            balanceCriteria: "Criterio de balance en Home: 50% de publicaciones destacadas por alta valoración y votos considerables, y 50% de publicaciones recientes para dar visibilidad balanceada a toda la comunidad."
        });
    } catch (error) {
        next(error);
    }
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});

app.use("/auth", authRoutes);
app.use("/posts", postRoutes);
app.use("/search", searchRoutes);
app.use("/users", userRoutes);
app.use("/notifications", notificationRoutes);
app.use("/collections", collectionRoutes);
app.use("/validator", validatorRoutes);
app.use("/interests", interestRoutes);
app.use("/messages", messageRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

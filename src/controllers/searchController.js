const { User, Post, Media, Tag, Rating } = require("../models");
const { Op } = require("sequelize");
const { applyMediaVisibilityToPosts } = require("../utils/mediaVisibility");

const PUBLIC_LICENSES = ["standard", "public-domain", "cc-by"];

const index = async (req, res, next) => {
    const query = req.query.q ? req.query.q.trim() : "";
    const tagFilter = req.query.tag ? req.query.tag.trim() : "";
    const licenseFilter = req.query.license ? req.query.license.trim() : "";
    const authorFilter = req.query.author ? req.query.author.trim() : "";
    const sort = req.query.sort ? req.query.sort.trim() : "recent";

    const hasSearchAction = Boolean(query || tagFilter || licenseFilter || authorFilter || req.query.sort);

    try {
        let users = [];
        let posts = [];

        const availableTags = await Tag.findAll({
            attributes: ["id", "name"],
            order: [["name", "ASC"]]
        });

        // Construye consulta dinámica combinando texto, autor, licencia, tag y ordenamiento
        if (hasSearchAction) {
            const userSearchConditions = [];
            if (authorFilter) {
                userSearchConditions.push({ username: { [Op.iLike]: `%${authorFilter}%` } });
            } else if (query) {
                userSearchConditions.push(
                    { username: { [Op.iLike]: `%${query}%` } },
                    { email: { [Op.iLike]: `%${query}%` } }
                );
            }

            if (userSearchConditions.length) {
                users = await User.findAll({
                    where: {
                        [Op.or]: userSearchConditions
                    },
                    attributes: ["id", "username", "email", "avatar_url"]
                });
            }

            const postWhere = {
                status: "active"
            };

            if (query) {
                postWhere[Op.or] = [
                    { title: { [Op.iLike]: `%${query}%` } },
                    { description: { [Op.iLike]: `%${query}%` } }
                ];
            }

            const userInclude = {
                model: User,
                as: "user",
                attributes: ["id", "username"]
            };
            if (authorFilter) {
                userInclude.where = {
                    username: { [Op.iLike]: `%${authorFilter}%` }
                };
                userInclude.required = true;
            }

            const mediaInclude = {
                model: Media,
                as: "media",
                attributes: ["id", "type", "url", "license", "watermark_text"]
            };
            if (licenseFilter === "copyright") {
                mediaInclude.where = {
                    license: {
                        [Op.notIn]: PUBLIC_LICENSES
                    }
                };
                mediaInclude.required = true;
            } else if (licenseFilter === "no_copyright") {
                mediaInclude.where = {
                    license: {
                        [Op.in]: PUBLIC_LICENSES
                    }
                };
                mediaInclude.required = true;
            }

            const tagInclude = {
                model: Tag,
                as: "tags",
                attributes: ["id", "name"],
                through: { attributes: [] }
            };
            if (tagFilter) {
                tagInclude.where = {
                    name: { [Op.iLike]: tagFilter }
                };
                tagInclude.required = true;
            } else {
                tagInclude.required = false;
            }

            let orderCondition = [["created_at", "DESC"]];
            if (sort === "oldest") {
                orderCondition = [["created_at", "ASC"]];
            }

            const rawPosts = await Post.findAll({
                where: postWhere,
                include: [
                    userInclude,
                    mediaInclude,
                    tagInclude,
                    {
                        model: Rating,
                        as: "ratings",
                        attributes: ["points"]
                    }
                ],
                order: orderCondition
            });

            let processedPosts = rawPosts.map((post) => {
                const ratings = post.ratings || [];
                const count = ratings.length;
                const avg = count
                    ? (ratings.reduce((sum, r) => sum + Number(r.points), 0) / count).toFixed(1)
                    : "0.0";
                post.ratingCount = count;
                post.ratingAverage = avg;
                return post;
            });

            if (sort === "rating") {
                processedPosts = processedPosts.sort((a, b) => {
                    const avgDiff = Number.parseFloat(b.ratingAverage) - Number.parseFloat(a.ratingAverage);
                    if (avgDiff !== 0) return avgDiff;
                    return b.ratingCount - a.ratingCount;
                });
            }

            posts = applyMediaVisibilityToPosts(processedPosts, Boolean(req.currentUser));
        }

        return res.status(200).render("search/index", {
            title: "Búsqueda avanzada",
            query,
            tagFilter,
            licenseFilter,
            authorFilter,
            sort,
            hasSearchAction,
            availableTags,
            users,
            posts
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    index
};

const { User, Post, Media, Tag, Rating } = require("../models");
const { Op } = require("sequelize");
const { applyMediaVisibilityToPosts } = require("../utils/mediaVisibility");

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

        // All tags for filter dropdown
        const availableTags = await Tag.findAll({
            attributes: ["id", "name"],
            order: [["name", "ASC"]]
        });

        if (hasSearchAction) {
            // Find users matching query or authorFilter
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

            // Build Post filters
            const postWhere = {
                status: "active"
            };

            if (query) {
                postWhere[Op.or] = [
                    { title: { [Op.iLike]: `%${query}%` } },
                    { description: { [Op.iLike]: `%${query}%` } }
                ];
            }

            // User include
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

            // Media include
            const mediaInclude = {
                model: Media,
                as: "media",
                attributes: ["id", "type", "url", "license", "watermark_text"]
            };
            if (licenseFilter === "copyright") {
                mediaInclude.where = { license: "copyright" };
                mediaInclude.required = true;
            } else if (licenseFilter === "no_copyright") {
                mediaInclude.where = {
                    license: {
                        [Op.in]: ["standard", "public-domain", "cc-by"]
                    }
                };
                mediaInclude.required = true;
            }

            // Tag include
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

            // Order condition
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

            // Calculate rating metrics on posts
            let processedPosts = rawPosts.map((post) => {
                const ratings = post.ratings || [];
                const count = ratings.length;
                const avg = count ? (ratings.reduce((sum, r) => sum + r.points, 0) / count).toFixed(1) : "0.0";
                post.ratingCount = count;
                post.ratingAverage = avg;
                return post;
            });

            // If sorted by rating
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

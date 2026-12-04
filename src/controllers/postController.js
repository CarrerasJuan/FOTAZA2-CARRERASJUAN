const { Op } = require("sequelize");
const {
    Post,
    User,
    Media,
    Comment,
    Rating,
    Report,
    Collection,
    Interest,
    Message,
    Tag,
    PostTag,
    Follow,
    CollectionItem,
    Notification,
    NotificationComment,
    NotificationRating,
    NotificationReport,
    NotificationInterest
} = require("../models");
const { applyMediaVisibilityToPost, applyMediaVisibilityToPosts } = require("../utils/mediaVisibility");
const postWriteController = require("./postWriteController");

const parsePostId = (value) => {
    const parsedId = Number.parseInt(value, 10);
    return Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null;
};

const parseTagId = (value) => {
    const parsedId = Number.parseInt(value, 10);
    return Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null;
};

const ACTIVE_REPORT_STATUSES = ["pending", "active"];
const DEFAULT_MEDIA_LICENSE = "standard";
const PRESET_MEDIA_LICENSES = new Set(["standard", "copyright", "cc-by", "cc-by-nc", "public-domain"]);

const getActiveReportCount = async (postId) => {
    return Report.count({
        where: {
            post_id: postId,
            comment_id: null,
            status: {
                [Op.in]: ACTIVE_REPORT_STATUSES
            }
        }
    });
};

const deletePostDependencies = async (postId) => {
    const comments = await Comment.findAll({
        where: {
            post_id: postId
        },
        attributes: ["id"]
    });
    const commentIds = comments.map((comment) => comment.id);

    const reportWhereConditions = [{ post_id: postId }];
    if (commentIds.length) {
        reportWhereConditions.push({
            comment_id: {
                [Op.in]: commentIds
            }
        });
    }

    const reports = await Report.findAll({
        where: {
            [Op.or]: reportWhereConditions
        },
        attributes: ["id"]
    });
    const reportIds = reports.map((report) => report.id);

    if (reportIds.length) {
        const notificationReportRows = await NotificationReport.findAll({
            where: {
                report_id: {
                    [Op.in]: reportIds
                }
            },
            attributes: ["notification_id"]
        });
        const notificationIds = notificationReportRows.map((row) => row.notification_id);

        await NotificationReport.destroy({
            where: {
                report_id: {
                    [Op.in]: reportIds
                }
            }
        });

        if (notificationIds.length) {
            await Notification.destroy({
                where: {
                    id: {
                        [Op.in]: notificationIds
                    }
                }
            });
        }

        await Report.destroy({
            where: {
                id: {
                    [Op.in]: reportIds
                }
            }
        });
    }

    if (commentIds.length) {
        const notificationCommentRows = await NotificationComment.findAll({
            where: {
                comment_id: {
                    [Op.in]: commentIds
                }
            },
            attributes: ["notification_id"]
        });
        const notificationIds = notificationCommentRows.map((row) => row.notification_id);

        await NotificationComment.destroy({
            where: {
                comment_id: {
                    [Op.in]: commentIds
                }
            }
        });

        if (notificationIds.length) {
            await Notification.destroy({
                where: {
                    id: {
                        [Op.in]: notificationIds
                    }
                }
            });
        }

        await Comment.destroy({
            where: {
                id: {
                    [Op.in]: commentIds
                }
            }
        });
    }

    const ratings = await Rating.findAll({
        where: {
            post_id: postId
        },
        attributes: ["id"]
    });
    const ratingIds = ratings.map((rating) => rating.id);

    if (ratingIds.length) {
        const notificationRatingRows = await NotificationRating.findAll({
            where: {
                rating_id: {
                    [Op.in]: ratingIds
                }
            },
            attributes: ["notification_id"]
        });
        const notificationIds = notificationRatingRows.map((row) => row.notification_id);

        await NotificationRating.destroy({
            where: {
                rating_id: {
                    [Op.in]: ratingIds
                }
            }
        });

        if (notificationIds.length) {
            await Notification.destroy({
                where: {
                    id: {
                        [Op.in]: notificationIds
                    }
                }
            });
        }

        await Rating.destroy({
            where: {
                id: {
                    [Op.in]: ratingIds
                }
            }
        });
    }

    const interests = await Interest.findAll({
        where: {
            post_id: postId
        },
        attributes: ["id"]
    });
    const interestIds = interests.map((interest) => interest.id);

    if (interestIds.length) {
        await Message.destroy({
            where: {
                interest_id: {
                    [Op.in]: interestIds
                }
            }
        });

        const notificationInterestRows = await NotificationInterest.findAll({
            where: {
                interest_id: {
                    [Op.in]: interestIds
                }
            },
            attributes: ["notification_id"]
        });
        const notificationIds = notificationInterestRows.map((row) => row.notification_id);

        await NotificationInterest.destroy({
            where: {
                interest_id: {
                    [Op.in]: interestIds
                }
            }
        });

        if (notificationIds.length) {
            await Notification.destroy({
                where: {
                    id: {
                        [Op.in]: notificationIds
                    }
                }
            });
        }

        await Interest.destroy({
            where: {
                id: {
                    [Op.in]: interestIds
                }
            }
        });
    }

    await CollectionItem.destroy({
        where: {
            post_id: postId
        }
    });

    await PostTag.destroy({
        where: {
            post_id: postId
        }
    });

    await Media.destroy({
        where: {
            post_id: postId
        }
    });
};

const buildEditValues = (post, overrides = {}) => {
    const currentMedia = post.media && post.media.length ? post.media[0] : null;
    const currentLicense = currentMedia ? currentMedia.license : "";
    const usesPresetLicense = PRESET_MEDIA_LICENSES.has(currentLicense);

    return {
        title: overrides.title ?? post.title,
        description: overrides.description ?? (post.description || ""),
        comments_enabled: overrides.comments_enabled ?? post.comments_enabled,
        media_url: overrides.media_url ?? (currentMedia ? currentMedia.url : ""),
        license_option: overrides.license_option ?? (usesPresetLicense ? currentLicense : DEFAULT_MEDIA_LICENSE),
        license_custom: overrides.license_custom ?? (currentMedia && !usesPresetLicense ? currentLicense : ""),
        watermark_text: overrides.watermark_text ?? (currentMedia ? (currentMedia.watermark_text || "") : ""),
        tags: overrides.tags ?? (post.tags && post.tags.length ? post.tags.map((tag) => tag.name).join(", ") : "")
    };
};

const buildCreateValues = (overrides = {}) => {
    return {
        title: overrides.title ?? "",
        description: overrides.description ?? "",
        comments_enabled: overrides.comments_enabled ?? true,
        media_url: overrides.media_url ?? "",
        license_option: overrides.license_option ?? DEFAULT_MEDIA_LICENSE,
        license_custom: overrides.license_custom ?? "",
        watermark_text: overrides.watermark_text ?? "",
        tags: overrides.tags ?? ""
    };
};

const postFeedInclude = [
    {
        model: User,
        as: "user",
        attributes: ["id", "username", "avatar_url"]
    },
    {
        model: Media,
        as: "media",
        attributes: ["id", "type", "url", "license", "watermark_text", "created_at"]
    },
    {
        model: Rating,
        as: "ratings",
        attributes: ["id", "user_id", "points"]
    },
    {
        model: Comment,
        as: "comments",
        attributes: ["id", "user_id", "content", "created_at"],
        include: [
            {
                model: User,
                as: "user",
                attributes: ["id", "username", "avatar_url"]
            }
        ]
    },
    {
        model: Tag,
        as: "tags",
        attributes: ["id", "name"],
        through: {
            attributes: []
        }
    }
];

const index = async (req, res, next) => {
    try {
        const posts = await Post.findAll({
            include: postFeedInclude,
            order: [
                ["created_at", "DESC"],
                [{ model: Comment, as: "comments" }, "created_at", "DESC"]
            ]
        });
        const visiblePosts = applyMediaVisibilityToPosts(posts, Boolean(req.currentUser));

        return res.status(200).render("posts/index", {
            title: "Publicaciones",
            posts: visiblePosts,
            currentTag: null,
            feedDescription: "Explorá el contenido publicado por la comunidad, abrí detalles, seguí autores y navegá por tags.",
            emptyTitle: "Todavía no hay publicaciones",
            emptyMessage: "Cuando existan registros, el feed las mostrará acá con sus datos principales."
        });
    } catch (error) {
        return next(error);
    }
};

const show = async (req, res, next) => {
    try {
        const postId = parsePostId(req.params.id);

        if (!postId) {
            return res.status(404).render("posts/show", {
                title: "Publicación no encontrada",
                post: null
            });
        }

        const post = await Post.findByPk(postId, {
            include: [
                {
                    model: User,
                    as: "user",
                    attributes: ["id", "username", "avatar_url", "biography"]
                },
                {
                    model: Media,
                    as: "media",
                    attributes: ["id", "type", "url", "license", "watermark_text", "created_at"]
                },
                {
                    model: Comment,
                    as: "comments",
                    attributes: ["id", "user_id", "content", "status", "created_at", "updated_at"],
                    include: [
                        {
                            model: User,
                            as: "user",
                            attributes: ["id", "username", "avatar_url"]
                        }
                    ]
                },
                {
                    model: Rating,
                    as: "ratings",
                    attributes: ["id", "user_id", "points", "created_at"],
                    include: [
                        {
                            model: User,
                            as: "user",
                            attributes: ["id", "username", "avatar_url"]
                        }
                    ]
                },
                {
                    model: Report,
                    as: "reports",
                    attributes: ["id", "reporter_id", "comment_id", "reason", "status", "created_at"]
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
            order: [[{ model: Comment, as: "comments" }, "created_at", "ASC"]]
        });

        if (!post) {
            return res.status(404).render("posts/show", {
                title: "Publicación no encontrada",
                post: null
            });
        }

        const ratings = post.ratings || [];
        const totalRatings = ratings.length;
        const ratingAverage = totalRatings
            ? (ratings.reduce((sum, rating) => sum + Number(rating.points), 0) / totalRatings)
            : null;
        const currentUserRating = req.currentUser
            ? ratings.find((rating) => rating.user_id === req.currentUser.id) || null
            : null;
        const postLevelReports = (post.reports || []).filter((report) => !report.comment_id);
        const totalReports = postLevelReports.length;
        const hasActiveReports = postLevelReports.some((report) => ACTIVE_REPORT_STATUSES.includes(report.status));
        const currentUserOwnsPost = Boolean(req.currentUser && post.user_id === req.currentUser.id);
        const currentUserCanRate = Boolean(req.currentUser && !currentUserOwnsPost && !currentUserRating);
        const currentUserCanReport = Boolean(
            req.currentUser
            && !currentUserOwnsPost
            && !postLevelReports.some((report) => report.reporter_id === req.currentUser.id && ACTIVE_REPORT_STATUSES.includes(report.status))
        );

        const commentReports = await Report.findAll({
            where: {
                post_id: post.id,
                comment_id: { [Op.ne]: null },
                status: { [Op.in]: ACTIVE_REPORT_STATUSES }
            },
            attributes: ["id", "comment_id", "reporter_id", "reason", "description", "created_at"]
        });

        const commentReportsMap = {};
        for (const cr of commentReports) {
            if (!commentReportsMap[cr.comment_id]) {
                commentReportsMap[cr.comment_id] = [];
            }
            commentReportsMap[cr.comment_id].push(cr);
        }

        if (post.comments) {
            post.comments.forEach((c) => {
                c.reports = commentReportsMap[c.id] || [];
                c.isReportedByCurrentUser = req.currentUser
                    ? (commentReportsMap[c.id] || []).some((r) => r.reporter_id === req.currentUser.id)
                    : false;
            });
        }

        const userCollections = req.currentUser
            ? await Collection.findAll({
                where: {
                    user_id: req.currentUser.id
                },
                attributes: ["id", "name"],
                order: [["name", "ASC"]]
            })
            : [];

        const currentUserInterest = req.currentUser
            ? await Interest.findOne({
                where: {
                    user_id: req.currentUser.id,
                    post_id: post.id
                }
            })
            : null;
        applyMediaVisibilityToPost(post, Boolean(req.currentUser));

        return res.status(200).render("posts/show", {
            title: post.title,
            post,
            ratingSummary: {
                total: totalRatings,
                average: ratingAverage,
                currentUserRating
            },
            totalReports,
            userCollections,
            currentUserInterest,
            formError: req.query.error || null,
            formSuccess: req.query.success || null,
            currentUserOwnsPost,
            currentUserCanRate,
            currentUserCanReport,
            isEditBlocked: currentUserOwnsPost && hasActiveReports
        });
    } catch (error) {
        return next(error);
    }
};

const showCreateForm = (req, res) => {
    return res.status(200).render("posts/create", {
        title: "Crear publicación",
        error: null,
        values: buildCreateValues()
    });
};

const followingFeed = async (req, res, next) => {
    try {
        const followedUsers = await Follow.findAll({
            where: {
                follower_id: req.currentUser.id
            },
            attributes: ["following_id"]
        });

        const followedUserIds = followedUsers
            .map((follow) => follow.following_id)
            .filter((userId) => userId !== req.currentUser.id);

        const posts = followedUserIds.length
            ? await Post.findAll({
                where: {
                    user_id: {
                        [Op.in]: followedUserIds
                    }
                },
                include: postFeedInclude,
                order: [
                    ["created_at", "DESC"],
                    [{ model: Comment, as: "comments" }, "created_at", "DESC"]
                ]
            })
            : [];
        const visiblePosts = applyMediaVisibilityToPosts(posts, Boolean(req.currentUser));

        return res.status(200).render("posts/index", {
            title: "Publicaciones de seguidos",
            posts: visiblePosts,
            currentTag: null,
            feedDescription: "Revisá solo las publicaciones activas de los usuarios que seguís dentro de la comunidad.",
            emptyTitle: "Todavía no hay publicaciones de usuarios seguidos",
            emptyMessage: "Cuando las personas que seguís publiquen contenido activo, aparecerá en este feed."
        });
    } catch (error) {
        return next(error);
    }
};

const create = postWriteController.create;

const showEditForm = async (req, res, next) => {
    try {
        const postId = parsePostId(req.params.id);

        if (!postId) {
            return res.status(404).render("posts/show", {
                title: "Publicación no encontrada",
                post: null
            });
        }

        const post = await Post.findByPk(postId, {
            include: [
                {
                    model: Media,
                    as: "media"
                },
                {
                    model: Tag,
                    as: "tags",
                    attributes: ["id", "name"],
                    through: {
                        attributes: []
                    }
                }
            ]
        });

        if (!post) {
            return res.status(404).render("posts/show", {
                title: "Publicación no encontrada",
                post: null
            });
        }

        const isOwner = post.user_id === req.currentUser.id;
        const isValidator = req.currentUser.role === "validator";

        if (!isOwner && !isValidator) {
            return res.status(403).json({
                message: "No tienes permisos para editar esta publicación."
            });
        }

        const activeReportCount = await getActiveReportCount(post.id);

        if (isOwner && activeReportCount > 0) {
            return res.redirect(`/posts/${post.id}?error=${encodeURIComponent("No puedes editar esta publicación porque tiene denuncias activas.")}`);
        }

        return res.status(200).render("posts/edit", {
            title: "Editar publicación",
            error: null,
            post,
            values: buildEditValues(post)
        });
    } catch (error) {
        return next(error);
    }
};

const update = postWriteController.update;

const remove = async (req, res, next) => {
    try {
        const postId = parsePostId(req.params.id);

        if (!postId) {
            return res.status(404).render("posts/show", {
                title: "Publicación no encontrada",
                post: null
            });
        }

        const post = await Post.findByPk(postId, {
            include: [
                {
                    model: Report,
                    as: "reports",
                    attributes: ["id", "status"],
                    where: {
                        comment_id: null,
                        status: {
                            [Op.in]: ACTIVE_REPORT_STATUSES
                        }
                    },
                    required: false
                }
            ]
        });

        if (!post) {
            return res.status(404).render("posts/show", {
                title: "Publicación no encontrada",
                post: null
            });
        }

        const isOwner = post.user_id === req.currentUser.id;
        const isValidator = req.currentUser.role === "validator";

        if (!isOwner && !isValidator) {
            return res.status(403).json({
                message: "No tienes permisos para eliminar esta publicación."
            });
        }

        const hasActiveReports = post.reports && post.reports.some(
            (report) => ACTIVE_REPORT_STATUSES.includes(report.status)
        );

        if (hasActiveReports) {
            const errorMessage = "No puedes eliminar esta publicación porque tiene denuncias activas.";

            if (req.headers["x-requested-with"] === "XMLHttpRequest") {
                return res.status(403).json({ message: errorMessage });
            }

            return res.redirect(`/posts/${postId}?error=${encodeURIComponent(errorMessage)}`);
        }

        await deletePostDependencies(post.id);
        await post.destroy();

        return res.redirect("/posts");
    } catch (error) {
        return next(error);
    }
};

const showByTag = async (req, res, next) => {
    try {
        const tagId = parseTagId(req.params.tagId);

        if (!tagId) {
            return res.status(404).render("posts/index", {
                title: "Tag no encontrado",
                posts: [],
                currentTag: null
            });
        }

        const tag = await Tag.findByPk(tagId, {
            attributes: ["id", "name"]
        });

        if (!tag) {
            return res.status(404).render("posts/index", {
                title: "Tag no encontrado",
                posts: [],
                currentTag: null
            });
        }

        const posts = await Post.findAll({
            include: [
                ...postFeedInclude.slice(0, 4),
                {
                    ...postFeedInclude[4],
                    where: {
                        id: tag.id
                    }
                }
            ],
            order: [
                ["created_at", "DESC"],
                [{ model: Comment, as: "comments" }, "created_at", "DESC"]
            ]
        });
        const visiblePosts = applyMediaVisibilityToPosts(posts, Boolean(req.currentUser));

        return res.status(200).render("posts/index", {
            title: `Publicaciones con tag: ${tag.name}`,
            posts: visiblePosts,
            currentTag: tag,
            feedDescription: "Explorá el contenido publicado por la comunidad, abrí detalles, seguí autores y navegá por tags.",
            emptyTitle: "Todavía no hay publicaciones",
            emptyMessage: "Cuando existan registros, el feed las mostrará acá con sus datos principales."
        });
    } catch (error) {
        return next(error);
    }
};

const toggleComments = async (req, res, next) => {
    try {
        const postId = parsePostId(req.params.id);
        if (!postId) {
            return res.redirect("/posts");
        }

        const post = await Post.findByPk(postId);
        if (!post) {
            return res.redirect("/posts");
        }

        if (post.user_id !== req.currentUser.id) {
            return res.redirect(`/posts/${post.id}?error=${encodeURIComponent("Solo el autor puede cambiar el estado de los comentarios.")}`);
        }

        const nextCommentsState = !post.comments_enabled;
        await post.update({
            comments_enabled: nextCommentsState,
            updated_at: new Date()
        });

        const msg = nextCommentsState
            ? "Comentarios reabiertos para esta publicación."
            : "Comentarios cerrados para esta publicación.";
        return res.redirect(`/posts/${post.id}?success=${encodeURIComponent(msg)}`);
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    index,
    show,
    showCreateForm,
    followingFeed,
    create,
    showEditForm,
    update,
    remove,
    showByTag,
    toggleComments
};

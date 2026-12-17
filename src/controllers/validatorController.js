const { Op, fn, literal } = require("sequelize");
const { Post, Media, User, Report, Notification, NotificationReport } = require("../models");

const ACTIVE_REPORT_STATUSES = ["pending", "active"];
const REMOVED_POST_STATUS = "removed";
const ACTIVE_POST_STATUS = "active";
const INACTIVE_USER_STATUS = "inactive";
const ACTIVE_USER_STATUS = "active";
// Reglas de moderación: mínimo 3 denunciantes distintos por obra y 3 bajas para suspender cuenta
const USER_BAN_REMOVED_POSTS_THRESHOLD = 3;
const POST_FLAG_REPORTERS_THRESHOLD = 3;

const notifyUserWithReport = async ({ userId, actorId, type, reportId, createdAt = new Date() }) => {
    const notification = await Notification.create({
        user_id: userId,
        actor_id: actorId,
        type,
        is_read: false,
        created_at: createdAt
    });

    await NotificationReport.create({
        notification_id: notification.id,
        report_id: reportId
    });
};

const getDashboardData = async () => {
    const flaggedRows = await Report.findAll({
        attributes: [
            "post_id",
            [fn("COUNT", literal('DISTINCT "Report"."reporter_id"')), "distinctReporters"]
        ],
        where: {
            post_id: {
                [Op.ne]: null
            },
            comment_id: null,
            status: {
                [Op.in]: ACTIVE_REPORT_STATUSES
            }
        },
        group: ["post_id"],
        having: literal(`COUNT(DISTINCT "Report"."reporter_id") >= ${POST_FLAG_REPORTERS_THRESHOLD}`),
        order: [[literal('"distinctReporters"'), "DESC"], ["post_id", "ASC"]],
        raw: true
    });

    let flaggedPosts = [];

    if (flaggedRows.length) {
        const flaggedPostIds = flaggedRows.map((row) => row.post_id);
        const posts = await Post.unscoped().findAll({
            where: {
                id: {
                    [Op.in]: flaggedPostIds
                },
                status: {
                    [Op.ne]: REMOVED_POST_STATUS
                }
            },
            include: [
                {
                    model: User,
                    as: "user",
                    attributes: ["id", "username", "avatar_url", "status"]
                },
                {
                    model: Media,
                    as: "media",
                    attributes: ["id", "type", "url", "license"]
                },
                {
                    model: Report,
                    as: "reports",
                    attributes: ["id", "reason", "description", "status", "reporter_id", "created_at"],
                    where: {
                        comment_id: null,
                        status: {
                            [Op.in]: ACTIVE_REPORT_STATUSES
                        }
                    },
                    include: [
                        {
                            model: User,
                            as: "reporter",
                            attributes: ["id", "username"]
                        }
                    ],
                    required: false
                }
            ]
        });

        const authorIds = [...new Set(posts.map((post) => post.user_id).filter(Boolean))];
        const removedCountsRows = authorIds.length
            ? await Post.unscoped().findAll({
                attributes: [
                    "user_id",
                    [fn("COUNT", literal('"id"')), "removedCount"]
                ],
                where: {
                    user_id: {
                        [Op.in]: authorIds
                    },
                    status: REMOVED_POST_STATUS
                },
                group: ["user_id"],
                raw: true
            })
            : [];

        const removedCountByUserId = new Map(
            removedCountsRows.map((row) => [row.user_id, Number(row.removedCount) || 0])
        );

        const distinctReportersByPostId = new Map(
            flaggedRows.map((row) => [row.post_id, Number(row.distinctReporters) || 0])
        );

        flaggedPosts = posts.map((post) => {
            const reasonMap = new Map();

            for (const report of post.reports || []) {
                const reason = report.reason || "Sin motivo";
                reasonMap.set(reason, (reasonMap.get(reason) || 0) + 1);
            }

            const topReasons = Array.from(reasonMap.entries())
                .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
                .slice(0, 3)
                .map(([reason, count]) => ({
                    reason,
                    count
                }));

            const sortedReports = (post.reports || [])
                .slice()
                .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

            return {
                id: post.id,
                title: post.title,
                status: post.status,
                author: post.user,
                authorRemovedCount: removedCountByUserId.get(post.user_id) || 0,
                thumbnailUrl: post.media && post.media.length ? post.media[0].url : null,
                distinctReporters: distinctReportersByPostId.get(post.id) || 0,
                totalReports: sortedReports.length,
                topReasons,
                reports: sortedReports
            };
        }).sort((left, right) => right.distinctReporters - left.distinctReporters || left.id - right.id);
    }

    const [
        activeReportsCount,
        removedPostsCount,
        inactiveUsersCount,
        pendingAppeals,
        recentModerations,
        removedPosts,
        manageableUsers
    ] = await Promise.all([
        Report.count({
            where: {
                comment_id: null,
                status: {
                    [Op.in]: ACTIVE_REPORT_STATUSES
                }
            }
        }),
        Post.unscoped().count({
            where: {
                status: REMOVED_POST_STATUS
            }
        }),
        User.count({
            where: {
                status: INACTIVE_USER_STATUS
            }
        }),
        Report.findAll({
            where: {
                status: "appeal_pending"
            },
            include: [
                {
                    model: User,
                    as: "reporter",
                    attributes: ["id", "username", "avatar_url", "status"]
                },
                {
                    model: Post.unscoped(),
                    as: "post",
                    attributes: ["id", "title", "status", "user_id"],
                    include: [
                        {
                            model: Media,
                            as: "media",
                            attributes: ["id", "url"]
                        }
                    ]
                }
            ],
            order: [["created_at", "DESC"]]
        }),
        Report.findAll({
            where: {
                status: {
                    [Op.in]: ["moderation_removed", "appeal_approved", "appeal_rejected"]
                }
            },
            include: [
                {
                    model: User,
                    as: "reporter",
                    attributes: ["id", "username"]
                },
                {
                    model: User,
                    as: "reportedUser",
                    attributes: ["id", "username"]
                },
                {
                    model: Post.unscoped(),
                    as: "post",
                    attributes: ["id", "title", "status"]
                }
            ],
            order: [["updated_at", "DESC"]],
            limit: 6
        }),
        Post.unscoped().findAll({
            where: {
                status: REMOVED_POST_STATUS
            },
            include: [
                {
                    model: User,
                    as: "user",
                    attributes: ["id", "username", "status"]
                },
                {
                    model: Media,
                    as: "media",
                    attributes: ["id", "url"]
                }
            ],
            order: [["updated_at", "DESC"]]
        }),
        User.findAll({
            where: {
                role: "regular"
            },
            attributes: ["id", "username", "email", "status", "updated_at"],
            order: [["status", "DESC"], ["username", "ASC"]]
        })
    ]);

    const inactiveUsers = manageableUsers.filter((u) => u.status === INACTIVE_USER_STATUS);

    return {
        flaggedPosts,
        pendingAppeals,
        recentModerations,
        removedPosts,
        inactiveUsers,
        manageableUsers,
        stats: {
            flaggedCount: flaggedPosts.length,
            activeReportsCount,
            removedPostsCount,
            inactiveUsersCount,
            pendingAppealsCount: pendingAppeals.length
        }
    };
};

const index = async (req, res, next) => {
    try {
        const dashboard = await getDashboardData();

        return res.status(200).render("validator/index", {
            title: "Panel de validación",
            flaggedPosts: dashboard.flaggedPosts,
            pendingAppeals: dashboard.pendingAppeals,
            recentModerations: dashboard.recentModerations,
            removedPosts: dashboard.removedPosts,
            inactiveUsers: dashboard.inactiveUsers,
            manageableUsers: dashboard.manageableUsers,
            stats: dashboard.stats,
            feedbackMessage: req.query.message || null,
            feedbackError: req.query.error || null
        });
    } catch (error) {
        return next(error);
    }
};

// Desestima denuncias activas sobre la publicación (restablece edición del autor)
const dismissReports = async (req, res, next) => {
    const postId = Number.parseInt(req.params.postId, 10);
    const validatorNote = req.body.validator_note ? req.body.validator_note.trim() : "";

    try {
        if (!Number.isInteger(postId) || postId <= 0) {
            return res.redirect(`/validator?error=${encodeURIComponent("La publicación indicada no es válida.")}`);
        }

        const post = await Post.unscoped().findByPk(postId, {
            attributes: ["id", "user_id", "title"]
        });

        const [updatedReports] = await Report.update(
            {
                status: "dismissed",
                updated_at: new Date()
            },
            {
                where: {
                    post_id: postId,
                    comment_id: null,
                    status: {
                        [Op.in]: ACTIVE_REPORT_STATUSES
                    }
                }
            }
        );

        if (!updatedReports) {
            return res.redirect(`/validator?error=${encodeURIComponent("No había denuncias activas para desestimar en esa publicación.")}`);
        }

        if (post && validatorNote) {
            const now = new Date();
            const resolutionReport = await Report.create({
                reporter_id: req.currentUser.id,
                reported_user_id: post.user_id,
                post_id: post.id,
                comment_id: null,
                reason: "Denuncias desestimadas por el validador",
                description: validatorNote,
                status: "dismissed",
                created_at: now,
                updated_at: now
            });

            await notifyUserWithReport({
                userId: post.user_id,
                actorId: req.currentUser.id,
                type: "moderation_dismissed",
                reportId: resolutionReport.id,
                createdAt: now
            });
        }

        return res.redirect(`/validator?message=${encodeURIComponent("Las denuncias activas de la publicación fueron desestimadas.")}`);
    } catch (error) {
        return next(error);
    }
};

// Da de baja la publicación y suspende al autor si acumula 3 bajas
const deactivatePost = async (req, res, next) => {
    const postId = Number.parseInt(req.params.postId, 10);
    const moderationReason = req.body.moderation_reason ? req.body.moderation_reason.trim() : "";
    const moderationDetail = req.body.moderation_detail ? req.body.moderation_detail.trim() : "";

    try {
        if (!Number.isInteger(postId) || postId <= 0) {
            return res.redirect(`/validator?error=${encodeURIComponent("La publicación indicada no es válida.")}`);
        }

        if (!moderationReason) {
            return res.redirect(`/validator?error=${encodeURIComponent("Debes seleccionar un motivo antes de dar de baja la publicación.")}`);
        }

        const post = await Post.unscoped().findByPk(postId, {
            include: [
                {
                    model: User,
                    as: "user",
                    attributes: ["id", "username", "status"]
                },
                {
                    model: Report,
                    as: "reports",
                    attributes: ["id", "status", "reporter_id"],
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
            return res.redirect(`/validator?error=${encodeURIComponent("La publicación indicada no existe.")}`);
        }

        if (post.status === REMOVED_POST_STATUS) {
            return res.redirect(`/validator?error=${encodeURIComponent("La publicación ya estaba dada de baja.")}`);
        }

        const distinctReporters = new Set((post.reports || []).map((report) => report.reporter_id)).size;

        if (distinctReporters < POST_FLAG_REPORTERS_THRESHOLD) {
            return res.redirect(`/validator?error=${encodeURIComponent(`La publicación todavía no alcanza el umbral de al menos ${POST_FLAG_REPORTERS_THRESHOLD} denunciantes distintos.`)}`);
        }

        const now = new Date();

        await post.update({
            status: REMOVED_POST_STATUS,
            updated_at: now
        });

        await Report.update(
            {
                status: "resolved",
                updated_at: now
            },
            {
                where: {
                    post_id: post.id,
                    comment_id: null,
                    status: {
                        [Op.in]: ACTIVE_REPORT_STATUSES
                    }
                }
            }
        );

        const resolutionReport = await Report.create({
            reporter_id: req.currentUser.id,
            reported_user_id: post.user_id,
            post_id: post.id,
            comment_id: null,
            reason: moderationReason,
            description: moderationDetail || "Publicación dada de baja tras revisión del equipo de validación.",
            status: "moderation_removed",
            created_at: now,
            updated_at: now
        });

        await notifyUserWithReport({
            userId: post.user_id,
            actorId: req.currentUser.id,
            type: "moderation_removed",
            reportId: resolutionReport.id,
            createdAt: now
        });

        const removedPostsCount = await Post.unscoped().count({
            where: {
                user_id: post.user_id,
                status: REMOVED_POST_STATUS
            }
        });

        let feedbackMessage = "La publicación fue dada de baja y el autor fue notificado con el motivo.";

        if (removedPostsCount >= USER_BAN_REMOVED_POSTS_THRESHOLD && post.user && post.user.status !== INACTIVE_USER_STATUS) {
            await post.user.update({
                status: INACTIVE_USER_STATUS,
                updated_at: now
            });

            feedbackMessage = `La publicación fue dada de baja, se notificó al autor y su cuenta quedó inactiva por acumular ${USER_BAN_REMOVED_POSTS_THRESHOLD} bajas.`;
        }

        return res.redirect(`/validator?message=${encodeURIComponent(feedbackMessage)}`);
    } catch (error) {
        return next(error);
    }
};

const submitAppeal = async (req, res, next) => {
    const postId = Number.parseInt(req.params.postId, 10);
    const appealDescription = req.body.appeal_description ? req.body.appeal_description.trim() : "";

    try {
        if (!Number.isInteger(postId) || postId <= 0) {
            return res.redirect(`/notifications?error=${encodeURIComponent("La publicación indicada no es válida.")}`);
        }

        if (!appealDescription) {
            return res.redirect(`/notifications?error=${encodeURIComponent("Debes escribir una justificación para apelar la baja.")}`);
        }

        const post = await Post.unscoped().findByPk(postId);
        if (!post || post.user_id !== req.currentUser.id) {
            return res.redirect(`/notifications?error=${encodeURIComponent("No tienes permisos para apelar esta publicación.")}`);
        }

        if (post.status !== REMOVED_POST_STATUS) {
            return res.redirect(`/notifications?error=${encodeURIComponent("Solo se pueden apelar publicaciones dadas de baja.")}`);
        }

        const existingAppeal = await Report.findOne({
            where: {
                post_id: post.id,
                reporter_id: req.currentUser.id,
                status: "appeal_pending"
            }
        });

        if (existingAppeal) {
            return res.redirect(`/notifications?error=${encodeURIComponent("Ya enviaste una apelación que está pendiente de revisión.")}`);
        }

        const now = new Date();
        const appealReport = await Report.create({
            reporter_id: req.currentUser.id,
            reported_user_id: req.currentUser.id,
            post_id: post.id,
            comment_id: null,
            reason: "Apelación de publicación dada de baja",
            description: appealDescription,
            status: "appeal_pending",
            created_at: now,
            updated_at: now
        });

        const validators = await User.findAll({
            where: {
                role: "validator",
                status: ACTIVE_USER_STATUS
            },
            attributes: ["id"]
        });

        for (const validator of validators) {
            await notifyUserWithReport({
                userId: validator.id,
                actorId: req.currentUser.id,
                type: "appeal",
                reportId: appealReport.id,
                createdAt: now
            });
        }

        return res.redirect(`/notifications?success=${encodeURIComponent("Apelación enviada. Un validador revisará tu solicitud.")}`);
    } catch (error) {
        return next(error);
    }
};

const reactivateUserIfBelowThreshold = async (user, now) => {
    if (!user || user.status !== INACTIVE_USER_STATUS) {
        return false;
    }

    const remainingRemoved = await Post.unscoped().count({
        where: {
            user_id: user.id,
            status: REMOVED_POST_STATUS
        }
    });

    if (remainingRemoved < USER_BAN_REMOVED_POSTS_THRESHOLD) {
        await user.update({
            status: ACTIVE_USER_STATUS,
            updated_at: now
        });
        return true;
    }

    return false;
};

const resolveAppeal = async (req, res, next) => {
    const reportId = Number.parseInt(req.params.reportId, 10);
    const decision = req.body.decision ? req.body.decision.trim() : "";
    const validatorNote = req.body.validator_note ? req.body.validator_note.trim() : "";

    try {
        if (!Number.isInteger(reportId) || reportId <= 0 || !["approve", "reject"].includes(decision)) {
            return res.redirect(`/validator?error=${encodeURIComponent("Solicitud de resolución de apelación inválida.")}`);
        }

        const appealReport = await Report.findByPk(reportId, {
            include: [
                {
                    model: Post.unscoped(),
                    as: "post",
                    include: [
                        {
                            model: User,
                            as: "user",
                            attributes: ["id", "username", "status"]
                        }
                    ]
                }
            ]
        });

        if (!appealReport || appealReport.status !== "appeal_pending" || !appealReport.post) {
            return res.redirect(`/validator?error=${encodeURIComponent("La apelación indicada no está disponible.")}`);
        }

        const now = new Date();
        const post = appealReport.post;

        if (decision === "approve") {
            await post.update({
                status: ACTIVE_POST_STATUS,
                updated_at: now
            });

            await appealReport.update({
                status: "appeal_approved",
                reason: validatorNote ? `Apelación aprobada: ${validatorNote}` : "Apelación aprobada y publicación restaurada",
                updated_at: now
            });

            await reactivateUserIfBelowThreshold(post.user, now);

            await notifyUserWithReport({
                userId: post.user_id,
                actorId: req.currentUser.id,
                type: "appeal_approved",
                reportId: appealReport.id,
                createdAt: now
            });

            return res.redirect(`/validator?message=${encodeURIComponent("Apelación aprobada: la publicación fue restaurada.")}`);
        }

        await appealReport.update({
            status: "appeal_rejected",
            reason: validatorNote ? `Apelación rechazada: ${validatorNote}` : "Apelación rechazada tras nueva revisión",
            updated_at: now
        });

        await notifyUserWithReport({
            userId: post.user_id,
            actorId: req.currentUser.id,
            type: "appeal_rejected",
            reportId: appealReport.id,
            createdAt: now
        });

        return res.redirect(`/validator?message=${encodeURIComponent("Apelación rechazada y autor notificado.")}`);
    } catch (error) {
        return next(error);
    }
};

// Switch directo del panel para alternar publicación entre activa y dada de baja
const togglePostStatus = async (req, res, next) => {
    const postId = Number.parseInt(req.params.postId, 10);

    try {
        if (!Number.isInteger(postId) || postId <= 0) {
            return res.redirect(`/validator?error=${encodeURIComponent("La publicación indicada no es válida.")}`);
        }

        const post = await Post.unscoped().findByPk(postId, {
            include: [
                {
                    model: User,
                    as: "user",
                    attributes: ["id", "username", "status"]
                }
            ]
        });

        if (!post) {
            return res.redirect(`/validator?error=${encodeURIComponent("La publicación indicada no existe.")}`);
        }

        const now = new Date();

        if (post.status === REMOVED_POST_STATUS) {
            await post.update({
                status: ACTIVE_POST_STATUS,
                updated_at: now
            });

            await Report.update(
                {
                    status: "appeal_approved",
                    updated_at: now
                },
                {
                    where: {
                        post_id: post.id,
                        status: "appeal_pending"
                    }
                }
            );

            await Report.update(
                {
                    status: "resolved",
                    updated_at: now
                },
                {
                    where: {
                        post_id: post.id,
                        comment_id: null,
                        status: {
                            [Op.in]: ACTIVE_REPORT_STATUSES
                        }
                    }
                }
            );

            const restoreReport = await Report.create({
                reporter_id: req.currentUser.id,
                reported_user_id: post.user_id,
                post_id: post.id,
                comment_id: null,
                reason: "Publicación dada de alta por el validador",
                description: "La publicación fue rehabilitada directamente desde el panel de validación.",
                status: "appeal_approved",
                created_at: now,
                updated_at: now
            });

            await notifyUserWithReport({
                userId: post.user_id,
                actorId: req.currentUser.id,
                type: "appeal_approved",
                reportId: restoreReport.id,
                createdAt: now
            });

            const userReactivated = await reactivateUserIfBelowThreshold(post.user, now);
            const message = userReactivated
                ? `Publicación #${post.id} dada de alta y cuenta de ${post.user.username} reactivada.`
                : `Publicación #${post.id} dada de alta y visible nuevamente.`;

            return res.redirect(`/validator?message=${encodeURIComponent(message)}`);
        }

        await post.update({
            status: REMOVED_POST_STATUS,
            updated_at: now
        });

        await Report.update(
            {
                status: "resolved",
                updated_at: now
            },
            {
                where: {
                    post_id: post.id,
                    comment_id: null,
                    status: {
                        [Op.in]: ACTIVE_REPORT_STATUSES
                    }
                }
            }
        );

        const removeReport = await Report.create({
            reporter_id: req.currentUser.id,
            reported_user_id: post.user_id,
            post_id: post.id,
            comment_id: null,
            reason: "Baja aplicada por el validador",
            description: "La publicación fue dada de baja desde el panel de validación.",
            status: "moderation_removed",
            created_at: now,
            updated_at: now
        });

        await notifyUserWithReport({
            userId: post.user_id,
            actorId: req.currentUser.id,
            type: "moderation_removed",
            reportId: removeReport.id,
            createdAt: now
        });

        const removedPostsCount = await Post.unscoped().count({
            where: {
                user_id: post.user_id,
                status: REMOVED_POST_STATUS
            }
        });

        let message = `Publicación #${post.id} dada de baja.`;
        if (removedPostsCount >= USER_BAN_REMOVED_POSTS_THRESHOLD && post.user && post.user.status !== INACTIVE_USER_STATUS) {
            await post.user.update({
                status: INACTIVE_USER_STATUS,
                updated_at: now
            });
            message = `Publicación #${post.id} dada de baja y cuenta de ${post.user.username} inactivada por acumular ${USER_BAN_REMOVED_POSTS_THRESHOLD} bajas.`;
        }

        return res.redirect(`/validator?message=${encodeURIComponent(message)}`);
    } catch (error) {
        return next(error);
    }
};

const toggleUserStatus = async (req, res, next) => {
    const userId = Number.parseInt(req.params.userId, 10);

    try {
        if (!Number.isInteger(userId) || userId <= 0) {
            return res.redirect(`/validator?error=${encodeURIComponent("El usuario indicado no es válido.")}`);
        }

        const user = await User.findByPk(userId);
        if (!user) {
            return res.redirect(`/validator?error=${encodeURIComponent("El usuario indicado no existe.")}`);
        }

        if (user.id === req.currentUser.id) {
            return res.redirect(`/validator?error=${encodeURIComponent("No puedes cambiar el estado de tu propia cuenta.")}`);
        }

        const nextStatus = user.status === INACTIVE_USER_STATUS ? ACTIVE_USER_STATUS : INACTIVE_USER_STATUS;
        await user.update({
            status: nextStatus,
            updated_at: new Date()
        });

        const msg = nextStatus === ACTIVE_USER_STATUS
            ? `Cuenta de ${user.username} reactivada correctamente.`
            : `Cuenta de ${user.username} inactivada.`;

        return res.redirect(`/validator?message=${encodeURIComponent(msg)}`);
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    index,
    dismissReports,
    deactivatePost,
    submitAppeal,
    resolveAppeal,
    togglePostStatus,
    toggleUserStatus
};

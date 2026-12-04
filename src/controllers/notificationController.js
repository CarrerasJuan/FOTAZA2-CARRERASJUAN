const { Op } = require("sequelize");
const {
    Notification,
    NotificationComment,
    NotificationRating,
    NotificationFollow,
    NotificationInterest,
    NotificationReport,
    Comment,
    Rating,
    Report,
    User,
    Interest,
    Post
} = require("../models");

const parseNotificationId = (value) => {
    const parsedId = Number.parseInt(value, 10);
    return Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null;
};

const index = async (req, res, next) => {
    try {
        const notifications = await Notification.findAll({
            where: {
                user_id: req.currentUser.id
            },
            include: [
                {
                    model: User,
                    as: "actor",
                    attributes: ["id", "username", "avatar_url"]
                },
                {
                    model: NotificationComment,
                    as: "notificationComment",
                    include: [
                        {
                            model: Comment,
                            as: "comment",
                            attributes: ["id", "post_id", "content"]
                        }
                    ]
                },
                {
                    model: NotificationRating,
                    as: "notificationRating",
                    include: [
                        {
                            model: Rating,
                            as: "rating",
                            attributes: ["id", "post_id", "points"]
                        }
                    ]
                },
                {
                    model: NotificationFollow,
                    as: "notificationFollow",
                    include: [
                        {
                            model: User,
                            as: "follower",
                            attributes: ["id", "username"]
                        }
                    ]
                },
                {
                    model: NotificationInterest,
                    as: "notificationInterest",
                    include: [
                        {
                            model: Interest,
                            as: "interest",
                            attributes: ["id", "post_id", "message", "created_at"],
                            include: [
                                {
                                    model: Post.unscoped(),
                                    as: "post",
                                    attributes: ["id", "title", "user_id"]
                                }
                            ]
                        }
                    ]
                },
                {
                    model: NotificationReport,
                    as: "notificationReport",
                    include: [
                        {
                            model: Report,
                            as: "report",
                            attributes: ["id", "post_id", "reason", "description", "status"],
                            include: [
                                {
                                    model: Post.unscoped(),
                                    as: "post",
                                    attributes: ["id", "title", "status", "user_id"]
                                }
                            ]
                        }
                    ]
                }
            ],
            order: [["created_at", "DESC"]]
        });

        const userAppeals = await Report.findAll({
            where: {
                reporter_id: req.currentUser.id,
                status: {
                    [Op.in]: ["appeal_pending", "appeal_approved", "appeal_rejected"]
                }
            },
            attributes: ["post_id", "status", "reason"]
        });

        const appealStatusByPostId = {};
        for (const appeal of userAppeals) {
            if (appeal.post_id && !appealStatusByPostId[appeal.post_id]) {
                appealStatusByPostId[appeal.post_id] = appeal.status;
            }
        }

        const unreadCount = notifications.filter((n) => !n.is_read).length;

        return res.status(200).render("notifications/index", {
            title: "Notificaciones",
            notifications,
            unreadCount,
            appealStatusByPostId,
            feedbackSuccess: req.query.success || null,
            feedbackError: req.query.error || null
        });
    } catch (error) {
        return next(error);
    }
};

const markAsRead = async (req, res, next) => {
    try {
        const notificationId = parseNotificationId(req.params.id);

        if (!notificationId) {
            return res.status(404).json({
                message: "Notificación no encontrada."
            });
        }

        const notification = await Notification.findOne({
            where: {
                id: notificationId,
                user_id: req.currentUser.id
            }
        });

        if (!notification) {
            return res.status(404).json({
                message: "Notificación no encontrada."
            });
        }

        await notification.update({
            is_read: true
        });

        return res.redirect("/notifications");
    } catch (error) {
        return next(error);
    }
};

const markAllAsRead = async (req, res, next) => {
    try {
        await Notification.update(
            { is_read: true },
            {
                where: {
                    user_id: req.currentUser.id,
                    is_read: false
                }
            }
        );

        return res.redirect(`/notifications?success=${encodeURIComponent("Todas las notificaciones fueron marcadas como leídas.")}`);
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    index,
    markAsRead,
    markAllAsRead
};

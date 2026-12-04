const { Op } = require("sequelize");
const { Post, Comment, Report, Notification, NotificationReport } = require("../models");

const parsePostId = (value) => {
    const parsedId = Number.parseInt(value, 10);
    return Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null;
};

const reportPost = async (req, res, next) => {
    const postId = parsePostId(req.params.id);
    const reason = req.body.reason ? req.body.reason.trim() : "";
    const description = req.body.description ? req.body.description.trim() : "";

    try {
        if (!postId) {
            return res.status(404).render("posts/show", {
                title: "Publicación no encontrada",
                post: null
            });
        }

        const post = await Post.findByPk(postId);

        if (!post) {
            return res.status(404).render("posts/show", {
                title: "Publicación no encontrada",
                post: null
            });
        }

        if (!reason) {
            return res.redirect(`/posts/${post.id}?error=${encodeURIComponent("Debes indicar un motivo para la denuncia.")}`);
        }

        if (!description) {
            return res.redirect(`/posts/${post.id}?error=${encodeURIComponent("Debes incluir una descripción o justificación de la denuncia.")}`);
        }

        if (post.user_id === req.currentUser.id) {
            return res.redirect(`/posts/${post.id}?error=${encodeURIComponent("No puedes denunciar tu propia publicación.")}`);
        }

        const existingReport = await Report.findOne({
            where: {
                reporter_id: req.currentUser.id,
                post_id: post.id,
                comment_id: null,
                status: {
                    [Op.in]: ["pending", "active"]
                }
            }
        });

        if (existingReport) {
            return res.redirect(`/posts/${post.id}?error=${encodeURIComponent("Ya denunciaste esta publicación.")}`);
        }

        const now = new Date();
        const report = await Report.create({
            reporter_id: req.currentUser.id,
            reported_user_id: post.user_id,
            post_id: post.id,
            comment_id: null,
            reason,
            description,
            status: "pending",
            created_at: now,
            updated_at: now
        });

        const notification = await Notification.create({
            user_id: post.user_id,
            actor_id: req.currentUser.id,
            type: "report",
            is_read: false,
            created_at: now
        });

        await NotificationReport.create({
            notification_id: notification.id,
            report_id: report.id
        });

        return res.redirect(`/posts/${post.id}?success=${encodeURIComponent("Denuncia registrada correctamente.")}`);
    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.redirect(`/posts/${postId}?error=${encodeURIComponent("Ya denunciaste esta publicación.")}`);
        }

        return next(error);
    }
};

const reportComment = async (req, res, next) => {
    const postId = parsePostId(req.params.id);
    const commentId = Number.parseInt(req.params.commentId, 10);
    const reason = req.body.reason ? req.body.reason.trim() : "";
    const description = req.body.description ? req.body.description.trim() : "";

    try {
        if (!postId || !Number.isInteger(commentId) || commentId <= 0 || !reason) {
            return res.redirect(`/posts/${postId || ""}?error=${encodeURIComponent("Debes indicar un motivo para la denuncia del comentario.")}`);
        }

        const post = await Post.findByPk(postId);
        if (!post) {
            return res.status(404).render("posts/show", {
                title: "Publicación no encontrada",
                post: null
            });
        }

        const comment = await Comment.findOne({
            where: { id: commentId, post_id: postId }
        });

        if (!comment) {
            return res.redirect(`/posts/${postId}?error=${encodeURIComponent("El comentario a denunciar no existe.")}`);
        }

        if (comment.user_id === req.currentUser.id) {
            return res.redirect(`/posts/${postId}?error=${encodeURIComponent("No puedes denunciar tu propio comentario.")}`);
        }

        if (comment.user_id === post.user_id) {
            return res.redirect(`/posts/${postId}?error=${encodeURIComponent("No se pueden denunciar comentarios del autor de la publicación.")}`);
        }

        const existingReport = await Report.findOne({
            where: {
                reporter_id: req.currentUser.id,
                comment_id: comment.id,
                status: {
                    [Op.in]: ["pending", "active"]
                }
            }
        });

        if (existingReport) {
            return res.redirect(`/posts/${postId}?error=${encodeURIComponent("Ya denunciaste este comentario.")}`);
        }

        const now = new Date();
        const report = await Report.create({
            reporter_id: req.currentUser.id,
            reported_user_id: comment.user_id,
            post_id: postId,
            comment_id: comment.id,
            reason,
            description: description || null,
            status: "pending",
            created_at: now,
            updated_at: now
        });

        if (post.user_id !== req.currentUser.id) {
            const notification = await Notification.create({
                user_id: post.user_id,
                actor_id: req.currentUser.id,
                type: "report",
                is_read: false,
                created_at: now
            });

            await NotificationReport.create({
                notification_id: notification.id,
                report_id: report.id
            });
        }

        return res.redirect(`/posts/${postId}?success=${encodeURIComponent("Denuncia de comentario registrada exitosamente.")}`);
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    reportPost,
    reportComment
};

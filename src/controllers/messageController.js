const { Op } = require("sequelize");
const { Message, User, Post, Media, Notification } = require("../models");

const parseId = (val) => {
    const num = Number.parseInt(val, 10);
    return Number.isInteger(num) && num > 0 ? num : null;
};

const index = async (req, res, next) => {
    try {
        const currentUserId = req.currentUser.id;

        const messages = await Message.findAll({
            where: {
                [Op.or]: [
                    { sender_id: currentUserId },
                    { receiver_id: currentUserId }
                ]
            },
            include: [
                { model: User, as: "sender", attributes: ["id", "username", "avatar_url"] },
                { model: User, as: "receiver", attributes: ["id", "username", "avatar_url"] },
                { model: Post, as: "post", attributes: ["id", "title"] }
            ],
            order: [["created_at", "DESC"]]
        });

        // Group into unique conversations by partner ID
        const conversationsMap = new Map();
        for (const msg of messages) {
            const partner = msg.sender_id === currentUserId ? msg.receiver : msg.sender;
            if (!partner) continue;

            if (!conversationsMap.has(partner.id)) {
                conversationsMap.set(partner.id, {
                    partner,
                    lastMessage: msg,
                    post: msg.post
                });
            }
        }

        const conversations = Array.from(conversationsMap.values());

        return res.status(200).render("messages/index", {
            title: "Mensajería privada",
            conversations
        });
    } catch (err) {
        return next(err);
    }
};

const thread = async (req, res, next) => {
    try {
        const currentUserId = req.currentUser.id;
        const targetUserId = parseId(req.params.userId);

        if (!targetUserId) {
            return res.redirect("/messages");
        }

        if (targetUserId === currentUserId) {
            return res.redirect("/messages");
        }

        const targetUser = await User.findByPk(targetUserId, {
            attributes: ["id", "username", "avatar_url", "email", "biography"]
        });

        if (!targetUser) {
            return res.redirect("/messages");
        }

        const postId = parseId(req.query.post_id);
        let relatedPost = null;
        if (postId) {
            relatedPost = await Post.findByPk(postId, {
                include: [{ model: Media, as: "media", attributes: ["id", "url", "type"] }]
            });
        }

        const messages = await Message.findAll({
            where: {
                [Op.or]: [
                    { sender_id: currentUserId, receiver_id: targetUserId },
                    { sender_id: targetUserId, receiver_id: currentUserId }
                ]
            },
            include: [
                { model: User, as: "sender", attributes: ["id", "username", "avatar_url"] },
                { model: Post, as: "post", attributes: ["id", "title"] }
            ],
            order: [["created_at", "ASC"]]
        });

        return res.status(200).render("messages/thread", {
            title: `Mensajes con ${targetUser.username}`,
            targetUser,
            relatedPost,
            messages,
            successMessage: req.query.success || null
        });
    } catch (err) {
        return next(err);
    }
};

const send = async (req, res, next) => {
    try {
        const currentUserId = req.currentUser.id;
        const targetUserId = parseId(req.params.userId);
        const content = req.body.content ? req.body.content.trim() : "";
        const postId = parseId(req.body.post_id);

        if (!targetUserId || !content) {
            return res.redirect(`/messages/${targetUserId || ""}`);
        }

        const targetUser = await User.findByPk(targetUserId);
        if (!targetUser) {
            return res.redirect("/messages");
        }

        const now = new Date();
        await Message.create({
            sender_id: currentUserId,
            receiver_id: targetUserId,
            post_id: postId || null,
            content,
            created_at: now
        });

        // Notify recipient about the new interaction
        await Notification.create({
            user_id: targetUserId,
            actor_id: currentUserId,
            type: "interest",
            is_read: false,
            created_at: now
        });

        const redirectUrl = postId
            ? `/messages/${targetUserId}?post_id=${postId}&success=${encodeURIComponent("Mensaje enviado correctamente.")}`
            : `/messages/${targetUserId}?success=${encodeURIComponent("Mensaje enviado correctamente.")}`;

        return res.redirect(redirectUrl);
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    index,
    thread,
    send
};

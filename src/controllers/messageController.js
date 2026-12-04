const { Message, Interest, Post, Media, User, Notification } = require("../models");

const renderNotFound = (res, message = "Conversación no encontrada.") => {
    return res.status(404).render("error", {
        title: "Error 404",
        statusCode: 404,
        message
    });
};

const showChat = async (req, res, next) => {
    try {
        const interestId = Number.parseInt(req.params.interestId, 10);

        if (!Number.isInteger(interestId) || interestId <= 0) {
            return renderNotFound(res);
        }

        const interest = await Interest.findByPk(interestId, {
            include: [
                {
                    model: User,
                    as: "user",
                    attributes: ["id", "username", "avatar_url"]
                },
                {
                    model: Post,
                    as: "post",
                    include: [
                        {
                            model: User,
                            as: "user",
                            attributes: ["id", "username", "avatar_url"]
                        },
                        {
                            model: Media,
                            as: "media",
                            attributes: ["id", "type", "url"]
                        }
                    ]
                }
            ]
        });

        if (!interest || !interest.post) {
            return renderNotFound(res);
        }

        // Solo el interesado o el autor del post pueden ver el chat
        const isOwner = req.currentUser.id === interest.post.user_id;
        const isInterested = req.currentUser.id === interest.user_id;

        if (!isOwner && !isInterested) {
            return res.status(403).render("error", {
                title: "Error 403",
                statusCode: 403,
                message: "No tienes permiso para acceder a este chat."
            });
        }

        const [messages, currentUserProfile] = await Promise.all([
            Message.findAll({
                where: { interest_id: interest.id },
                include: [
                    {
                        model: User,
                        as: "sender",
                        attributes: ["id", "username", "avatar_url"]
                    }
                ],
                order: [["created_at", "ASC"]]
            }),
            User.findByPk(req.currentUser.id, {
                attributes: ["id", "username", "avatar_url"]
            })
        ]);

        const otherUser = isOwner ? interest.user : interest.post.user;
        const postThumbnail = interest.post.media && interest.post.media.length
            ? interest.post.media[0].url
            : null;

        return res.status(200).render("interests/chat", {
            title: otherUser ? `Chat con ${otherUser.username}` : "Conversación",
            interest,
            messages,
            currentUserId: req.currentUser.id,
            currentUserProfile: currentUserProfile || req.currentUser,
            otherUser,
            postThumbnail,
            isOwner,
            isInterested
        });
    } catch (error) {
        return next(error);
    }
};

const sendMessage = async (req, res, next) => {
    try {
        const interestId = Number.parseInt(req.params.interestId, 10);

        if (!Number.isInteger(interestId) || interestId <= 0) {
            return res.status(404).json({ error: "Interés no válido" });
        }

        const interest = await Interest.findByPk(interestId, {
            include: [
                {
                    model: Post,
                    as: "post",
                    attributes: ["id", "user_id"]
                }
            ]
        });

        if (!interest) {
            return res.status(404).json({ error: "Interés no encontrado" });
        }

        const isParticipant = req.currentUser.id === interest.user_id
            || req.currentUser.id === interest.post.user_id;

        if (!isParticipant) {
            return res.status(403).json({ error: "No tienes permiso" });
        }

        const content = req.body.content ? req.body.content.trim() : "";

        if (!content) {
            return res.status(400).json({ error: "El mensaje no puede estar vacío." });
        }

        const now = new Date();

        await Message.create({
            interest_id: interest.id,
            sender_id: req.currentUser.id,
            content,
            created_at: now
        });

        // Notificar al otro participante
        const otherUserId = req.currentUser.id === interest.user_id
            ? interest.post.user_id
            : interest.user_id;

        await Notification.create({
            user_id: otherUserId,
            actor_id: req.currentUser.id,
            type: "message",
            is_read: false,
            created_at: now
        });

        return res.redirect(`/interests/${interestId}/chat`);
    } catch (error) {
        return next(error);
    }
};

module.exports = { showChat, sendMessage };

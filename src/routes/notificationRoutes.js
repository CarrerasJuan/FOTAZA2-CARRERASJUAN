const express = require("express");
const notificationController = require("../controllers/notificationController");
const validatorController = require("../controllers/validatorController");
const requireSession = require("../middlewares/requireSession");

const router = express.Router();

router.get("/", requireSession, notificationController.index);
router.post("/read-all", requireSession, notificationController.markAllAsRead);
router.post("/:id(\\d+)/read", requireSession, notificationController.markAsRead);
router.post("/appeals/:postId(\\d+)", requireSession, validatorController.submitAppeal);

module.exports = router;

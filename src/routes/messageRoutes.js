const express = require("express");
const messageController = require("../controllers/messageController");
const requireSession = require("../middlewares/requireSession");

const router = express.Router();

router.use(requireSession);

router.get("/", messageController.index);
router.get("/:userId(\\d+)", messageController.thread);
router.post("/:userId(\\d+)", messageController.send);

module.exports = router;

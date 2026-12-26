
const express = require("express");
const router = express.Router();

const {
    sendMessage,
    getMessages
} = require("../controllers/chat.controller");

const {
    authenticateUser
} = require("../middleware/auth.middleware");

const {
    chatRateLimit
} = require("../middleware/chatRateLimit.middleware");

// Send chat message
router.post("/:id/chat", authenticateUser,  chatRateLimit, sendMessage);

// Get chat message history
router.get("/:id/chat", authenticateUser, getMessages);

module.exports = router;

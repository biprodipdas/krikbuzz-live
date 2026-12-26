const express = require("express");
const router = express.Router();

const {
    signup,
    login,
    getProfile
} = require("../controllers/auth.controller");

const {
    authenticateUser
} = require("../middleware/auth.middleware");

const {
    generateWebSocketTicket
} = require("../controllers/websocket-ticket.controller");

// Signup API
router.post("/signup", signup);

// Login API
router.post("/login", login);

// Protected Profile API
router.get("/profile", authenticateUser, getProfile);

router.post("/ws-ticket", authenticateUser, generateWebSocketTicket);

module.exports = router;



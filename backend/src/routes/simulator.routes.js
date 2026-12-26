const express = require("express");
const router = express.Router();

const {
    simulateMatch
} = require("../controllers/simulator.controller");

const {
    authenticateUser
} = require("../middleware/auth.middleware");

const {
    authorizeAdmin
} = require("../middleware/admin.middleware");

// Admin-only simulation route
router.post(
    "/:id/simulate",
    authenticateUser,
    authorizeAdmin,
    simulateMatch
);

module.exports = router;
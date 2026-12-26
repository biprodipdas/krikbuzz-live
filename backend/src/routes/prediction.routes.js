
const express = require("express");
const router = express.Router();

const {
    createPrediction,
    getLeaderboard
} = require("../controllers/prediction.controller");

const {
    authenticateUser
} = require("../middleware/auth.middleware");

// Submit prediction
router.post(
    "/:id/predictions",
    authenticateUser,
    createPrediction
);

// Get prediction leaderboard
router.get("/:id/leaderboard", getLeaderboard);

module.exports = router;

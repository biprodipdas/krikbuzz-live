const express = require("express");
const router = express.Router();

const {
    getAllMatches,
    getMatchBalls,
    getMatchScore
} = require("../controllers/match.controller");

// Get all matches
router.get("/", getAllMatches);

// Get match balls after a sequence number
router.get("/:id/balls", getMatchBalls);

// Get live match score
router.get("/:id/score", getMatchScore);

module.exports = router;



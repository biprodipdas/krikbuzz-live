const express = require("express");
const router = express.Router();

const {
    askMatch
} = require("../controllers/ask.controller");

const {
    authenticateUser
} = require("../middleware/auth.middleware");

// Ask a question about a match
router.post(
    "/:id/ask",
    authenticateUser,
    askMatch
);

module.exports = router;
const express = require("express");
const router = express.Router();

const {
    getUserCount
} = require("../controllers/user.controller");

// GET total registered users
router.get("/count", getUserCount);

module.exports = router;

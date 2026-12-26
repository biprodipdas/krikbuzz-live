const express = require("express");
const cors = require("cors");

// Import Routes
const userRoutes = require("./routes/user.routes");
const authRoutes = require("./routes/auth.routes");
const matchRoutes = require("./routes/match.routes");
const predictionRoutes = require("./routes/prediction.routes");
const chatRoutes = require("./routes/chat.routes");
const askRoutes = require("./routes/ask.routes");
const simulatorRoutes = require("./routes/simulator.routes");

// Initialize Express application
const app = express();

// Global Middleware
app.use(cors());
app.use(express.json());


// Basic test route
app.get("/", (req, res) => {
    res.send("Welcome to Krikbuzz Live API!");
});

// Health check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});

// User Routes
app.use("/api/users", userRoutes);

// Authentication Routes
app.use("/api/auth", authRoutes);

// Match Routes
app.use("/api/matches", matchRoutes);

// Prediction Routes
app.use("/api/matches", predictionRoutes);

// Chat Routes
app.use("/api/matches", chatRoutes);

// Ask Match Routes
app.use("/api/matches", askRoutes);

// Simulator Routes (Admin only)
app.use("/api/matches", simulatorRoutes);

module.exports = app;

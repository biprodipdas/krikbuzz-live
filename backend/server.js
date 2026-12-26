require("dotenv").config();

const http = require("http");

const app = require("./src/app");
const prisma = require("./lib/prisma");

const {
    startBallSimulator
} = require("./src/simulator/ball.simulator");

const {
    initializeWebSocket
} = require("./src/websocket/ws.server");

// Server port
const PORT = process.env.PORT || 4000;

// Create HTTP server
const httpServer = http.createServer(app);

// Initialize WebSocket server
initializeWebSocket(httpServer);

// Connect database and start server
async function startServer() {
    try {
        await prisma.$connect();

        console.log(
            "PostgreSQL database connected successfully!"
        );

        httpServer.listen(PORT, () => {
            console.log(
                `Krikbuzz Live server running on port ${PORT}`
            );

            // Start demo ball simulator
            startBallSimulator();
        });

    } catch (error) {
        console.error(
            "Database connection failed:",
            error.message
        );

        process.exit(1);
    }
}

startServer();

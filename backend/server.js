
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

// Ensure Demo Match exists
async function ensureDemoMatch() {
    const match = await prisma.match.upsert({
        where: {
            id: "demo"
        },
        update: {},
        create: {
            id: "demo",
            title: "Krikbuzz Live Demo Match",
            teamA: "India",
            teamB: "Australia",
            status: "LIVE",
            venue: "Wankhede Stadium, Mumbai"
        }
    });

    console.log("Demo match is ready:", match.id);
}

// Connect database and start server
async function startServer() {
    try {
        await prisma.$connect();

        console.log(
            "PostgreSQL database connected successfully!"
        );

        // Create Demo Match before starting simulator
        await ensureDemoMatch();

        httpServer.listen(PORT, () => {
            console.log(
                `Krikbuzz Live server running on port ${PORT}`
            );

            // Start demo ball simulator
            startBallSimulator();
        });

    } catch (error) {
        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);
    }
}

startServer();

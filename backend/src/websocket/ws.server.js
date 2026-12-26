
const WebSocket = require("ws");
const prisma = require("../../lib/prisma");

const {
    consumeWebSocketTicket
} = require("../services/websocket-ticket.service");

// Store connected clients and their match information
const clients = new Map();

// Broadcast chat message to connected users
const broadcastChatMessage = (message) => {

    const payload = JSON.stringify({
        type: "chat",
        data: message
    });

    for (const [socket, clientState] of clients) {

        if (
            clientState.matchId !== message.matchId ||
            socket.readyState !== WebSocket.OPEN
        ) {
            continue;
        }

        socket.send(payload);
    }
};

// Broadcast AI commentary to connected users
const broadcastCommentary = (matchId, commentary, seq) => {

    const payload = JSON.stringify({
        type: "commentary",
        matchId,
        seq,
        commentary
    });

    for (const [socket, clientState] of clients) {

        if (
            clientState.matchId !== matchId ||
            socket.readyState !== WebSocket.OPEN
        ) {
            continue;
        }

        socket.send(payload);
    }
};

// Send one ball to a client
const sendBall = (socket, ball) => {

    if (socket.readyState !== WebSocket.OPEN) {
        return;
    }

    socket.send(JSON.stringify({
        type: "ball",
        ...ball
    }));
};

// Initialize WebSocket server
const initializeWebSocket = (httpServer) => {

    const wss = new WebSocket.Server({
        server: httpServer,
        path: "/ws"
    });

    wss.on("connection", async (socket, request) => {

        // Parse WebSocket connection URL
        const url = new URL(
            request.url,
            "http://localhost"
        );

        // Verify temporary WebSocket ticket
        const ticket = url.searchParams.get("ticket");

        if (!ticket) {
            socket.close(1008, "Authentication required");
            return;
        }

        const user = consumeWebSocketTicket(ticket);

        if (!user) {
            socket.close(1008, "Invalid or expired ticket");
            return;
        }

        // Store authenticated user information
        socket.user = {
            userId: user.userId,
            role: user.role
        };

        const matchId = url.searchParams.get("matchId");
        const sinceValue = url.searchParams.get("since") ?? "0";
        const since = Number(sinceValue);

        // Validate connection parameters
        if (
            !matchId ||
            !Number.isSafeInteger(since) ||
            since < 0
        ) {
            socket.close(1008, "Invalid matchId or sequence");
            return;
        }

        try {

            // Check whether match exists
            const match = await prisma.match.findUnique({
                where: {
                    id: matchId
                }
            });

            if (!match) {
                socket.close(1008, "Match not found");
                return;
            }

            // Register client before replay starts
            const clientState = {
                matchId,
                userId: socket.user.userId,
                role: socket.user.role,
                replaying: true,
                lastSentSeq: since,
                buffer: []
            };

            clients.set(socket, clientState);

            console.log(
                `WebSocket connected | Match: ${matchId} | Since: ${since}`
            );

            // Fetch missed balls from database
            const missedBalls = await prisma.ball.findMany({
                where: {
                    matchId,
                    seq: {
                        gt: since
                    }
                },
                orderBy: {
                    seq: "asc"
                }
            });

            // Send missed balls in sequence order
            for (const ball of missedBalls) {

                sendBall(socket, ball);

                clientState.lastSentSeq = ball.seq;
            }

            // Send buffered live balls after replay
            clientState.buffer.sort(
                (a, b) => a.seq - b.seq
            );

            for (const ball of clientState.buffer) {

                if (ball.seq > clientState.lastSentSeq) {

                    sendBall(socket, ball);

                    clientState.lastSentSeq = ball.seq;
                }
            }

            clientState.buffer = [];
            clientState.replaying = false;

        } catch (error) {

            console.error(
                "WebSocket connection error:",
                error.message
            );

            clients.delete(socket);
            socket.close(1011, "Server error");
            return;
        }

        // Handle incoming messages
        socket.on("message", (message) => {

            console.log(
                "WebSocket message:",
                message.toString()
            );
        });

        // Remove disconnected clients
        socket.on("close", () => {

            clients.delete(socket);

            console.log("WebSocket client disconnected");
        });

        // Handle connection errors
        socket.on("error", (error) => {

            console.error(
                "WebSocket error:",
                error.message
            );

            clients.delete(socket);
        });
    });

    console.log("WebSocket server initialized");

    return wss;
};

// Broadcast a new ball to connected clients
const broadcastBall = (ball) => {

    const message = {
        ...ball
    };

    for (const [socket, clientState] of clients) {

        if (clientState.matchId !== ball.matchId) {
            continue;
        }

        if (clientState.replaying) {

            clientState.buffer.push(message);

            continue;
        }

        if (
            socket.readyState === WebSocket.OPEN &&
            ball.seq > clientState.lastSentSeq
        ) {

            sendBall(socket, ball);

            clientState.lastSentSeq = ball.seq;
        }
    }
};

module.exports = {
    initializeWebSocket,
    broadcastBall,
    broadcastChatMessage,
    broadcastCommentary
};

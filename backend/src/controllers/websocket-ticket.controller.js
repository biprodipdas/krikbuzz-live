const {
    createWebSocketTicket
} = require("../services/websocket-ticket.service");

// Create a temporary WebSocket ticket
const generateWebSocketTicket = (req, res) => {
    try {
        const ticket = createWebSocketTicket(req.user);

        return res.status(200).json({
            success: true,
            ticket,
            expiresIn: 30
        });

    } catch (error) {
        console.error("WebSocket ticket error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to generate WebSocket ticket"
        });
    }
};

module.exports = {
    generateWebSocketTicket
};

const prisma = require("../../lib/prisma");

const {
    broadcastChatMessage
} = require("../websocket/ws.server");

const {
    moderateMessage
} = require("../services/moderation.service");

// Send a chat message
const sendMessage = async (req, res) => {
    try {
        const { id: matchId } = req.params;
        const { text } = req.body;

        const userId = req.user.userId;

        // Validate message
        if (
            !text ||
            typeof text !== "string" ||
            !text.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Message text is required"
            });
        }

        // Check message length
        if (text.trim().length > 500) {
            return res.status(400).json({
                success: false,
                message: "Message cannot exceed 500 characters"
            });
        }

        // Check whether match exists
        const match = await prisma.match.findUnique({
            where: {
                id: matchId
            }
        });

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        // AI Chat Moderation
let isAllowed;

try {
    isAllowed = await moderateMessage(text.trim());

} catch (error) {
    console.error(
        "AI moderation error:",
        error.message
    );

    return res.status(503).json({
        success: false,
        message: "Chat moderation service is temporarily unavailable"
    });
}

// Block inappropriate messages
if (!isAllowed) {
    return res.status(422).json({
        success: false,
        message: "Your message violates chat community guidelines"
    });
}

        // Save message in database
        const message = await prisma.chatMessage.create({
            data: {
                userId,
                matchId,
                text: text.trim()
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });

        // Broadcast message to connected WebSocket clients
        broadcastChatMessage(message);

        return res.status(201).json({
            success: true,
            message: "Chat message sent successfully",
            data: message
        });

    } catch (error) {
        console.error(
            "Send chat message error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to send chat message"
        });
    }
};


// Get chat message history
const getMessages = async (req, res) => {
    try {
        const { id: matchId } = req.params;

        // Check whether match exists
        const match = await prisma.match.findUnique({
            where: {
                id: matchId
            }
        });

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        // Fetch latest 50 messages
        const messages = await prisma.chatMessage.findMany({
            where: {
                matchId
            },
            orderBy: {
                createdAt: "desc"
            },
            take: 50,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });

        return res.status(200).json({
            success: true,
            totalMessages: messages.length,
            messages: messages.reverse()
        });

    } catch (error) {
        console.error(
            "Get chat messages error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to fetch chat messages"
        });
    }
};


module.exports = {
    sendMessage,
    getMessages
};

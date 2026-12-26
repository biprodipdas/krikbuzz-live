const crypto = require("crypto");

// Store temporary WebSocket tickets
const tickets = new Map();

// Ticket validity: 30 seconds
const TICKET_EXPIRY = 30 * 1000;

// Create a single-use WebSocket ticket
const createWebSocketTicket = (user) => {

    const ticket = crypto.randomBytes(32).toString("hex");

    const expiresAt = Date.now() + TICKET_EXPIRY;

    tickets.set(ticket, {
        userId: user.userId,
        role: user.role,
        expiresAt
    });

    return ticket;
};

// Verify and consume a WebSocket ticket
const consumeWebSocketTicket = (ticket) => {

    const ticketData = tickets.get(ticket);

    if (!ticketData) {
        return null;
    }

    // Remove ticket immediately (single-use)
    tickets.delete(ticket);

    // Check ticket expiration
    if (Date.now() > ticketData.expiresAt) {
        return null;
    }

    return {
        userId: ticketData.userId,
        role: ticketData.role
    };
};

module.exports = {
    createWebSocketTicket,
    consumeWebSocketTicket
};
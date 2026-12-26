import api from "./api";

// Request a temporary WebSocket ticket
export const getWebSocketTicket = async () => {
  const response = await api.post("/auth/ws-ticket");

  return response.data;
};

// Connect to the live match WebSocket
export const connectMatchWebSocket = (ticket, matchId, since = 0) => {
  const ws = new WebSocket(
    `ws://localhost:4000/ws?ticket=${encodeURIComponent(ticket)}&matchId=${encodeURIComponent(matchId)}&since=${since}`
  );

  return ws;
};

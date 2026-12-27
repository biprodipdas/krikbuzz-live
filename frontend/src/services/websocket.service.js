
import api from "./api";

// Request a temporary WebSocket ticket
export const getWebSocketTicket = async () => {
  const response = await api.post("/auth/ws-ticket");

  return response.data;
};

// Connect to the live match WebSocket
export const connectMatchWebSocket = (ticket, matchId, since = 0) => {
  const wsProtocol =
    window.location.protocol === "https:" ? "wss:" : "ws:";

 const wsUrl = import.meta.env.VITE_API_URL
  .replace(/^https:/, "wss:")
  .replace(/^http:/, "ws:");

  const ws = new WebSocket(
    `${wsUrl}/ws?ticket=${encodeURIComponent(ticket)}&matchId=${encodeURIComponent(matchId)}&since=${since}`
  );

  return ws;
};

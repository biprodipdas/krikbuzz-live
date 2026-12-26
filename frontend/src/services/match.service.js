import api from "./api";

// Get all available matches
export const getMatches = async () => {
  const response = await api.get("/matches");
  return response.data;
};

// Get a particular match scoreboard
export const getMatchScore = async (matchId) => {
  const response = await api.get(`/matches/${matchId}/score`);
  return response.data;
};

// Get ball-by-ball history
export const getMatchBalls = async (matchId, since = 0) => {
  const response = await api.get(
    `/matches/${matchId}/balls?since=${since}`
  );

  return response.data;
};

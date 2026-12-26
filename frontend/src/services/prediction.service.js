import api from "./api";

// Submit an over prediction
export const submitPrediction = async (matchId, predictionData) => {
  const response = await api.post(
    `/matches/${matchId}/predictions`,
    predictionData
  );

  return response.data;
};

// Get match prediction leaderboard
export const getLeaderboard = async (matchId) => {
  const response = await api.get(
    `/matches/${matchId}/leaderboard`
  );

  return response.data;
};

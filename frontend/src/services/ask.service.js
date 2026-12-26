import api from "./api";

// Ask AI a question about the match
export const askMatchQuestion = async (matchId, question) => {
  const response = await api.post(
    `/matches/${matchId}/ask`,
    { question }
  );

  return response.data;
};

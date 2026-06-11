import api from "./api";

// ───────────── GET QUESTION EXPLANATION ─────────────
export const explainQuestion = (questionId) => {
  return api.get(`/questions/${questionId}/explanation`);
};

import api from "./api";

export const getQuizByClassId = (classId, page = 0, size = 10) => {
  return api.get(`/quizzes/class/${classId}`, {
    params: { page, size },
  });
};

export const getQuizHistoryResult = (quizId, page = 0, size = 10) => {
  return api.get(`/quiz-attempts/history/${quizId}`, {
    params: { page, size },
  });
};

export const getQuizDetailById = (id) => {
  return api.get(`/quizzes/detail/${id}`);
};

export const startQuizAttempt = (quizId) => {
  return api.post(`/quiz-attempts/start/${quizId}`);
};

export const submitQuizAttempt = (attemptId, answers) => {
  return api.post(`/quiz-attempts/${attemptId}/submit`, answers);
};

export const getAllHistory = (page = 0, size = 10) => {
  return api.get(`/quiz-attempts/history?page=${page}&size=${size}`);
};

export const getQuizAttemptResult = (attemptId) => {
  return api.get(`/quiz-attempts/${attemptId}/answers`);
};

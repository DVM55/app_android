import api from "./api";

export const getConversations = () => {
  return api.get("/chatbot/conversations");
};

export const createConversation = ({ classId, title }) => {
  return api.post("/chatbot/conversations", {
    classId,
    ...(title ? { title } : {}),
  });
};

export const sendMessage = ({ conversationId, message }) => {
  return api.post("/chatbot/chat", {
    conversationId,
    message,
  });
};

export const getConversationMessages = (conversationId) => {
  return api.get(`/chatbot/conversations/${conversationId}/messages`);
};

export const deleteConversation = (conversationId) => {
  return api.delete(`/chatbot/conversations/${conversationId}`);
};

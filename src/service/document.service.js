import api from "./api";

// ================= GET DOCUMENTS BY CLASS =================
export const getDocumentsByClass = (classId, params) => {
  return api.get(`/document/class/${classId}`, {
    params: {
      page: params?.page ?? 0,
      size: params?.size ?? 10,
    },
  });
};

import api from "./api";

export const getClasses = (params) => {
  return api.get("/class", {
    params: {
      page: params?.page ?? 0,
      size: params?.size ?? 10,
    },
  });
};

export const getClassById = (id) => {
  return api.get(`/class/${id}`);
};

// ================= JOIN CLASS =================
export const joinClass = (classCode) => {
  return api.post("/class/member/join", {
    classCode,
  });
};

export const getClassByCode = (classCode) => {
  return api.get(`/class/code/${classCode}`);
};

export const getClassMembers = (classId, params) => {
  return api.get(`/class/member/${classId}/approved`, {
    params: {
      username: params?.username || "",
      email: params?.email || "",
      page: params?.page ?? 0,
      size: params?.size ?? 10,
    },
  });
};

import axios from "axios";

import { BASE_URL } from "./config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { callGlobalLogout } from "../context/AuthProvider";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ===============================
// REQUEST INTERCEPTOR
// ===============================
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("ACCESS_TOKEN");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ===============================
// RESPONSE INTERCEPTOR
// ===============================

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

const forceLogout = async () => {
  await AsyncStorage.multiRemove(["ACCESS_TOKEN", "REFRESH_TOKEN"]);

  // reset app về login
  await callGlobalLogout();
};

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    // Không phải lỗi 401 → bỏ qua
    if (!error.response || error.response.status !== 401) {
      return Promise.reject(error);
    }

    // Các route public → không refresh
    if (
      originalRequest.url.includes("/auth/login") ||
      originalRequest.url.includes("/auth/register") ||
      originalRequest.url.includes("/auth/refresh-accessToken") // ← quan trọng!
    ) {
      return Promise.reject(error);
    }

    // Đã retry rồi mà vẫn 401 → logout
    if (originalRequest._retry) {
      forceLogout();
      return Promise.reject(error);
    }

    // Đang refresh → đẩy vào queue chờ
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    // Bắt đầu refresh token
    originalRequest._retry = true;
    isRefreshing = true;

    const refreshToken = await AsyncStorage.getItem("REFRESH_TOKEN");

    if (!refreshToken) {
      isRefreshing = false;
      forceLogout();
      return Promise.reject(error);
    }

    try {
      const res = await axios.post(`${BASE_URL}/auth/refresh-accessToken`, {
        refreshToken,
      });

      const { accessToken, refreshToken: newRefreshToken } = res.data.data;
      await AsyncStorage.setItem("ACCESS_TOKEN", accessToken);
      await AsyncStorage.setItem("REFRESH_TOKEN", newRefreshToken);

      api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
      processQueue(null, accessToken);

      if (originalRequest.method.toUpperCase() === "GET") {
        originalRequest.data = undefined;
      }

      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return api(originalRequest);
    } catch (err) {
      processQueue(err, null);
      forceLogout();
      return Promise.reject(err);
    } finally {
      isRefreshing = false;
    }
  },
);

export default api;

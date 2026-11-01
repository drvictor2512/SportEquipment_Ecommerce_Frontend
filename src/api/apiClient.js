import axios from "axios";

// Khi dev: Vite proxy chuyển /api/* → http://localhost:8080/api/*
// Khi prod: cần đặt VITE_API_BASE_URL trong .env
const BASE_URL = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "").replace(/\/api$/i, "");

const apiClient = axios.create({
    baseURL: BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// =========================
// Token Storage
// =========================

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

export const getAccessToken = () => {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const getRefreshToken = () => {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
};

export const setTokens = (token, refreshToken) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

export const clearTokens = () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.dispatchEvent(new Event('auth:expired'));
};

// =========================
// Request Interceptor
// =========================

apiClient.interceptors.request.use(
    (config) => {
        const token = getAccessToken();

        if (token && !config.skipAuth) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        if (config.skipAuth) delete config.headers.Authorization;

        if (config.data instanceof FormData) {
            delete config.headers["Content-Type"];
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// =========================
// Response Interceptor
// =========================

let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (callback) => {
    refreshSubscribers.push(callback);
};

const onRefreshed = (newToken) => {
    refreshSubscribers.forEach((callback) => callback(newToken));
    refreshSubscribers = [];
};

const onRefreshFailed = (error) => {
    refreshSubscribers.forEach((callback) => callback(null, error));
    refreshSubscribers = [];
};

apiClient.interceptors.response.use(
    (response) => {
        return response;
    },

    async (error) => {
        const originalRequest = error.config;

        if (!error.response) {
            return Promise.reject(error);
        }

        // Chỉ xử lý khi access token hết hạn / không hợp lệ
        if (
            originalRequest.skipAuth ||
            error.response.status !== 401 ||
            originalRequest._retry ||
            isAuthRequest(originalRequest.url)
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        const refreshToken = getRefreshToken();

        if (!refreshToken) {
            clearTokens();
            return Promise.reject(error);
        }

        // Nếu request khác đang refresh token
        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                subscribeTokenRefresh((newToken, refreshError) => {
                    if (refreshError || !newToken) {
                        reject(refreshError || error);
                        return;
                    }

                    originalRequest.headers.Authorization = `Bearer ${newToken}`;

                    resolve(apiClient(originalRequest));
                });
            });
        }

        isRefreshing = true;

        try {

            const response = await axios.post(
                `${BASE_URL}/api/auth/refresh`,
                {
                    refreshToken,
                },
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );

            const data = response.data?.data;

            const newAccessToken = data?.token;
            const newRefreshToken = data?.refreshToken;

            if (!newAccessToken || !newRefreshToken) {
                throw new Error("Refresh token response không hợp lệ");
            }

            // Lưu cả access token và refresh token mới
            setTokens(newAccessToken, newRefreshToken);

            isRefreshing = false;

            // Cho các request đang chờ dùng token mới
            onRefreshed(newAccessToken);

            // Retry request ban đầu
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

            return apiClient(originalRequest);
        } catch (refreshError) {
            isRefreshing = false;

            // Refresh thất bại -> xóa token
            clearTokens();

            onRefreshFailed(refreshError);

            // Có thể chuyển về Login ở tầng UI/router
            return Promise.reject(refreshError);
        }
    }
);

// =========================
// Auth Request Detection
// =========================

const isAuthRequest = (url = "") => {
    const authEndpoints = [
        "/api/auth/login",
        "/api/auth/register",
        "/api/auth/verify-register",
        "/api/auth/resend-register",
        "/api/auth/refresh",
        "/api/auth/forgot-password",
        "/api/auth/reset-password",
    ];

    return authEndpoints.some((endpoint) => url.includes(endpoint));
};

export default apiClient;

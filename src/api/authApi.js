import apiClient, {
    setTokens,
    clearTokens,
} from "./apiClient";

// Đăng ký
export const register = (data) => {
    return apiClient.post("/api/auth/register", data);
};

// Xác thực OTP đăng ký
export const verifyRegister = (data) => {
    return apiClient.post("/api/auth/verify-register", data);
};

// Gửi lại OTP đăng ký
export const resendRegister = (data) => {
    return apiClient.post("/api/auth/resend-register", data);
};

// Đăng nhập
export const login = async (data) => {
    const response = await apiClient.post("/api/auth/login", data);

    const token = response.data?.data?.token;
    const refreshToken = response.data?.data?.refreshToken;

    if (token && refreshToken) {
        setTokens(token, refreshToken);
    } else {
        clearTokens();
        throw new Error('Máy chủ không trả về phiên đăng nhập hợp lệ.');
    }

    return response;
};

// Đăng xuất
export const logout = async () => {
    try {
        return await apiClient.post("/api/auth/logout");
    } finally {
        clearTokens();
    }
};

// Quên mật khẩu
export const forgotPassword = (data, config = {}) => {
    return apiClient.post("/api/auth/forgot-password", data, { ...config, skipAuth: true });
};

// Đặt lại mật khẩu
export const resetPassword = (data, config = {}) => {
    return apiClient.post("/api/auth/reset-password", data, { ...config, skipAuth: true });
};

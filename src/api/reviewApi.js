import apiClient from "./apiClient";

export const REVIEWS_CHANGED_EVENT = 'product-reviews-changed';

const notifyReviewChanged = async (request) => {
    const response = await request;
    window.dispatchEvent(new Event(REVIEWS_CHANGED_EVENT));
    return response;
};

/**
 * Lấy danh sách đánh giá công khai của sản phẩm
 * GET /api/products/{productId}/reviews
 * Params: page, size, rating, etc.
 */
export const getProductReviews = async (productId, params = {}) => {
    return apiClient.get(`/api/products/${productId}/reviews`, { params });
};

/**
 * Lấy thống kê điểm đánh giá của sản phẩm
 * GET /api/products/{productId}/reviews/summary
 */
export const getProductReviewSummary = async (productId) => {
    return apiClient.get(`/api/products/${productId}/reviews/summary`);
};

/**
 * Đánh giá sản phẩm đã mua (Yêu cầu đăng nhập)
 * POST /api/orders/{orderId}/products/{productId}/review
 */
export const createProductReview = async (orderId, productId, data) => {
    return notifyReviewChanged(apiClient.post(`/api/orders/${orderId}/products/${productId}/review`, data));
};

/**
 * Lấy danh sách đánh giá của chính mình
 * GET /api/reviews/me
 */
export const getMyReviews = async (params = {}, config = {}) => {
    return apiClient.get("/api/reviews/me", { ...config, params });
};

/**
 * Sửa đánh giá của mình
 * PUT /api/reviews/{id}
 */
export const updateMyReview = async (id, data) => {
    return notifyReviewChanged(apiClient.put(`/api/reviews/${id}`, data));
};

/**
 * Xóa mềm đánh giá của mình
 * DELETE /api/reviews/{id}?version={version}
 */
export const deleteMyReview = async (id, version) => {
    return notifyReviewChanged(apiClient.delete(`/api/reviews/${id}`, {
        params: { version },
    }));
};

/**
 * Lấy danh sách review quản trị (chỉ schema mới).
 * GET /api/admin/reviews
 */
export const getAdminReviews = async (params = {}) => {
    return apiClient.get("/api/admin/reviews", { params });
};

/**
 * Ẩn review bằng version và lý do.
 * POST /api/admin/reviews/{id}/hide
 */
export const hideAdminReview = async (id, data) => {
    return notifyReviewChanged(apiClient.post(`/api/admin/reviews/${encodeURIComponent(id)}/hide`, data));
};

/**
 * Hiện lại review bằng version và lý do.
 * POST /api/admin/reviews/{id}/unhide
 */
export const unhideAdminReview = async (id, data) => {
    return notifyReviewChanged(apiClient.post(`/api/admin/reviews/${encodeURIComponent(id)}/unhide`, data));
};

export default {
    getProductReviews,
    getProductReviewSummary,
    createProductReview,
    getMyReviews,
    updateMyReview,
    deleteMyReview,
    getAdminReviews,
    hideAdminReview,
    unhideAdminReview,
};

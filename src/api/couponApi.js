import apiClient from './apiClient';

/**
 * Lấy danh sách coupon (có phân trang & lọc)
 * @param {object} params - { page, size, status, search }
 */
export const getCoupons = (params = {}) => {
  return apiClient.get('/api/admin/coupons', { params });
};

/**
 * Lấy chi tiết coupon theo ID
 */
export const getCouponById = (id) => {
  return apiClient.get(`/api/admin/coupons/${id}`);
};

/**
 * Lấy chi tiết coupon theo code
 */
export const getCouponByCode = (code) => {
  return apiClient.get(`/api/admin/coupons/code/${code}`);
};

/**
 * Tạo coupon mới
 * @param {object} data - { code, discountType, discountValue, minOrderAmount, maxDiscountAmount, startDate, endDate, usageLimit, status }
 */
export const createCoupon = (data) => {
  return apiClient.post('/api/admin/coupons', data);
};

/**
 * Cập nhật coupon
 * @param {string} id
 * @param {object} data
 */
export const updateCoupon = (id, data) => {
  return apiClient.put(`/api/admin/coupons/${id}`, data);
};

/**
 * Xóa coupon chưa sử dụng
 */
export const deleteCoupon = (id) => {
  return apiClient.delete(`/api/admin/coupons/${id}`);
};

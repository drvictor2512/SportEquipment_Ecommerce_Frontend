import apiClient from './apiClient';

/**
 * Lấy danh sách tất cả tài khoản người dùng từ hệ thống (yêu cầu quyền ADMIN)
 */
export const getAdminUsers = async () => {
  const response = await apiClient.get('/api/admin/users');
  return response.data?.data || [];
};

/**
 * Cập nhật quyền hạn (role) và trạng thái khóa (locked) của tài khoản
 * @param {string} userId - ID người dùng cần cập nhật
 * @param {object} payload - { role: 'ADMIN' | 'USER', locked: boolean }
 */
export const updateAccountAccess = async (userId, payload) => {
  const response = await apiClient.put(`/api/admin/users/${userId}/access`, payload);
  return response.data?.data;
};

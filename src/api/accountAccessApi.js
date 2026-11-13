import apiClient from './apiClient';
import { readAdminPages } from './readAdminPages';

/**
 * Lấy danh sách tất cả tài khoản người dùng từ hệ thống (yêu cầu quyền ADMIN)
 */
export const getAdminUsers = async () => {
  return readAdminPages(params => apiClient.get('/api/admin/users', { params }));
};

/**
 * Cập nhật quyền hạn (role) và trạng thái khóa (locked) của tài khoản
 * @param {string} userId - ID người dùng cần cập nhật
 * @param {object} payload - { role: 'ADMIN' | 'USER', locked: boolean }
 */
export const updateAccountAccess = async (userId, payload) => {
  const response = await apiClient.put(`/api/admin/users/${userId}/access`, payload);
  const data = response.data?.data;
  if (data?.id !== userId || !['ADMIN', 'USER'].includes(data.role) || typeof data.locked !== 'boolean') {
    throw new Error('Kết quả cập nhật tài khoản không hợp lệ. Vui lòng làm mới danh sách.');
  }
  return data;
};

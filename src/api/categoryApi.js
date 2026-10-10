import apiClient from "./apiClient";

/**
 * Lấy danh sách danh mục (hỗ trợ cả /api/categories và /api/admin/categories)
 */
export const getCategories = async (params = {}) => {
  try {
    return await apiClient.get("/api/categories", { params });
  } catch (error) {
    return await apiClient.get("/api/admin/categories", { params });
  }
};

/**
 * Lấy chi tiết danh mục theo ID
 */
export const getCategoryById = async (id) => {
  try {
    return await apiClient.get(`/api/categories/${id}`);
  } catch (error) {
    return await apiClient.get(`/api/admin/categories/${id}`);
  }
};

/**
 * Tạo mới danh mục
 */
export const createCategory = async (categoryData) => {
  try {
    return await apiClient.post("/api/admin/categories", categoryData);
  } catch (error) {
    return await apiClient.post("/api/categories", categoryData);
  }
};

/**
 * Cập nhật danh mục
 */
export const updateCategory = async (id, categoryData) => {
  try {
    return await apiClient.put(`/api/admin/categories/${id}`, categoryData);
  } catch (error) {
    return await apiClient.put(`/api/categories/${id}`, categoryData);
  }
};

/**
 * Xóa danh mục (xóa mềm hoặc xóa cứng theo backend)
 */
export const deleteCategory = async (id) => {
  try {
    return await apiClient.delete(`/api/admin/categories/${id}`);
  } catch (error) {
    return await apiClient.delete(`/api/categories/${id}`);
  }
};

/**
 * Khôi phục danh mục đã xóa
 */
export const restoreCategory = async (id) => {
  try {
    return await apiClient.post(`/api/admin/categories/${id}/restore`);
  } catch (error) {
    return await apiClient.put(`/api/categories/${id}`, { isDeleted: false, status: 'ACTIVE' });
  }
};

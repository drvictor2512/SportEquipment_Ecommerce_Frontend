import apiClient from "./apiClient";

/**
 * Lấy danh sách tất cả danh mục kèm danh mục con (Công khai)
 * GET /api/categories
 */
export const getCategories = async () => {
    return apiClient.get("/api/categories");
};

/**
 * Lấy chi tiết danh mục theo ID
 * GET /api/categories/{id}
 */
export const getCategoryById = async (id) => {
    return apiClient.get(`/api/categories/${id}`);
};

/**
 * Tạo danh mục mới (ADMIN)
 * POST /api/categories
 */
export const createCategory = async (data) => {
    return apiClient.post("/api/categories", data);
};

/**
 * Cập nhật danh mục (ADMIN)
 * PUT /api/categories/{id}
 */
export const updateCategory = async (id, data) => {
    return apiClient.put(`/api/categories/${id}`, data);
};

/**
 * Xóa danh mục (ADMIN)
 * DELETE /api/categories/{id}
 */
export const deleteCategory = async (id) => {
    return apiClient.delete(`/api/categories/${id}`);
};

/**
 * Thêm danh mục con (ADMIN)
 * POST /api/categories/{categoryId}/subcategories
 */
export const createSubCategory = async (categoryId, data) => {
    return apiClient.post(`/api/categories/${categoryId}/subcategories`, data);
};

/**
 * Đổi tên danh mục con (ADMIN)
 * PUT /api/categories/{categoryId}/subcategories/{subCategoryId}
 */
export const updateSubCategory = async (categoryId, subCategoryId, data) => {
    return apiClient.put(`/api/categories/${categoryId}/subcategories/${subCategoryId}`, data);
};

/**
 * Xóa danh mục con (ADMIN)
 * DELETE /api/categories/{categoryId}/subcategories/{subCategoryId}
 */
export const deleteSubCategory = async (categoryId, subCategoryId) => {
    return apiClient.delete(`/api/categories/${categoryId}/subcategories/${subCategoryId}`);
};

export default {
    getCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
    createSubCategory,
    updateSubCategory,
    deleteSubCategory,
};

import apiClient from "./apiClient";

/**
 * Lấy danh sách sản phẩm (hỗ trợ cả /api/admin/products và /api/products)
 */
export const getProducts = async (params = {}) => {
  try {
    return await apiClient.get("/api/admin/products", { params });
  } catch (error) {
    return await apiClient.get("/api/products", { params });
  }
};

export const getAdminProducts = async (params = {}) => {
  return getProducts(params);
};

/**
 * Lấy chi tiết sản phẩm theo ID
 */
export const getProductById = async (id) => {
  try {
    return await apiClient.get(`/api/admin/products/${id}`);
  } catch (error) {
    return await apiClient.get(`/api/products/${id}`);
  }
};

/**
 * Tạo mới sản phẩm (hỗ trợ cả JSON và multipart/form-data)
 */
export const createProduct = async (productData) => {
  const isFormData = typeof FormData !== 'undefined' && productData instanceof FormData;
  const config = isFormData ? { headers: { "Content-Type": "multipart/form-data" } } : {};
  return await apiClient.post("/api/products", productData, config);
};

/**
 * Cập nhật sản phẩm theo ID
 */
export const updateProduct = async (id, productData) => {
  const isFormData = typeof FormData !== 'undefined' && productData instanceof FormData;
  const config = isFormData ? { headers: { "Content-Type": "multipart/form-data" } } : {};
  return await apiClient.put(`/api/products/${id}`, productData, config);
};

/**
 * Xóa sản phẩm theo ID
 */
export const deleteProduct = async (id) => {
  try {
    return await apiClient.delete(`/api/admin/products/${id}`);
  } catch (error) {
    return await apiClient.delete(`/api/products/${id}`);
  }
};

/**
 * Khôi phục sản phẩm đã xóa
 */
export const restoreProduct = async (id) => {
  try {
    return await apiClient.post(`/api/admin/products/${id}/restore`);
  } catch (error) {
    return await apiClient.put(`/api/products/${id}`, { isDeleted: false, status: 'ACTIVE' });
  }
};

/**
 * Lấy danh sách danh mục phục vụ chọn danh mục khi tạo/sửa sản phẩm
 */
export const getCategories = async () => {
  try {
    return await apiClient.get("/api/categories");
  } catch (error) {
    return await apiClient.get("/api/admin/categories");
  }
};

/**
 * Lấy sản phẩm theo danh mục
 */
export const getProductsByCategory = async (categoryId, params = {}) => {
  return apiClient.get(`/api/products/category/${categoryId}`, { params });
};

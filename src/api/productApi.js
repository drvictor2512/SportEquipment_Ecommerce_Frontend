import apiClient from "./apiClient";
export const getProducts = async () => {
    return apiClient.get("/api/products");
}

export const getProductsBySubCategory = async () => {
    return apiClient.get("/api/products/")
}

// Lấy chi tiết 1 sản phẩm theo ID
export const getProductById = (id) => {
  return apiClient.get(`/api/products/${id}`);
};

export const getProductsByCategory = async (categoryId, params = {}) => {
    return apiClient.get(`/api/products/category/${categoryId}`, { params });
}

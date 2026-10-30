import apiClient from "./apiClient";

// Lấy giỏ hàng
export const getCart = async () => {
    return apiClient.get("/api/cart");
};

// Thêm sản phẩm vào giỏ hàng
export const addToCart = async (itemData) => {
    if (!itemData?.productId) {
        throw new Error("productId là bắt buộc");
    }

    return apiClient.post("/api/cart/items", itemData);
};

// Cập nhật số lượng sản phẩm
export const updateCartItem = async (productId, updateData) => {
    if (!productId) {
        throw new Error("productId là bắt buộc");
    }

    return apiClient.put(
        `/api/cart/items/${productId}`,
        updateData
    );
};

// Xóa sản phẩm khỏi giỏ hàng
export const removeCartItem = async (productId) => {
    if (!productId) {
        throw new Error("productId là bắt buộc");
    }

    return apiClient.delete(`/api/cart/items/${productId}`);
};

// Làm trống giỏ hàng
export const clearCart = async () => {
    return apiClient.delete("/api/cart");
};

export default {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart,
};
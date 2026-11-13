import apiClient from "./apiClient";

async function cartChanged(request) {
    const response = await request;
    window.dispatchEvent(new Event('cart:changed'));
    return response;
}

// Lấy giỏ hàng
export const getCart = async (config = {}) => {
    return apiClient.get("/api/cart", config);
};

// Thêm sản phẩm vào giỏ hàng
export const addToCart = async (itemData) => {
    if (!itemData?.productId) {
        throw new Error("productId là bắt buộc");
    }

    return cartChanged(apiClient.post("/api/cart/items", itemData));
};

// Cập nhật số lượng sản phẩm
export const updateCartItem = async (productId, updateData) => {
    if (!productId) {
        throw new Error("productId là bắt buộc");
    }

    return cartChanged(apiClient.put(
        `/api/cart/items/${productId}`,
        updateData
    ));
};

// Xóa sản phẩm khỏi giỏ hàng
export const removeCartItem = async (productId) => {
    if (!productId) {
        throw new Error("productId là bắt buộc");
    }

    return cartChanged(apiClient.delete(`/api/cart/items/${productId}`));
};

// Làm trống giỏ hàng
export const clearCart = async () => {
    return cartChanged(apiClient.delete("/api/cart"));
};

export default {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart,
};

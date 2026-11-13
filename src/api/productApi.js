import apiClient from "./apiClient";
import { readAdminPages } from './readAdminPages';

/**
 * Helper build FormData cho POST và PUT sản phẩm
 * @param {Object} productData
 * @param {string} productData.subCategoryId
 * @param {string} productData.name
 * @param {string} [productData.description]
 * @param {string} [productData.brand]
 * @param {number} productData.price
 * @param {number} productData.stockQuantity
 * @param {string} productData.status - 'ACTIVE' | 'OUT_OF_STOCK' | 'INACTIVE'
 * @param {File[]|FileList} [productData.images] - Danh sách 1-6 file ảnh (png/jpeg)
 */
export const buildProductFormData = (productData) => {
    if (productData instanceof FormData) {
        return productData;
    }

    const formData = new FormData();

    if (productData.subCategoryId !== undefined && productData.subCategoryId !== null) {
        formData.append("subCategoryId", String(productData.subCategoryId));
    }
    if (productData.name !== undefined && productData.name !== null) {
        formData.append("name", String(productData.name));
    }
    if (productData.description !== undefined && productData.description !== null) {
        formData.append("description", String(productData.description));
    }
    if (productData.brand !== undefined && productData.brand !== null) {
        formData.append("brand", String(productData.brand));
    }
    if (productData.price !== undefined && productData.price !== null) {
        formData.append("price", String(productData.price));
    }
    if (productData.stockQuantity !== undefined && productData.stockQuantity !== null) {
        formData.append("stockQuantity", String(productData.stockQuantity));
    }
    if (productData.status !== undefined && productData.status !== null) {
        formData.append("status", String(productData.status));
    }

    // Xử lý danh sách ảnh (multipart part images)
    if (productData.images) {
        if (Array.isArray(productData.images) || productData.images instanceof FileList) {
            Array.from(productData.images).forEach((file) => {
                if (file instanceof File || file instanceof Blob) {
                    formData.append("images", file);
                }
            });
        } else if (productData.images instanceof File || productData.images instanceof Blob) {
            formData.append("images", productData.images);
        }
    }

    return formData;
};

/**
 * Lấy danh sách sản phẩm công khai
 * GET /api/products
 * 
 * @param {Object} [params]
 * @param {number} [params.page=0] - Trang bắt đầu từ 0
 * @param {number} [params.size=20] - Số sản phẩm mỗi trang (1-100)
 * @param {string} [params.name] - Tên chứa chuỗi tìm kiếm
 * @param {string} [params.brand] - Hãng khớp chính xác, không phân biệt hoa/thường
 * @param {string} [params.categoryId] - ID danh mục cha
 * @param {string} [params.subCategoryId] - ID danh mục con
 * @param {number} [params.minPrice] - Giá tối thiểu
 * @param {number} [params.maxPrice] - Giá tối đa
 * @param {'ALL'|'ACTIVE'|'INCLUDE_OUT_OF_STOCK'|'INACTIVE'} [params.inventoryStatus]
 * @param {'name'|'price'|'createdAt'|'updatedAt'|'stockQuantity'} [params.sortBy='createdAt']
 * @param {'asc'|'desc'} [params.direction='desc']
 */
export const getProducts = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== "")
    );
    return apiClient.get("/api/products", { params: cleanParams });
};

/**
 * Tìm sản phẩm theo tên
 * GET /api/products/search
 * 
 * @param {Object} params
 * @param {string} params.name - Tên chuỗi tìm kiếm (bắt buộc)
 * @param {number} [params.page=0]
 * @param {number} [params.size=20]
 * @param {string} [params.brand]
 * @param {string} [params.categoryId]
 * @param {string} [params.subCategoryId]
 * @param {number} [params.minPrice]
 * @param {number} [params.maxPrice]
 * @param {'ALL'|'ACTIVE'|'INCLUDE_OUT_OF_STOCK'|'INACTIVE'} [params.inventoryStatus]
 * @param {'name'|'price'|'createdAt'|'updatedAt'|'stockQuantity'} [params.sortBy='createdAt']
 * @param {'asc'|'desc'} [params.direction='desc']
 */
export const searchProducts = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== "")
    );
    return apiClient.get("/api/products/search", { params: cleanParams });
};

/**
 * Chi tiết sản phẩm công khai (Hình 1)
 * GET /api/products/{id}
 * 
 * @param {string} id - ID sản phẩm (bắt buộc)
 */
export const getProductById = async (id) => {
    if (!id) {
        throw new Error("Product ID là bắt buộc");
    }
    return apiClient.get(`/api/products/${id}`);
};

/**
 * Lấy sản phẩm thuộc danh mục (Hình 2)
 * GET /api/products/category/{categoryId}
 * 
 * categoryId trên đường dẫn là bắt buộc và không được khác categoryId trong query.
 * Áp dụng cùng quy tắc hiển thị và phân trang của catalog công khai.
 * 
 * @param {string} categoryId - ID danh mục cha (bắt buộc)
 * @param {Object} [params]
 * @param {number} [params.page=0] - Trang bắt đầu từ 0
 * @param {number} [params.size=20] - Số sản phẩm mỗi trang (1-100)
 * @param {string} [params.name] - Tên chứa chuỗi tìm kiếm
 * @param {string} [params.brand] - Hãng khớp chính xác, không phân biệt hoa/thường
 * @param {string} [params.subCategoryId] - ID danh mục con
 * @param {number} [params.minPrice] - Giá tối thiểu
 * @param {number} [params.maxPrice] - Giá tối đa
 * @param {'ALL'|'ACTIVE'|'INCLUDE_OUT_OF_STOCK'|'INACTIVE'} [params.inventoryStatus]
 * @param {'name'|'price'|'createdAt'|'updatedAt'|'stockQuantity'} [params.sortBy='createdAt']
 * @param {'asc'|'desc'} [params.direction='desc']
 */
export const getProductsByCategory = async (categoryId, params = {}) => {
    if (!categoryId) {
        throw new Error("categoryId là bắt buộc");
    }
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== "")
    );
    // categoryId trong query (nếu gửi) không được khác categoryId trên đường dẫn
    cleanParams.categoryId = categoryId;
    return apiClient.get(`/api/products/category/${categoryId}`, { params: cleanParams });
};

/**
 * Lấy sản phẩm thuộc danh mục con (Hình 3)
 * GET /api/products/subcategory/{subCategoryId}
 * 
 * subCategoryId trên đường dẫn không được khác subCategoryId trong query.
 * Áp dụng cùng quy tắc catalog công khai.
 * 
 * @param {string} subCategoryId - ID danh mục con (bắt buộc)
 * @param {Object} [params]
 * @param {number} [params.page=0] - Trang bắt đầu từ 0
 * @param {number} [params.size=20] - Số sản phẩm mỗi trang (1-100)
 * @param {string} [params.name] - Tên chứa chuỗi tìm kiếm
 * @param {string} [params.brand] - Hãng khớp chính xác, không phân biệt hoa/thường
 * @param {string} [params.categoryId] - ID danh mục cha
 * @param {number} [params.minPrice] - Giá tối thiểu
 * @param {number} [params.maxPrice] - Giá tối đa
 * @param {'ALL'|'ACTIVE'|'INCLUDE_OUT_OF_STOCK'|'INACTIVE'} [params.inventoryStatus]
 * @param {'name'|'price'|'createdAt'|'updatedAt'|'stockQuantity'} [params.sortBy='createdAt']
 * @param {'asc'|'desc'} [params.direction='desc']
 */
export const getProductsBySubCategory = async (subCategoryId, params = {}) => {
    if (!subCategoryId) {
        throw new Error("subCategoryId là bắt buộc");
    }
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== "")
    );
    // subCategoryId trong query (nếu gửi) không được khác subCategoryId trên đường dẫn
    cleanParams.subCategoryId = subCategoryId;
    return apiClient.get(`/api/products/subcategory/${subCategoryId}`, { params: cleanParams });
};

/**
 * Tạo sản phẩm mới (ADMIN)
 * POST /api/products
 * 
 * Multipart: cần 1–6 ảnh, các field thông tin sản phẩm bắt buộc. subCategoryId phải tồn tại.
 * @param {FormData|Object} productData
 */
export const createProduct = async (productData) => {
    const formData = buildProductFormData(productData);
    return apiClient.post("/api/products", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

/**
 * Cập nhật sản phẩm (ADMIN)
 * PUT /api/products/{id}
 * 
 * Gửi đủ field bắt buộc, không phải PATCH.
 * Bỏ images để giữ ảnh cũ; gửi ảnh mới để thay toàn bộ bộ ảnh.
 * @param {string} id
 * @param {FormData|Object} productData
 */
export const updateProduct = async (id, productData) => {
    const formData = buildProductFormData(productData);
    return apiClient.put(`/api/products/${id}`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

/**
 * Xóa mềm sản phẩm (ADMIN)
 * DELETE /api/products/{id}
 * 
 * Giữ document và ảnh để có thể khôi phục.
 * @param {string} id
 */
export const deleteProduct = async (id) => {
    return apiClient.delete(`/api/products/${id}`);
};

// ============================================
// ADMIN PRODUCT ENDPOINTS (/api/admin/products)
// ============================================

/**
 * Danh sách sản phẩm quản trị (ADMIN)
 * GET /api/admin/products
 * 
 * @param {Object} [params]
 * @param {boolean} [params.includeDeleted=true]
 * @param {string} [params.status]
 */
export const getAdminProducts = async (params = {}) => {
    return apiClient.get("/api/admin/products", { params });
};

export const getAllAdminProducts = (params = {}) => readAdminPages(
    pagination => getAdminProducts({ ...params, ...pagination })
);

/**
 * Chi tiết sản phẩm quản trị (ADMIN)
 * GET /api/admin/products/{id}
 * 
 * @param {string} id
 */
export const getAdminProductById = async (id) => {
    return apiClient.get(`/api/admin/products/${id}`);
};

/**
 * Khôi phục sản phẩm đã xóa mềm (ADMIN)
 * POST /api/admin/products/{id}/restore
 * 
 * @param {string} id
 */
export const restoreProduct = async (id) => {
    return apiClient.post(`/api/admin/products/${id}/restore`);
};

export default {
    getProducts,
    searchProducts,
    getProductById,
    getProductsByCategory,
    getProductsBySubCategory,
    createProduct,
    updateProduct,
    deleteProduct,
    getAdminProducts,
    getAdminProductById,
    restoreProduct,
    buildProductFormData,
};

import { useState, useEffect } from "react";
import { createProduct, updateProduct } from "../api/productApi";
import { getCategories } from "../api/categoryApi";
import { getCategoryLabel, getSubCategoryLabel } from "../utils/categoryLabels";

export default function ProductAdminModal({
    isOpen,
    onClose,
    editingProduct = null,
    onSuccess,
}) {
    const isEdit = Boolean(editingProduct && editingProduct.id);

    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState({
        subCategoryId: "",
        name: "",
        description: "",
        brand: "",
        price: "",
        stockQuantity: "",
        status: "ACTIVE",
    });
    const [imageFiles, setImageFiles] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [categoriesError, setCategoriesError] = useState("");

    // Load categories for dropdown
    useEffect(() => {
        if (!isOpen) return;

        getCategories()
            .then((res) => {
                const list = res.data?.data?.content || res.data?.data || res.data || [];
                setCategories(Array.isArray(list) ? list : []);
            })
            .catch((err) => {
                setCategoriesError(err.response?.data?.message || err.message || "Không thể tải danh mục sản phẩm.");
            });
    }, [isOpen]);

    // Populate editing values
    useEffect(() => {
        if (editingProduct) {
            setFormData({
                subCategoryId: editingProduct.subCategoryId || "",
                name: editingProduct.name || editingProduct.title || "",
                description: editingProduct.description || "",
                brand: editingProduct.brand || "",
                price: editingProduct.price !== undefined ? String(editingProduct.price) : "",
                stockQuantity: editingProduct.stockQuantity !== undefined ? String(editingProduct.stockQuantity) : "",
                status: editingProduct.status || "ACTIVE",
            });
            setImageFiles([]);
        } else {
            setFormData({
                subCategoryId: "",
                name: "",
                description: "",
                brand: "",
                price: "",
                stockQuantity: "",
                status: "ACTIVE",
            });
            setImageFiles([]);
        }
        setErrorMsg("");
        setSuccessMsg("");
        setCategoriesError("");
    }, [editingProduct, isOpen]);

    if (!isOpen) return null;

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        e.target.value = "";
        if (files.length > 6) {
            setErrorMsg("Bạn chỉ có thể chọn tối đa 6 ảnh.");
            return;
        }
        const invalidFile = files.find((file) => !["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024);
        if (invalidFile) {
            setErrorMsg(`Ảnh "${invalidFile.name}" không hợp lệ. Chỉ nhận PNG, JPEG hoặc WEBP, tối đa 2 MB mỗi ảnh.`);
            return;
        }
        setImageFiles(files);
        setErrorMsg("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        if (!formData.name.trim()) {
            setErrorMsg("Vui lòng nhập tên sản phẩm.");
            return;
        }
        if (!formData.subCategoryId.trim()) {
            setErrorMsg("Vui lòng chọn hoặc nhập mã danh mục con.");
            return;
        }
        if (!Number.isFinite(Number(formData.price)) || Number(formData.price) <= 0) {
            setErrorMsg("Giá sản phẩm phải lớn hơn 0.");
            return;
        }
        if (formData.stockQuantity === "" || !Number.isInteger(Number(formData.stockQuantity)) || Number(formData.stockQuantity) < 0) {
            setErrorMsg("Số lượng tồn kho phải là số nguyên không âm.");
            return;
        }
        if (!isEdit && imageFiles.length === 0) {
            setErrorMsg("Sản phẩm mới cần có ít nhất 1 ảnh.");
            return;
        }

        setSubmitting(true);

        try {
            const payload = {
                subCategoryId: formData.subCategoryId.trim(),
                name: formData.name.trim(),
                description: formData.description.trim(),
                brand: formData.brand.trim(),
                price: parseFloat(formData.price),
                stockQuantity: parseInt(formData.stockQuantity, 10),
                status: formData.status,
                images: imageFiles,
            };

            let response;
            if (isEdit) {
                response = await updateProduct(editingProduct.id, payload);
                setSuccessMsg("Cập nhật sản phẩm thành công.");
            } else {
                response = await createProduct(payload);
                setSuccessMsg("Thêm sản phẩm thành công.");
            }

            if (onSuccess) {
                await onSuccess(response?.data?.data ?? response?.data);
            }

            onClose();
        } catch (err) {
            console.error("Không thể lưu sản phẩm:", err);
            const backendError =
                err.response?.data?.message ||
                err.response?.data?.errors?.name ||
                err.message ||
                "Đã xảy ra lỗi khi lưu sản phẩm.";
            setErrorMsg(backendError);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 sm:p-8 relative border border-slate-100 max-h-[96vh] overflow-y-auto">
                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 text-gray-400 hover:text-gray-700 w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
                >
                    ✕
                </button>

                <div className="mb-6">
                    <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 block">
                        QUẢN LÝ DANH MỤC SẢN PHẨM
                    </span>
                    <h2 className="text-2xl font-black text-slate-900">
                        {isEdit ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới"}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                        Ảnh và thông tin sản phẩm sẽ được gửi lên máy chủ. Yêu cầu quyền quản trị.
                    </p>
                </div>

                {errorMsg && (
                    <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                        <span className="font-bold">⚠ Lỗi:</span> {errorMsg}
                    </div>
                )}

                {successMsg && (
                    <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
                        <span className="font-bold">✓ Thành công:</span> {successMsg}
                    </div>
                )}

                {categoriesError && (
                    <div className="mb-4 p-3.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl" role="alert">
                        Không thể tải danh mục: {categoriesError} Bạn vẫn có thể nhập mã danh mục con.
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Name */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                            Tên sản phẩm <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="Ví dụ: Bóng thi đấu FIFA Pro"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* SubCategory Selection / Input */}
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">
                                Danh mục con <span className="text-red-500">*</span>
                            </label>
                            {categories.length > 0 ? (
                                <select
                                    value={formData.subCategoryId}
                                    onChange={(e) => setFormData({ ...formData, subCategoryId: e.target.value })}
                                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                >
                                    <option value="">-- Chọn danh mục con --</option>
                                    {categories.map((cat) => (
                                        <optgroup key={cat.id || cat.name} label={getCategoryLabel(cat.name)}>
                                            {(cat.subCategories || []).map((sub) => (
                                                <option key={sub.id} value={sub.id}>
                                                    {getSubCategoryLabel(sub.name, cat.name)}
                                                </option>
                                            ))}
                                        </optgroup>
                                    ))}
                                </select>
                            ) : null}
                            <input
                                type="text"
                                placeholder="Hoặc nhập mã UUID danh mục con..."
                                value={formData.subCategoryId}
                                onChange={(e) => setFormData({ ...formData, subCategoryId: e.target.value })}
                                className="w-full mt-1.5 px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* Brand */}
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">
                                Thương hiệu
                            </label>
                            <input
                                type="text"
                                placeholder="Ví dụ: Nike, ApexPro, Puma..."
                                value={formData.brand}
                                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {/* Price */}
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">
                                Giá bán (VNĐ) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                required
                                placeholder="1.990.000"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* Stock Quantity */}
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">
                                Số lượng tồn kho <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                min="0"
                                required
                                placeholder="50"
                                value={formData.stockQuantity}
                                onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* Status */}
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">
                                Trạng thái sản phẩm <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                            >
                                <option value="ACTIVE">Đang kinh doanh</option>
                                <option value="OUT_OF_STOCK">Hết hàng</option>
                                <option value="INACTIVE">Ngừng kinh doanh</option>
                            </select>
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                            Mô tả sản phẩm
                        </label>
                        <textarea
                            rows={3}
                            placeholder="Mô tả tính năng, chất liệu và thông số kỹ thuật..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Image Files (Multipart: 1-6 images) */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                            Hình ảnh sản phẩm (1–6 ảnh, tối đa 2 MB/ảnh) {!isEdit && <span className="text-red-500">*</span>}
                        </label>
                        <p className="text-[11px] text-gray-500 mb-2">
                            {isEdit
                                ? "Không bắt buộc: chọn ảnh mới để thay toàn bộ ảnh hiện tại; để trống nếu muốn giữ ảnh cũ."
                                : "Chọn từ 1 đến 6 ảnh định dạng JPEG, PNG hoặc WEBP."}
                        </p>
                        <input
                            type="file"
                            multiple
                            accept="image/png, image/jpeg, image/webp"
                            required={!isEdit}
                            disabled={submitting}
                            onChange={handleFileChange}
                            className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                        />
                        {imageFiles.length > 0 && (
                            <div className="mt-2 text-xs text-emerald-600 font-medium">
                                Đã chọn {imageFiles.length} ảnh: {imageFiles.map((f) => f.name).join(", ")}
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                            className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-bold text-xs hover:bg-gray-50 transition-colors"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 disabled:opacity-50 transition-all flex items-center gap-2"
                        >
                            {submitting ? (
                                <>
                                    <svg className="animate-spin h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="none">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                                    </svg>
                                    <span>Đang xử lý...</span>
                                </>
                            ) : (
                                <span>{isEdit ? "Lưu thay đổi" : "Thêm sản phẩm"}</span>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

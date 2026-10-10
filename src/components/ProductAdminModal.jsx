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

    // Load categories for dropdown
    useEffect(() => {
        if (!isOpen) return;

        getCategories()
            .then((res) => {
                const list = res.data?.data || res.data || [];
                setCategories(Array.isArray(list) ? list : []);
            })
            .catch((err) => {
                console.warn("Could not load categories:", err);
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
    }, [editingProduct, isOpen]);

    if (!isOpen) return null;

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 6) {
            setErrorMsg("You can select up to 6 images (PNG/JPEG, up to 2 MB each).");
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
            setErrorMsg("Product name is required.");
            return;
        }
        if (!formData.subCategoryId.trim()) {
            setErrorMsg("Subcategory ID is required.");
            return;
        }
        if (!formData.price || parseFloat(formData.price) <= 0) {
            setErrorMsg("Product price must be greater than zero.");
            return;
        }
        if (formData.stockQuantity === "" || parseInt(formData.stockQuantity) < 0) {
            setErrorMsg("Stock quantity cannot be negative.");
            return;
        }
        if (!isEdit && imageFiles.length === 0) {
            setErrorMsg("New products require 1 to 6 images.");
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
                setSuccessMsg("Product updated successfully.");
            } else {
                response = await createProduct(payload);
                setSuccessMsg("Product created successfully.");
            }

            if (onSuccess) {
                onSuccess(response?.data?.data);
            }

            setTimeout(() => {
                onClose();
            }, 1200);
        } catch (err) {
            console.error("Could not save product:", err);
            const backendError =
                err.response?.data?.message ||
                err.response?.data?.errors?.name ||
                err.message ||
                "An error occurred while saving the product.";
            setErrorMsg(backendError);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 relative border border-slate-100 max-h-[92vh] overflow-y-auto">
                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 text-gray-400 hover:text-gray-700 w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
                >
                    ✕
                </button>

                <div className="mb-6">
                    <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 block">
                        ADMIN CATALOG MANAGEMENT
                    </span>
                    <h2 className="text-2xl font-black text-slate-900">
                        {isEdit ? "Edit Product (PUT /api/products/{id})" : "Add New Product (POST /api/products)"}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                        Backend API format: multipart form data, ADMIN authorization required.
                    </p>
                </div>

                {errorMsg && (
                    <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                        <span className="font-bold">⚠️ Error:</span> {errorMsg}
                    </div>
                )}

                {successMsg && (
                    <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
                        <span className="font-bold">✓ Success:</span> {successMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Name */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                            Product name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. FIFA Pro Match Ball"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* SubCategory Selection / Input */}
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">
                                Subcategory (subCategoryId) <span className="text-red-500">*</span>
                            </label>
                            {categories.length > 0 ? (
                                <select
                                    value={formData.subCategoryId}
                                    onChange={(e) => setFormData({ ...formData, subCategoryId: e.target.value })}
                                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                >
                                    <option value="">-- Select a subcategory --</option>
                                    {categories.map((cat) => (
                                        <optgroup key={cat.id || cat.name} label={getCategoryLabel(cat.name)}>
                                            {(cat.subCategories || []).map((sub) => (
                                                <option key={sub.id} value={sub.id}>
                                                    {getSubCategoryLabel(sub.name, cat.name)} (ID: {sub.id})
                                                </option>
                                            ))}
                                        </optgroup>
                                    ))}
                                </select>
                            ) : null}
                            <input
                                type="text"
                                placeholder="Or enter a subcategory UUID..."
                                value={formData.subCategoryId}
                                onChange={(e) => setFormData({ ...formData, subCategoryId: e.target.value })}
                                className="w-full mt-1.5 px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* Brand */}
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">
                                Brand
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Nike, ApexPro, Puma..."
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
                                Price <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                required
                                placeholder="199.99"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* Stock Quantity */}
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">
                                Stock quantity <span className="text-red-500">*</span>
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
                                Product status <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                            >
                                <option value="ACTIVE">ACTIVE (Available)</option>
                                <option value="OUT_OF_STOCK">OUT_OF_STOCK (Out of stock)</option>
                                <option value="INACTIVE">INACTIVE (Inactive)</option>
                            </select>
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                            Product description
                        </label>
                        <textarea
                            rows={3}
                            placeholder="Describe features, materials, and technical specifications..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Image Files (Multipart: 1-6 images) */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                            Product images (1–6 files, max 2 MB each) {!isEdit && <span className="text-red-500">*</span>}
                        </label>
                        <p className="text-[11px] text-gray-500 mb-2">
                            {isEdit
                                ? "Optional: select new images to replace all current images, or leave empty to keep them."
                                : "Select 1–6 JPEG/PNG images to upload."}
                        </p>
                        <input
                            type="file"
                            multiple
                            accept="image/png, image/jpeg, image/webp"
                            onChange={handleFileChange}
                            className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                        />
                        {imageFiles.length > 0 && (
                            <div className="mt-2 text-xs text-emerald-600 font-medium">
                                {imageFiles.length} file(s) selected: {imageFiles.map((f) => f.name).join(", ")}
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-bold text-xs hover:bg-gray-50 transition-colors"
                        >
                            Cancel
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
                                    <span>Processing...</span>
                                </>
                            ) : (
                                <span>{isEdit ? "Save Changes" : "Create Product"}</span>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

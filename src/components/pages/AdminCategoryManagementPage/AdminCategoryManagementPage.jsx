import React, { useState, useEffect } from 'react';
import {
  FolderTree,
  ShieldCheck,
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  Database,
  CheckCircle,
  AlertCircle,
  CornerDownRight,
  ChevronDown,
  ChevronRight,
  ShieldAlert,
  Layers
} from 'lucide-react';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  createSubCategory,
  updateSubCategory,
  deleteSubCategory
} from '../../../api/categoryApi';
import { getAllAdminProducts } from '../../../api/productApi';
import { apiError } from '../../../utils/apiError';

// Hàm chuẩn hóa tiếng Việt thành Slug
const toSlug = (str) => {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export default function AdminCategoryManagementPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ACTIVE_ONLY'); // 'ALL' | 'ACTIVE_ONLY' | 'INACTIVE'
  const [loading, setLoading] = useState(false);
  const [apiNotice, setApiNotice] = useState(null);
  const [showRuleBanner, setShowRuleBanner] = useState(true);

  // Danh mục mở rộng / thu gọn
  const [expandedCategoryIds, setExpandedCategoryIds] = useState([1, 2]);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isSubcategoryModal, setIsSubcategoryModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [parentCategoryId, setParentCategoryId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    displayOrder: 1,
    status: 'ACTIVE',
    productCount: 10,
    description: ''
  });

  const [categories, setCategories] = useState([]);

  const fetchCategoriesFromApi = async () => {
    try {
      setLoading(true);
      const [catRes, allProducts] = await Promise.all([
        getCategories(),
        getAllAdminProducts({ includeDeleted: false })
      ]);
      const rawData = catRes.data?.data;
      if (!Array.isArray(rawData)) throw new Error('Danh sách danh mục không hợp lệ.');
      {
        const mapped = rawData.map((c, idx) => {
          const parentSlug = toSlug(c.name) || `category-${idx + 1}`;
          const subs = Array.isArray(c.subCategories)
            ? c.subCategories.map((sub, sIdx) => {
                const realCount = allProducts.filter((p) => p.subCategoryId === sub.id).length;
                const subSlug = toSlug(sub.name) || `sub-${sIdx + 1}`;
                return {
                  id: sub.id || `sub-${idx}-${sIdx}`,
                  name: sub.name || `Danh Mục Con ${sIdx + 1}`,
                  slug: `${parentSlug}/${subSlug}`,
                  skuCount: realCount,
                  status: 'ACTIVE'
                };
              })
            : [];

          const totalCatProducts = subs.reduce((sum, s) => sum + s.skuCount, 0);
          const directCount = allProducts.filter((p) => p.categoryId === c.id || p.categoryName === c.name).length;

          return {
            id: c.id || c._id || (idx + 1),
            name: c.name || `Danh Mục ${idx + 1}`,
            slug: parentSlug,
            createdDate: c.createdAt ? new Date(c.createdAt).toLocaleDateString('vi-VN') : '',
            description: c.description || '',
            productCount: totalCatProducts > 0 ? totalCatProducts : directCount,
            status: c.status || 'ACTIVE',
            displayOrder: idx + 1,
            subcategories: subs
          };
        });
        setCategories(mapped);
        setExpandedCategoryIds(mapped.map((m) => m.id));
        setApiNotice({ type: 'success', text: `Đã kết nối API: Tải ${mapped.length} nhóm danh mục từ máy chủ!` });
      }
    } catch (err) {
      setApiNotice({ type: 'error', text: apiError(err) });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategoriesFromApi().catch(() => {});
  }, []);

  useEffect(() => {
    if (apiNotice && apiNotice.type !== 'error') {
      const timer = setTimeout(() => setApiNotice(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [apiNotice]);

  // Đóng / mở danh mục
  const toggleExpand = (id) => {
    setExpandedCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Mở modal tạo danh mục gốc
  const handleOpenCreateCategory = () => {
    setIsEditing(false);
    setIsSubcategoryModal(false);
    setEditingId(null);
    setParentCategoryId(null);
    setFormData({
      name: '',
      slug: '',
      displayOrder: categories.length + 1,
      status: 'ACTIVE',
      productCount: 0,
      description: ''
    });
    setShowModal(true);
  };

  // Mở modal thêm danh mục con
  const handleOpenAddSubcategory = (parentId = null) => {
    const parent = parentId || (categories.length > 0 ? categories[0].id : null);
    setIsEditing(false);
    setIsSubcategoryModal(true);
    setEditingId(null);
    setParentCategoryId(parent);
    setFormData({
      name: '',
      slug: '',
      displayOrder: 1,
      status: 'ACTIVE',
      productCount: 0,
      description: ''
    });
    setShowModal(true);
  };

  // Mở modal sửa danh mục
  const handleOpenEditCategory = (item, isSub = false, parentId = null) => {
    setIsEditing(true);
    setIsSubcategoryModal(isSub);
    setEditingId(item.id);
    setParentCategoryId(parentId);
    setFormData({
      name: item.name,
      slug: item.slug || '',
      displayOrder: item.displayOrder || 1,
      status: item.status || 'ACTIVE',
      productCount: isSub ? (item.skuCount ?? 0) : (item.productCount ?? 0),
      description: item.description || ''
    });
    setShowModal(true);
  };

  // Xử lý lưu form (gọi API)
  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('Vui lòng nhập tên danh mục');
      return;
    }

    setSubmitting(true);
    try {
      const payload = { name: formData.name.trim() };
      if (isSubcategoryModal) {
        if (!parentCategoryId) throw new Error('Vui lòng chọn danh mục cha.');
        if (isEditing) await updateSubCategory(parentCategoryId, editingId, payload);
        else await createSubCategory(parentCategoryId, payload);
      } else {
        payload.description = formData.description.trim();
        if (isEditing) await updateCategory(editingId, payload);
        else await createCategory(payload);
      }
      setShowModal(false);
      await fetchCategoriesFromApi();
    } catch (err) {
      setApiNotice({ type: 'error', text: apiError(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (id, isSub = false, parentId = null) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa danh mục này?')) return;
    try {
      if (isSub) await deleteSubCategory(parentId, id);
      else await deleteCategory(id);
      await fetchCategoriesFromApi();
    } catch (err) {
      setApiNotice({ type: 'error', text: apiError(err) });
    }
  };

  const filteredCategories = categories.filter((cat) => {
    if (statusFilter === 'ACTIVE_ONLY' && cat.status !== 'ACTIVE') return false;
    if (statusFilter === 'INACTIVE' && cat.status !== 'INACTIVE') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchParent = cat.name.toLowerCase().includes(q) || cat.slug.toLowerCase().includes(q);
      const matchSub = Array.isArray(cat.subcategories) && cat.subcategories.some(
        (s) => s.name.toLowerCase().includes(q) || s.slug.toLowerCase().includes(q)
      );
      if (!matchParent && !matchSub) return false;
    }
    return true;
  });

  // Phân trang (8 danh mục trên 1 trang)
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / pageSize));
  const paginatedCategories = filteredCategories.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  // Tính số liệu cho badges
  const totalRootGroups = categories.length;
  const totalActiveSkus = categories.reduce((sum, c) => {
    const subCount = Array.isArray(c.subcategories) && c.subcategories.length > 0
      ? c.subcategories.reduce((sSum, sub) => sSum + (Number(sub.skuCount) || 0), 0)
      : (Number(c.productCount) || 0);
    return sum + subCount;
  }, 0);


  return (
    <div className="admin-page-root admin-inventory-page admin-categories-page">
      <div className="min-w-0">

        {/* Nội dung trang Category Hierarchy */}
        <main className="admin-page-content space-y-6">
          {/* Toast thông báo API */}
          {apiNotice && (
            <div
              className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-medium animate-fadeIn ${
                apiNotice.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-blue-50 border-blue-200 text-blue-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {apiNotice.type === 'success' ? (
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />
                )}
                <span>{apiNotice.text}</span>
              </div>
              <button
                onClick={() => setApiNotice(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Breadcrumb & Tiêu Đề Theo Đúng Figma */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-[12px] font-medium text-slate-400 mb-1 flex items-center gap-2">
                <span>Quản Trị</span>
                <span>&gt;</span>
                <span>Danh Mục</span>
                <span>&gt;</span>
                <span className="text-slate-700 font-semibold">Phân Cấp Danh Mục</span>
              </div>
              <h1 className="text-2xl font-black text-slate-900 font-display tracking-tight">
                Cấu Trúc & Phân Cấp Danh Mục
              </h1>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Quản lý danh mục thể thao, các bộ môn chuyên sâu và phân loại hệ thống.
              </p>
            </div>

            {/* 2 Stat Badges Góc Phải (Theo Đúng Figma) */}
            <div className="flex items-center gap-3">
              <div className="bg-blue-50/80 border border-blue-100 rounded-xl px-4 py-2 flex items-center gap-3">
                <FolderTree className="w-5 h-5 text-blue-600" />
                <div>
                  <div className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                    NHÓM GỐC
                  </div>
                  <div className="text-xl font-black text-slate-900 leading-none mt-0.5">
                    {totalRootGroups}
                  </div>
                </div>
              </div>

              <div className="bg-blue-50/80 border border-blue-100 rounded-xl px-4 py-2 flex items-center gap-3">
                <Layers className="w-5 h-5 text-emerald-600" />
                <div>
                  <div className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                    SẢN PHẨM CHƯA XÓA
                  </div>
                  <div className="text-xl font-black text-slate-900 leading-none mt-0.5">
                    {totalActiveSkus}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Banner Thông Báo Ràng Buộc Bảo Toàn Dữ Liệu (Theo Đúng Figma) */}
          {showRuleBanner && (
            <div className="bg-blue-50/60 border border-blue-200/80 rounded-2xl p-4 flex items-start justify-between gap-4 text-xs">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900">
                      Quy Tắc Bảo Toàn Dữ Liệu: Giao Thức Bảo Vệ Khi Xóa
                    </span>
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-700 uppercase tracking-wider">
                      RÀNG BUỘC HỆ THỐNG
                    </span>
                  </div>
                  <p className="text-slate-600 mt-1 leading-relaxed">
                    Không thể xóa danh mục hoặc danh mục con còn sản phẩm liên kết, kể cả sản phẩm đã xóa mềm. Hãy khôi phục và chuyển sản phẩm sang danh mục khác trước khi xóa danh mục.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowRuleBanner(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Thanh Tìm Kiếm & Nút Thao Tác (Theo Đúng Figma) */}
          <div className="admin-category-toolbar">
            <div className="admin-category-filters">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm danh mục, danh mục con..."
                  className="w-full bg-white border border-slate-200 text-sm text-slate-700 pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 shadow-sm"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-slate-200 text-sm text-slate-700 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 shadow-sm font-medium"
              >
                <option value="ACTIVE_ONLY">Trạng thái: Chỉ Đang Hoạt Động</option>
                <option value="ALL">Trạng thái: Tất Cả</option>
                <option value="INACTIVE">Trạng thái: Tạm Ngưng</option>
              </select>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                onClick={() => handleOpenAddSubcategory()}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm shadow-sm transition-all"
              >
                <CornerDownRight className="w-4 h-4 text-slate-600" />
                <span>+ Thêm Danh Mục Con</span>
              </button>

              <button
                onClick={handleOpenCreateCategory}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 transition-all"
              >
                <Plus className="w-4.5 h-4.5" />
                <span>Tạo Danh Mục</span>
              </button>
            </div>
          </div>

          {/* BẢNG PHÂN CẤP DANH MỤC FULL WIDTH (Y HỆT FIGMA, CỘT PHẢI ĐÃ BỎ) */}
          <div className="admin-category-table-scroll">
            {/* Header cột của bảng */}
            <div className="admin-category-row admin-category-table-head bg-slate-100/70 border border-slate-200/80 rounded-xl text-xs font-bold text-slate-500 uppercase tracking-wider">
              <div className="col-span-1 text-center">THỨ TỰ</div>
              <div className="admin-category-name col-span-6 pl-2">CẤU TRÚC PHÂN CẤP & ĐƯỜNG DẪN SLUG</div>
              <div className="col-span-2 text-center">SỐ LƯỢNG SẢN PHẨM</div>
              <div className="col-span-2 text-center">TRẠNG THÁI</div>
              <div className="col-span-1 text-right pr-2">THAO TÁC</div>
            </div>

            {/* Danh sách từng Card Danh Mục Phân Cấp */}
            <div className="admin-category-list space-y-4">
              {paginatedCategories.map((category, catIdx) => {
                const isExpanded = expandedCategoryIds.includes(category.id);
                return (
                  <div
                    key={category.id}
                    className="bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden transition-all"
                  >
                    {/* Dòng Danh Mục Cha (Root Category) */}
                    <div className="admin-category-row admin-category-parent hover:bg-slate-50/50 transition-colors">
                      {/* Cột Thứ tự + Mũi tên mở rộng */}
                      <div className="col-span-1 flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => toggleExpand(category.id)}
                          className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-slate-600" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                        <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 font-black text-xs flex items-center justify-center font-mono">
                          {category.displayOrder || catIdx + 1}
                        </div>
                      </div>

                      {/* Cột Cấu trúc & Tên danh mục */}
                      <div className="col-span-6 pl-2">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-slate-900 text-sm">
                            {category.name}
                          </span>
                          <span className="px-2 py-0.5 rounded text-xs font-mono font-semibold bg-blue-50 text-blue-600 border border-blue-100">
                            /{category.slug}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                          <span>• {category.createdDate}</span>
                          <span className="truncate max-w-sm">{category.description}</span>
                        </div>
                      </div>

                      {/* Cột Số lượng sản phẩm */}
                      <div className="col-span-2 text-center">
                        <span className="font-black text-slate-900 text-sm font-display">
                          {category.productCount}
                        </span>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                          SẢN PHẨM
                        </span>
                      </div>

                      {/* Cột Trạng thái */}
                      <div className="col-span-2 flex justify-center">
                        {category.status === 'ACTIVE' ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            HOẠT ĐỘNG
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            TẠM NGƯNG
                          </span>
                        )}
                      </div>

                      {/* Cột Thao tác */}
                      <div className="col-span-1 flex items-center justify-end gap-1.5 pr-2">
                        <button
                          onClick={() => handleOpenEditCategory(category, false)}
                          title="Chỉnh sửa danh mục"
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenAddSubcategory(category.id)}
                          title="Thêm danh mục con"
                          className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(category.id, false)}
                          title="Xóa danh mục"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Danh Sách Danh Mục Con (Subcategories) Khi Mở Rộng */}
                    {isExpanded && category.subcategories && category.subcategories.length > 0 && (
                      <div className="bg-[#f8fafc]/80 border-t border-slate-100 divide-y divide-slate-100">
                        {category.subcategories.map((sub) => (
                          <div
                            key={sub.id}
                            className="admin-category-row admin-category-child hover:bg-white transition-colors"
                          >
                            <div className="col-span-1" />

                            {/* Cột Icon mũi tên rẽ nhánh + Tên danh mục con */}
                            <div className="admin-category-name col-span-6 flex items-center gap-3">
                              <CornerDownRight className="w-4 h-4 text-slate-400 shrink-0" />
                              <div>
                                <span className="font-bold text-slate-800 text-xs">
                                  {sub.name}
                                </span>
                                <span className="ml-2 font-mono text-xs text-slate-400">
                                  /{sub.slug}
                                </span>
                              </div>
                            </div>

                            {/* Cột SKU count */}
                            <div className="col-span-2 text-center text-xs font-bold text-slate-600">
                              {sub.skuCount} SKUs
                            </div>

                            {/* Cột Trạng thái con */}
                            <div className="col-span-2 flex justify-center">
                              <span className="px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-100">
                                {sub.status === 'ACTIVE' ? 'HOẠT ĐỘNG' : 'TẠM NGƯNG'}
                              </span>
                            </div>

                            {/* Cột Thao tác con */}
                            <div className="col-span-1 flex items-center justify-end gap-1 pr-2">
                              <button
                                onClick={() => handleOpenEditCategory(sub, true, category.id)}
                                title="Sửa danh mục con"
                                className="p-1 text-slate-400 hover:text-blue-600 rounded transition-colors"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(sub.id, true, category.id)}
                                title="Xóa danh mục con"
                                className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Hiển thị khi danh mục mở rộng nhưng chưa có danh mục con */}
                    {isExpanded && (!category.subcategories || category.subcategories.length === 0) && (
                      <div className="bg-[#f8fafc]/80 border-t border-slate-100 p-3.5 pl-10 text-xs text-slate-500 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CornerDownRight className="w-3.5 h-3.5 text-slate-400" />
                          <span>Chưa có danh mục con nào trong nhóm này.</span>
                        </div>
                        <button
                          onClick={() => handleOpenAddSubcategory(category.id)}
                          className="text-blue-600 hover:text-blue-700 font-bold hover:underline flex items-center gap-1 text-xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>+ Thêm Danh Mục Con</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Thanh Phân Trang (8 Danh Mục Trên 1 Trang) */}
            {filteredCategories.length > 0 && (
              <div className="px-6 py-4 bg-white border border-slate-200/80 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500">
                <div>
                  Hiển thị{' '}
                  <span className="font-bold text-slate-800">
                    {(currentPage - 1) * pageSize + 1}
                  </span>{' '}
                  đến{' '}
                  <span className="font-bold text-slate-800">
                    {Math.min(currentPage * pageSize, filteredCategories.length)}
                  </span>{' '}
                  trong số{' '}
                  <span className="font-bold text-slate-800">
                    {filteredCategories.length}
                  </span>{' '}
                  danh mục
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Trước
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
                      <button
                        key={pageNumber}
                        onClick={() => setCurrentPage(pageNumber)}
                        className={`w-8 h-8 rounded-xl font-bold text-sm transition-all ${
                          currentPage === pageNumber
                            ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                            : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Kế Tiếp
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>

        {/* FOOTER (THEO ĐÚNG FIGMA) */}
      </div>

      {/* 3. MODAL THAY THẾ CỘT BÊN PHẢI (CHỨA ĐẦY ĐỦ CÁC TRƯỜNG TẠO / SỬA THEO FIGMA) */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <FolderTree className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">
                    {isEditing
                      ? isSubcategoryModal
                        ? 'Chỉnh Sửa Danh Mục Con'
                        : 'Chỉnh Sửa Danh Mục Gốc'
                      : isSubcategoryModal
                      ? 'Thêm Danh Mục Con Mới'
                      : 'Tạo Danh Mục Mới'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Định nghĩa cấu trúc phân loại theo tiêu chuẩn ApexSport
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4 pt-4 text-sm">
              {/* Thuộc danh mục cha nếu là danh mục con */}
              {isSubcategoryModal && (
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Thuộc Danh Mục Cha *
                  </label>
                  <select
                    value={parentCategoryId || ''}
                    disabled={isEditing || submitting}
                    onChange={(e) => setParentCategoryId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white font-semibold"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Tiêu đề danh mục */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  {isSubcategoryModal ? 'Tên Danh Mục Con *' : 'Tiêu Đề Danh Mục *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isSubcategoryModal ? "Ví dụ: Tạ tay, Giày chạy bộ..." : "Ví dụ: Dụng cụ bóng đá, Dụng cụ tập gym..."}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              {/* Đặc tả kỹ thuật & Ghi chú */}
              {!isSubcategoryModal && <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Đặc Tả Kỹ Thuật & Ghi Chú
                </label>
                <textarea
                  rows="3"
                  placeholder="Mô tả tiêu chuẩn danh mục, ghi chú nghiệp vụ..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white resize-none"
                />
              </div>}

              {/* Hướng dẫn bảo toàn */}
              <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 text-xs text-slate-600 space-y-1">
                <div className="font-bold text-blue-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                  <span>Quy Tắc Quản Trị Danh Mục</span>
                </div>
                <p>• Tên và mô tả được lưu trên máy chủ. Đường dẫn hiển thị được tạo từ tên.</p>
                <p>• Không thể xóa danh mục còn sản phẩm liên kết.</p>
              </div>

              {/* Nút hành động */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 disabled:opacity-50"
                >
                  {submitting ? 'Đang lưu...' : 'Lưu Danh Mục'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

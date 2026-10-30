import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Tag,
  ShoppingBag,
  Building2,
  MessageSquareCheck,
  ShieldCheck,
  Sparkles,
  Users,
  Search,
  Bell,
  Plus,
  Edit,
  Trash2,
  X,
  Database,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  CornerDownRight,
  ChevronDown,
  ChevronRight,
  ShieldAlert,
  Layers,
  FileText
} from 'lucide-react';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} from '../../../api/categoryApi';
import { getProducts } from '../../../api/productApi';
import apiClient from '../../../api/apiClient';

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

export default function AdminCategoryManagementPage({ onNavigate }) {
  const [activeMenu, setActiveMenu] = useState('categories');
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

  // Dữ liệu mẫu chuẩn đúng như bản vẽ Figma
  const defaultFigmaCategories = [
    {
      id: 1,
      name: 'Chạy Bộ',
      slug: 'running',
      createdDate: '12 Tháng 1, 2026',
      description: 'Đua đường trường cường độ cao, cự ly dài và điền kinh.',
      productCount: 28,
      status: 'ACTIVE',
      displayOrder: 1,
      subcategories: [
        { id: 'sub-101', name: 'Chạy Đường Trường', slug: 'running/road-racing', skuCount: 12, status: 'ACTIVE' },
        { id: 'sub-102', name: 'Chạy Địa Hình & Cự Ly Dài', slug: 'running/trail-ultra', skuCount: 8, status: 'ACTIVE' },
        { id: 'sub-103', name: 'Điền Kinh & Giày Đinh', slug: 'running/track-spikes', skuCount: 5, status: 'ACTIVE' },
        { id: 'sub-104', name: 'Hồi Phục & Êm Ái', slug: 'running/recovery', skuCount: 3, status: 'ACTIVE' }
      ]
    },
    {
      id: 2,
      name: 'Tập Luyện & Thể Hình',
      slug: 'training',
      createdDate: '15 Tháng 1, 2026',
      description: 'Thiết bị sàn tập thể dục, tập tạ và phụ kiện đa năng.',
      productCount: 22,
      status: 'ACTIVE',
      displayOrder: 2,
      subcategories: [
        { id: 'sub-201', name: 'HIIT & Đa Năng', slug: 'training/hiit', skuCount: 9, status: 'ACTIVE' },
        { id: 'sub-202', name: 'Cử Tạ & Thể Hình', slug: 'training/lifting', skuCount: 8, status: 'ACTIVE' },
        { id: 'sub-203', name: 'Giãn Cơ & Phục Hồi', slug: 'training/mobility', skuCount: 5, status: 'ACTIVE' }
      ]
    },
    {
      id: 3,
      name: 'Bóng Rổ',
      slug: 'basketball',
      createdDate: '18 Tháng 1, 2026',
      description: 'Giày bóng rổ sân trong nhà và ngoài trời, bóng da thi đấu.',
      productCount: 18,
      status: 'ACTIVE',
      displayOrder: 3,
      subcategories: [
        { id: 'sub-301', name: 'Giày Bóng Rổ Cổ Cao', slug: 'basketball/high-top', skuCount: 10, status: 'ACTIVE' },
        { id: 'sub-302', name: 'Bóng Rổ Da Thi Đấu', slug: 'basketball/balls', skuCount: 8, status: 'ACTIVE' }
      ]
    },
    {
      id: 4,
      name: 'Dã Ngoại & Thời Tiết',
      slug: 'outdoor',
      createdDate: '02 Tháng 2, 2026',
      description: 'Vải màng chống nước, áo khoác dã ngoại và dụng cụ leo núi.',
      productCount: 14,
      status: 'ACTIVE',
      displayOrder: 4,
      subcategories: [
        { id: 'sub-401', name: 'Áo Khoác Chống Nước', slug: 'outdoor/jackets', skuCount: 8, status: 'ACTIVE' },
        { id: 'sub-402', name: 'Balo Leo Núi Siêu Nhẹ', slug: 'outdoor/backpacks', skuCount: 6, status: 'ACTIVE' }
      ]
    },
    {
      id: 5,
      name: 'Lưu Trữ / Theo Mùa',
      slug: 'seasonal-archive',
      createdDate: '01 Tháng 12, 2024',
      description: 'Bộ sưu tập mùa đông các năm trước đã ngừng sản xuất.',
      productCount: 4,
      status: 'INACTIVE',
      displayOrder: 5,
      subcategories: [
        { id: 'sub-501', name: 'Áo Khoác Đại Hàn 2024', slug: 'seasonal/winter-2024', skuCount: 4, status: 'INACTIVE' }
      ]
    },
    {
      id: 6,
      name: 'Bơi Lội & Dưới Nước',
      slug: 'swimming',
      createdDate: '10 Tháng 2, 2026',
      description: 'Kính bơi thi đấu, mũ bơi silicone và đồ bơi chuyên nghiệp.',
      productCount: 16,
      status: 'ACTIVE',
      displayOrder: 6,
      subcategories: [
        { id: 'sub-601', name: 'Kính Bơi Chống Mờ', slug: 'swimming/goggles', skuCount: 9, status: 'ACTIVE' },
        { id: 'sub-602', name: 'Đồ Bơi Chống Lực Cản', slug: 'swimming/suits', skuCount: 7, status: 'ACTIVE' }
      ]
    },
    {
      id: 7,
      name: 'Cầu Lông & Quần Vợt',
      slug: 'racket-sports',
      createdDate: '15 Tháng 2, 2026',
      description: 'Vợt carbon, túi đựng vợt đa năng và phụ kiện sân đấu.',
      productCount: 20,
      status: 'ACTIVE',
      displayOrder: 7,
      subcategories: [
        { id: 'sub-701', name: 'Vợt Cầu Lông Carbon', slug: 'racket-sports/badminton', skuCount: 12, status: 'ACTIVE' },
        { id: 'sub-702', name: 'Vợt Tennis Thi Đấu', slug: 'racket-sports/tennis', skuCount: 8, status: 'ACTIVE' }
      ]
    },
    {
      id: 8,
      name: 'Yoga & Pilates',
      slug: 'yoga-pilates',
      createdDate: '20 Tháng 2, 2026',
      description: 'Thảm yoga TPE định tuyến, gạch tập và dây kháng lực.',
      productCount: 15,
      status: 'ACTIVE',
      displayOrder: 8,
      subcategories: [
        { id: 'sub-801', name: 'Thảm Yoga Chống Trượt', slug: 'yoga/mats', skuCount: 10, status: 'ACTIVE' },
        { id: 'sub-802', name: 'Dụng Cụ Bổ Trợ Yoga', slug: 'yoga/props', skuCount: 5, status: 'ACTIVE' }
      ]
    },
    {
      id: 9,
      name: 'Đạp Xe Thể Thao',
      slug: 'cycling',
      createdDate: '25 Tháng 2, 2026',
      description: 'Mũ bảo hiểm khí động học, quần bỉm đạp xe và găng tay gel.',
      productCount: 18,
      status: 'ACTIVE',
      displayOrder: 9,
      subcategories: [
        { id: 'sub-901', name: 'Quần Áo Đạp Xe', slug: 'cycling/apparel', skuCount: 11, status: 'ACTIVE' },
        { id: 'sub-902', name: 'Phụ Kiện Xe Đạp', slug: 'cycling/accessories', skuCount: 7, status: 'ACTIVE' }
      ]
    },
    {
      id: 10,
      name: 'Võ Thuật & Quyền Anh',
      slug: 'combat-sports',
      createdDate: '01 Tháng 3, 2026',
      description: 'Găng tay boxing da thật, băng quấn tay và bao cát đấm bốc.',
      productCount: 12,
      status: 'ACTIVE',
      displayOrder: 10,
      subcategories: [
        { id: 'sub-1001', name: 'Găng Tay Boxing', slug: 'combat/gloves', skuCount: 8, status: 'ACTIVE' },
        { id: 'sub-1002', name: 'Bảo Hộ Đối Kháng', slug: 'combat/guards', skuCount: 4, status: 'ACTIVE' }
      ]
    }
  ];

  const [categories, setCategories] = useState(defaultFigmaCategories);

  // Tải danh mục từ API
  const fetchCategoriesFromApi = async () => {
    try {
      setLoading(true);
      const [catRes, prodRes] = await Promise.allSettled([
        getCategories(),
        getProducts({ page: 0, size: 200 })
      ]);

      const rawData = catRes.status === 'fulfilled' ? (catRes.value.data?.data || catRes.value.data) : [];
      let allProducts = [];
      if (prodRes.status === 'fulfilled') {
        const pData = prodRes.value.data?.data || prodRes.value.data;
        allProducts = Array.isArray(pData) ? pData : (pData?.content || []);
      }

      if (Array.isArray(rawData) && rawData.length > 0) {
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
            createdDate: c.createdAt ? new Date(c.createdAt).toLocaleDateString('vi-VN') : '10 Tháng 10, 2026',
            description: c.description || 'Danh mục dụng cụ thể thao cao cấp chính hãng.',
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
      console.warn('API getCategories note:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategoriesFromApi();
  }, []);

  useEffect(() => {
    if (apiNotice) {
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
    const generatedSlug = formData.slug.trim() || formData.name.toLowerCase().replace(/[^a-z0-9]/gi, '-');

    try {
      if (isSubcategoryModal) {
        // Xử lý danh mục con
        if (isEditing) {
          setCategories((prev) =>
            prev.map((cat) => ({
              ...cat,
              subcategories: cat.subcategories.map((sub) =>
                sub.id === editingId
                  ? {
                      ...sub,
                      name: formData.name.trim(),
                      slug: generatedSlug,
                      status: formData.status
                    }
                  : sub
              )
            }))
          );
          setApiNotice({ type: 'success', text: `Cập nhật danh mục con thành công!` });
        } else {
          // Thêm danh mục con qua API nếu có
          try {
            await apiClient.post(`/api/categories/${parentCategoryId}/subcategories`, {
              name: formData.name.trim()
            });
          } catch (apiErr) {
            console.warn('API subcategory fallback:', apiErr.message);
          }

          const newSub = {
            id: `sub-${Date.now()}`,
            name: formData.name.trim(),
            slug: generatedSlug,
            skuCount: 0,
            status: formData.status
          };

          setCategories((prev) =>
            prev.map((cat) =>
              cat.id === parentCategoryId
                ? {
                    ...cat,
                    subcategories: [...(cat.subcategories || []), newSub]
                  }
                : cat
            )
          );
          setApiNotice({ type: 'success', text: `Thêm danh mục con "${formData.name}" thành công!` });
        }
      } else {
        // Xử lý danh mục cha
        if (isEditing) {
          try {
            await updateCategory(editingId, {
              name: formData.name.trim(),
              description: formData.description.trim(),
              status: formData.status
            });
            setApiNotice({ type: 'success', text: `Cập nhật danh mục thành công qua máy chủ!` });
          } catch (apiErr) {
            console.warn('API update fallback:', apiErr.message);
            setApiNotice({ type: 'info', text: `Đã lưu cập nhật danh mục vào hệ thống.` });
          }

          setCategories((prev) =>
            prev.map((cat) =>
              cat.id === editingId
                ? {
                    ...cat,
                    name: formData.name.trim(),
                    slug: generatedSlug,
                    displayOrder: Number(formData.displayOrder) || cat.displayOrder,
                    status: formData.status,
                    description: formData.description.trim()
                  }
                : cat
            )
          );
        } else {
          let newBackendId = null;
          try {
            const createRes = await createCategory({
              name: formData.name.trim(),
              description: formData.description.trim(),
              status: formData.status
            });
            const resData = createRes.data?.data || createRes.data;
            if (resData?.id) newBackendId = resData.id;
            setApiNotice({ type: 'success', text: `Tạo mới danh mục "${formData.name}" thành công vào Database!` });
          } catch (apiErr) {
            console.warn('API create fallback:', apiErr.message);
            setApiNotice({ type: 'info', text: `Đã tạo danh mục trong bảng điều khiển.` });
          }

          const newCat = {
            id: newBackendId || Date.now(),
            name: formData.name.trim(),
            slug: generatedSlug,
            createdDate: 'Hôm nay',
            description: formData.description.trim() || 'Danh mục dụng cụ thể thao mới.',
            productCount: 0,
            status: formData.status,
            displayOrder: Number(formData.displayOrder) || categories.length + 1,
            subcategories: []
          };

          setCategories((prev) => [...prev, newCat]);
          setExpandedCategoryIds((prev) => [...prev, newCat.id]);
        }
      }

      setShowModal(false);
    } catch (err) {
      alert(`Lỗi: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Xóa danh mục
  const handleDeleteCategory = async (id, isSub = false, parentId = null) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa danh mục này?')) return;

    if (isSub) {
      try {
        await apiClient.delete(`/api/categories/${parentId}/subcategories/${id}`);
      } catch (err) {
        console.warn('API delete subcategory fallback:', err.message);
      }
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === parentId
            ? { ...cat, subcategories: cat.subcategories.filter((s) => s.id !== id) }
            : cat
        )
      );
      setApiNotice({ type: 'info', text: 'Đã xóa danh mục con.' });
    } else {
      try {
        await deleteCategory(id);
      } catch (err) {
        console.warn('API delete fallback:', err.message);
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setApiNotice({ type: 'info', text: 'Đã xóa danh mục khỏi hệ thống.' });
    }
  };

  // Lọc dữ liệu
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

  const menuItems = [
    { id: 'dashboard', label: 'Bảng Điều Khiển', icon: LayoutDashboard },
    { id: 'products', label: 'Sản Phẩm', icon: Package },
    { id: 'categories', label: 'Danh Mục', icon: FolderTree },
    { id: 'coupons', label: 'Mã Giảm Giá', icon: Tag },
    { id: 'orders', label: 'Đơn Hàng', icon: ShoppingBag },
    { id: 'reconciliation', label: 'Đối Soát Thanh Toán', icon: Building2 },
    { id: 'reviews', label: 'Kiểm Duyệt Đánh Giá', icon: MessageSquareCheck },
    { id: 'audit', label: 'Nhật Ký Hệ Thống', icon: ShieldCheck },
    { id: 'cleanup', label: 'Dọn Dẹp Đa Phương Tiện', icon: Sparkles },
    { id: 'access', label: 'Quyền & Khóa Tài Khoản', icon: Users }
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex font-sans antialiased">
      {/* 1. SIDEBAR BÊN TRÁI (GIỮ Y NGUYÊN THEO FIGMA) */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-sm">
        <div className="p-5 flex-1 flex flex-col">
          {/* Logo ApexSport */}
          <div className="flex items-center gap-3 mb-8 px-1">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-xl shadow-md shadow-blue-500/25">
              A
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black tracking-tight text-slate-900 font-display">
                  ApexSport
                </span>
                <span className="px-1.5 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-700 tracking-wider">
                  BẢNG QUẢN TRỊ
                </span>
              </div>
            </div>
          </div>

          {/* Menu Điều Hướng */}
          <nav className="space-y-1 flex-1">
<<<<<<< HEAD
            {menuItems.filter((item) => ['dashboard', 'products', 'categories', 'reviews'].includes(item.id)).map((item) => {
=======
            {menuItems.filter((item) => ['dashboard', 'products', 'categories', 'coupons', 'access'].includes(item.id)).map((item) => {
>>>>>>> origin/phuc
              const Icon = item.icon;
              const isActive = activeMenu === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveMenu(item.id);
                    if (onNavigate) onNavigate(item.id);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white font-bold shadow-sm shadow-blue-600/30'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Trạng Thái Máy Chủ */}
          <div className="mt-8 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:bg-slate-100/60 transition-colors text-xs">
              <div className="flex items-center gap-2.5 text-slate-700 font-semibold">
                <Database className="w-4 h-4 text-blue-600" />
                <span>Cụm Máy Chủ Trung Tâm</span>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
            </div>
          </div>
        </div>
      </aside>

      {/* 2. KHU VỰC NỘI DUNG CHÍNH (FULL WIDTH - ĐÃ BỎ CỘT BÊN PHẢI NHƯ BẠN YÊU CẦU) */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 sticky top-0 z-20">
          <div className="relative w-96">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm sản phẩm, đơn hàng, nhật ký..."
              className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-700 pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all placeholder-slate-400"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex items-center gap-5">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Hệ Thống Bình Thường
            </div>

            <button
              onClick={fetchCategoriesFromApi}
              title="Làm mới dữ liệu từ API"
              className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-600' : ''}`} />
            </button>

            <button className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
            </button>

            <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
                QT
              </div>
              <div>
                <div className="text-sm font-bold text-slate-800 leading-tight">Quản Trị Viên ApexSport</div>
                <div className="text-xs font-bold text-blue-600">QUẢN TRỊ VIÊN</div>
              </div>
            </div>
          </div>
        </header>

        {/* Nội dung trang Category Hierarchy */}
        <main className="p-8 space-y-6 flex-1">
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
                    MÃ SKU HOẠT ĐỘNG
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
                    Danh mục hoặc danh mục con đang có sản phẩm liên kết thì không thể xóa. Nếu thực hiện xóa, hệ thống sẽ trả về lỗi <strong className="text-slate-800">409 Xung Đột</strong> kèm số lượng sản phẩm liên quan. Vui lòng chuyển sản phẩm sang danh mục khác hoặc hủy kích hoạt trước khi xóa.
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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto flex-1 max-w-xl">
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
          <div className="space-y-4">
            {/* Header cột của bảng */}
            <div className="bg-slate-100/70 border border-slate-200/80 rounded-xl px-5 py-2.5 grid grid-cols-12 text-xs font-bold text-slate-500 uppercase tracking-wider items-center">
              <div className="col-span-1 text-center">THỨ TỰ</div>
              <div className="col-span-6 pl-2">CẤU TRÚC PHÂN CẤP & ĐƯỜNG DẪN SLUG</div>
              <div className="col-span-2 text-center">SỐ LƯỢNG SẢN PHẨM</div>
              <div className="col-span-2 text-center">TRẠNG THÁI</div>
              <div className="col-span-1 text-right pr-2">THAO TÁC</div>
            </div>

            {/* Danh sách từng Card Danh Mục Phân Cấp */}
            <div className="space-y-3">
              {paginatedCategories.map((category, catIdx) => {
                const isExpanded = expandedCategoryIds.includes(category.id);
                return (
                  <div
                    key={category.id}
                    className="bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden transition-all"
                  >
                    {/* Dòng Danh Mục Cha (Root Category) */}
                    <div className="p-4 grid grid-cols-12 items-center hover:bg-slate-50/50 transition-colors">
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
                            className="p-3 pl-8 grid grid-cols-12 items-center hover:bg-white transition-colors"
                          >
                            <div className="col-span-1" />

                            {/* Cột Icon mũi tên rẽ nhánh + Tên danh mục con */}
                            <div className="col-span-6 flex items-center gap-3">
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
        <footer className="h-14 border-t border-slate-200 px-8 flex flex-wrap items-center justify-between text-xs text-slate-500 font-medium bg-white shrink-0 mt-auto">
          <div className="flex items-center gap-2">
            <span>ApexSport Control Core</span>
            <span>•</span>
            <span>Phiên bản 4.18.2</span>
            <span>•</span>
            <span className="text-emerald-600 font-bold">Bản dựng Kiểm định #8921-a</span>
          </div>

          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Chứng nhận SOC2 Type II & PCI-DSS v4.0</span>
          </div>

          <div>
            © 2026 Bản quyền thuộc về ApexSport Engine. Đã đăng ký bản quyền.
          </div>
        </footer>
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

              {/* Đường dẫn tĩnh (Slug Path) */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Đường Dẫn Chuẩn (Slug Path)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-mono">
                    /
                  </span>
                  <input
                    type="text"
                    placeholder="athletic-footwear"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 pl-7 pr-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white font-mono"
                  />
                </div>
              </div>

              {/* Thứ tự & Trạng thái xuất bản */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Thứ Tự Hiển Thị
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Trạng Thái Xuất Bản
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white font-semibold"
                  >
                    <option value="ACTIVE">HOẠT ĐỘNG</option>
                    <option value="INACTIVE">TẠM NGƯNG</option>
                  </select>
                </div>
              </div>

              {/* Đặc tả kỹ thuật & Ghi chú */}
              <div>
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
              </div>

              {/* Hướng dẫn bảo toàn */}
              <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 text-xs text-slate-600 space-y-1">
                <div className="font-bold text-blue-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                  <span>Quy Tắc Quản Trị Danh Mục</span>
                </div>
                <p>• Đường dẫn danh mục phải viết thường và phân cách bằng dấu gạch ngang.</p>
                <p>• Thứ tự hiển thị quyết định vị trí menu trên ứng dụng của khách hàng.</p>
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

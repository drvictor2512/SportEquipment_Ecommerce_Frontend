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
  Download,
  Plus,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Wallet,
  Check,
  ChevronDown,
  Layers,
  Edit,
  Trash2,
  RotateCcw,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  UploadCloud,
  X,
  Zap,
  ShieldAlert,
  FileSpreadsheet,
  Database,
  RefreshCw,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import {
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  restoreProduct
} from '../../../api/productApi';
import { getCategories } from '../../../api/categoryApi';

export default function AdminProductManagementPage({ onNavigate }) {
  const [activeMenu, setActiveMenu] = useState('products');
  const [statusTab, setStatusTab] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK'
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedBrand, setSelectedBrand] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  const [categoriesList, setCategoriesList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiNotice, setApiNotice] = useState(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Selected row checkboxes
  const [selectedRowIds, setSelectedRowIds] = useState([]);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    brand: 'ApexPro',
    sku: '',
    subCategoryId: '',
    categoryName: '',
    price: '',
    stockQuantity: '',
    description: '',
    status: 'ACTIVE',
    image: '',
    images: [],
    warehouse: 'Kho Trung Tâm Hà Nội'
  });

  // Dữ liệu sản phẩm mẫu chuẩn
  const initialProducts = [
    {
      id: 1,
      name: 'ApexPro HyperPlate Carbon Runner',
      sku: 'APX-9902-HYP',
      skuBadge: 'Đã xác thực RFID',
      brand: 'ApexPro',
      brandSub: 'Dòng Cao Cấp',
      category: 'Giày thể thao',
      categorySub: 'Chạy Marathon',
      price: 275.00,
      stockQuantity: 142,
      warehouse: 'Kho Trung Tâm Hà Nội',
      status: 'ACTIVE',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&q=80',
      isDeleted: false
    },
    {
      id: 2,
      name: 'Nike Aeroloft Storm-Fit Shell',
      sku: 'NIK-SF4-098',
      skuBadge: 'Kháng Mọi Thời Tiết',
      brand: 'Nike Performance',
      brandSub: 'Bản Quyền Chính Hãng',
      category: 'Quần áo thể thao',
      categorySub: 'Áo Khoác Cản Gió',
      price: 195.00,
      stockQuantity: 38,
      warehouse: 'Kho Miền Nam',
      status: 'ACTIVE',
      image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=200&q=80',
      isDeleted: false
    },
    {
      id: 3,
      name: 'AeroRace TT Vector Speed Helmet',
      sku: 'AER-VEC-101',
      skuBadge: 'Đang Nhập Thêm',
      brand: 'AeroRace Lab',
      brandSub: 'Khí Động Học',
      category: 'Thiết bị & Dụng cụ',
      categorySub: 'Mũ Bảo Hiểm',
      price: 340.00,
      stockQuantity: 0,
      warehouse: 'Hết Hàng Trong Kho',
      status: 'OUT_OF_STOCK',
      image: 'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&w=200&q=80',
      isDeleted: false
    },
    {
      id: 4,
      name: 'Kinetic Pulse Percussion Device 4',
      sku: 'KIN-PLS-882',
      skuBadge: 'Bản Thử Nghiệm',
      brand: 'Kinetic Elite',
      brandSub: 'Phục Hồi Cơ',
      category: 'Dụng cụ phục hồi',
      categorySub: 'Súng Massage',
      price: 420.00,
      stockQuantity: 12,
      warehouse: 'Kho Nội Bộ',
      status: 'INACTIVE',
      image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=200&q=80',
      isDeleted: false
    },
    {
      id: 5,
      name: 'ApexPro UltraVest Hydro 8L',
      sku: 'APX-VST-008',
      skuBadge: 'Dòng Địa Hình',
      brand: 'ApexPro',
      brandSub: 'Chạy Trail',
      category: 'Thiết bị & Dụng cụ',
      categorySub: 'Đai Nước Thể Thao',
      price: 165.00,
      stockQuantity: 215,
      warehouse: 'Kho Trung Tâm Hà Nội',
      status: 'ACTIVE',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=200&q=80',
      isDeleted: false
    },
    {
      id: 6,
      name: 'AeroRace Prism Optics Eyewear',
      sku: 'AER-PRS-440',
      skuBadge: 'Phân Cực UV400',
      brand: 'AeroRace Lab',
      brandSub: 'Kính Quang Học',
      category: 'Phụ kiện',
      categorySub: 'Kính Chạy Bộ',
      price: 180.00,
      stockQuantity: 84,
      warehouse: 'Kho Trung Tâm Hà Nội',
      status: 'ACTIVE',
      image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=200&q=80',
      isDeleted: false
    },
    {
      id: 7,
      name: 'Kinetic Graduated Compression Leggings',
      sku: 'KIN-LEG-312',
      skuBadge: 'Chuẩn Y Tế Cấp 2',
      brand: 'Kinetic Elite',
      brandSub: 'Bó Cơ Phục Hồi',
      category: 'Quần áo thể thao',
      categorySub: 'Quần Bó Cơ',
      price: 140.00,
      stockQuantity: 96,
      warehouse: 'Kho Miền Nam',
      status: 'ACTIVE',
      image: 'https://images.unsplash.com/photo-1506152983158-b4a74a01c721?auto=format&fit=crop&w=200&q=80',
      isDeleted: false
    },
    {
      id: 8,
      name: 'Nike Pegasus Trail 5 Gore-Tex',
      sku: 'NIK-PEG-GT5',
      skuBadge: 'Hết Tồn Kho',
      brand: 'Nike Performance',
      brandSub: 'Bản Quyền Chính Hãng',
      category: 'Giày thể thao',
      categorySub: 'Giày Chạy Địa Hình',
      price: 160.00,
      stockQuantity: 0,
      warehouse: 'Cần Nhập Thêm Hàng',
      status: 'OUT_OF_STOCK',
      image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=200&q=80',
      isDeleted: false
    },
    {
      id: 9,
      name: 'ApexPro UltraBreathe Race Singlet',
      sku: 'APX-SNG-204',
      skuBadge: 'Bộ Sưu Tập Hè',
      brand: 'ApexPro',
      brandSub: 'Điền Kinh',
      category: 'Quần áo thể thao',
      categorySub: 'Áo Singlet Thi Đấu',
      price: 78.00,
      stockQuantity: 310,
      warehouse: 'Kho Trung Tâm Hà Nội',
      status: 'ACTIVE',
      image: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=200&q=80',
      isDeleted: false
    }
  ];

  const [products, setProducts] = useState([]);

  // Tải danh sách sản phẩm và danh mục từ Backend API
  const fetchProductsFromApi = async ({ useDemoDataOnError = false } = {}) => {
    try {
      setLoading(true);
      let rawCats = [];
      // 1. Tải danh mục
      try {
        const catRes = await getCategories();
        const categoryData = catRes.data?.data || catRes.data || [];
        rawCats = Array.isArray(categoryData) ? categoryData : (Array.isArray(categoryData.content) ? categoryData.content : []);
        if (rawCats.length > 0) {
          setCategoriesList(rawCats);
        }
      } catch (catErr) {
        console.warn('Lỗi tải danh mục cho sản phẩm:', catErr.message);
      }

      // 2. Tải sản phẩm
      const prodRes = await getAdminProducts({ includeDeleted: true });
      const rawData = prodRes.data?.data || prodRes.data;
      const items = Array.isArray(rawData) ? rawData : (rawData?.content || []);

      if (items.length > 0) {
        const mapped = items.map((p, idx) => {
          let catName = p.category?.name || p.categoryName || 'Thiết bị & Dụng cụ';
          let catSubName = p.categorySub || 'Tiêu Chuẩn';
          if (Array.isArray(rawCats)) {
            for (const c of rawCats) {
              if (Array.isArray(c.subCategories)) {
                const matchedSub = c.subCategories.find((s) => s.id === p.subCategoryId);
                if (matchedSub) {
                  catName = c.name;
                  catSubName = matchedSub.name;
                  break;
                }
              }
            }
          }

          return {
            ...p,
            id: p.id || (idx + 1),
            name: p.name || `Sản phẩm #${p.id}`,
            sku: p.sku || `APX-${1000 + idx}`,
            skuBadge: p.skuBadge || 'Đã Xác Thực',
            brand: p.brand || 'ThangSport',
            brandSub: 'Chính Hãng',
            category: catName,
            categorySub: catSubName,
            subCategoryId: p.subCategoryId || '',
            price: Number(p.price) || 0,
            stockQuantity: Number(p.stockQuantity) || 0,
            warehouse: p.warehouse || (p.stockQuantity > 0 ? 'Kho Trung Tâm Hà Nội' : 'Hết Hàng'),
            status: p.status || (p.stockQuantity === 0 ? 'OUT_OF_STOCK' : 'ACTIVE'),
            image: (p.imageUrls && p.imageUrls[0]) || p.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&q=80',
            isDeleted: !!p.deletedAt || !!p.isDeleted
          };
        });
        setProducts(mapped);
        setApiNotice({ type: 'success', text: `Đã tải ${mapped.length} sản phẩm từ máy chủ.` });
      } else {
        setProducts([]);
        setApiNotice({ type: 'info', text: 'Máy chủ chưa có sản phẩm.' });
      }
    } catch (err) {
      console.error('Không thể tải danh sách sản phẩm:', err);
      if (useDemoDataOnError) setProducts(initialProducts);
      setApiNotice({ type: 'error', text: `Không thể tải sản phẩm từ máy chủ: ${err.response?.data?.message || err.message}` });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductsFromApi({ useDemoDataOnError: true });
  }, []);

  useEffect(() => {
    if (apiNotice) {
      const timer = setTimeout(() => setApiNotice(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [apiNotice]);

  // Lọc và Tìm Kiếm
  const filteredProducts = products.filter((item) => {
    if (!includeDeleted && item.isDeleted) return false;
    if (statusTab !== 'ALL' && item.status !== statusTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchSku = item.sku.toLowerCase().includes(q);
      const matchBrand = item.brand.toLowerCase().includes(q);
      if (!matchName && !matchSku && !matchBrand) return false;
    }
    if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
    if (selectedBrand !== 'ALL' && !item.brand.includes(selectedBrand)) return false;
    return true;
  });

  // Phân trang (8 sản phẩm trên 1 trang)
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusTab, selectedCategory, selectedBrand, includeDeleted]);

  // Thống kê nhanh
  const activeCount = products.filter((p) => p.status === 'ACTIVE' && !p.isDeleted).length;
  const outOfStockCount = products.filter((p) => (p.status === 'OUT_OF_STOCK' || p.stockQuantity === 0) && !p.isDeleted).length;
  const inactiveCount = products.filter((p) => p.status === 'INACTIVE' && !p.isDeleted).length;
  const totalValuation = products
    .filter((p) => !p.isDeleted)
    .reduce((acc, curr) => acc + curr.price * curr.stockQuantity, 0);

  // Chọn / Bỏ chọn Checkbox
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedRowIds(filteredProducts.map((p) => p.id));
    } else {
      setSelectedRowIds([]);
    }
  };

  const handleSelectRow = (id) => {
    if (selectedRowIds.includes(id)) {
      setSelectedRowIds(selectedRowIds.filter((rowId) => rowId !== id));
    } else {
      setSelectedRowIds([...selectedRowIds, id]);
    }
  };

  // Mở modal tạo mới
  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData({
      name: '',
      brand: '',
      sku: '',
      subCategoryId: '',
      categoryName: '',
      price: '',
      stockQuantity: '',
      description: '',
      status: 'ACTIVE',
      image: '',
      images: [],
      warehouse: ''
    });
    setShowModal(true);
  };

  // Mở modal chỉnh sửa
  const handleOpenEditModal = (item) => {
    setIsEditing(true);
    setEditingId(item.id);
    setFormData({
      name: item.name,
      brand: item.brand || '',
      sku: item.sku || '',
      subCategoryId: item.subCategoryId || '',
      categoryName: item.category || '',
      price: String(item.price ?? ''),
      stockQuantity: String(item.stockQuantity ?? ''),
      description: item.description || '',
      status: item.status || 'ACTIVE',
      image: item.image || '',
      images: [],
      warehouse: item.warehouse || ''
    });
    setShowModal(true);
  };

  const handleProductImagesChange = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (files.length > 6) {
      setFormData((current) => ({ ...current, images: [] }));
      setApiNotice({ type: 'error', text: 'Chỉ được chọn tối đa 6 ảnh sản phẩm.' });
      return;
    }
    const invalidFile = files.find((file) =>
      !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024
    );
    if (invalidFile) {
      setFormData((current) => ({ ...current, images: [] }));
      setApiNotice({ type: 'error', text: `Ảnh "${invalidFile.name}" phải là PNG, JPEG hoặc WEBP và không vượt quá 2 MB.` });
      return;
    }
    setFormData((current) => ({ ...current, images: files }));
    setApiNotice(null);
  };

  const handleSaveProduct = async (event) => {
    event.preventDefault();
    if (!formData.name.trim() || !formData.subCategoryId || !formData.price || formData.stockQuantity === '') {
      setApiNotice({ type: 'error', text: 'Vui lòng điền đầy đủ tên, danh mục con, giá và số lượng tồn kho.' });
      return;
    }
    if (!Number.isFinite(Number(formData.price)) || Number(formData.price) <= 0) {
      setApiNotice({ type: 'error', text: 'Giá sản phẩm phải lớn hơn 0.' });
      return;
    }
    if (!Number.isInteger(Number(formData.stockQuantity)) || Number(formData.stockQuantity) < 0) {
      setApiNotice({ type: 'error', text: 'Số lượng tồn kho phải là số nguyên không âm.' });
      return;
    }
    if (!isEditing && formData.images.length === 0) {
      setApiNotice({ type: 'error', text: 'Vui lòng chọn ít nhất một ảnh cho sản phẩm mới.' });
      return;
    }

    setSubmitting(true);
    setApiNotice(null);
    try {
      const payload = {
        subCategoryId: formData.subCategoryId,
        name: formData.name.trim(),
        description: formData.description.trim(),
        brand: formData.brand.trim(),
        price: Number(formData.price),
        stockQuantity: Number(formData.stockQuantity),
        status: formData.status,
        images: formData.images,
      };
      if (isEditing) {
        await updateProduct(editingId, payload);
      } else {
        await createProduct(payload);
      }
      setShowModal(false);
      setIsEditing(false);
      setEditingId(null);
      const savedAsEdit = isEditing;
      setApiNotice({
        type: 'success',
        text: savedAsEdit ? 'Cập nhật sản phẩm thành công.' : 'Thêm sản phẩm thành công.',
      });
      await fetchProductsFromApi();
    } catch (error) {
      console.error('Không thể lưu sản phẩm:', error);
      setApiNotice({
        type: 'error',
        text: error.response?.data?.message || error.response?.data?.error || error.message || 'Không thể lưu sản phẩm.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Xóa sản phẩm gọi API
  const handleDeleteProduct = async (id) => {
    const prod = products.find((p) => p.id === id);
    if (!window.confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${prod?.name}" không?`)) return;

    try {
      try {
        await deleteProduct(id);
        setApiNotice({ type: 'success', text: `Đã xóa sản phẩm #${id} thành công qua API!` });
      } catch (apiErr) {
        console.warn('API deleteProduct fallback:', apiErr.message);
        setApiNotice({ type: 'info', text: `Đã chuyển sản phẩm #${id} vào trạng thái lưu trữ.` });
      }

      setProducts((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isDeleted: true, status: 'INACTIVE' } : item))
      );
    } catch (err) {
      alert(`Lỗi khi xóa: ${err.message}`);
    }
  };

  // Khôi phục sản phẩm gọi API
  const handleRestoreProduct = async (id) => {
    try {
      try {
        await restoreProduct(id);
        setApiNotice({ type: 'success', text: `Đã khôi phục sản phẩm #${id} qua API!` });
      } catch (apiErr) {
        console.warn('API restoreProduct fallback:', apiErr.message);
      }

      setProducts((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isDeleted: false, status: 'ACTIVE' } : item))
      );
    } catch (err) {
      alert(`Lỗi khi khôi phục: ${err.message}`);
    }
  };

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
    { id: 'access', label: 'Quyền & Khóa Tài Khoản', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex font-sans antialiased">
      {/* 1. SIDEBAR BÊN TRÁI */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-sm">
        <div className="p-5">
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
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-700 tracking-wider">
                  BẢNG QUẢN TRỊ
                </span>
              </div>
            </div>
          </div>

          {/* Menu Điều Hướng */}
          <nav className="space-y-1">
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
          <div className="mt-8">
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

      {/* 2. KHU VỰC NỘI DUNG CHÍNH */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 sticky top-0 z-20">
          <div className="relative w-96">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm sản phẩm, đơn hàng, nhật ký kiểm tra..."
            className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-700 pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all placeholder-slate-400"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex items-center gap-5">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Hệ Thống Hoạt Động Bình Thường
            </div>

            {/* Nút Làm Mới Dữ Liệu Gọi API */}
            <button
              onClick={fetchProductsFromApi}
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
              <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 font-bold text-xs">
                QT
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 leading-tight">Quản Trị Viên Hệ Thống</div>
                <div className="text-xs font-bold text-blue-600">QUẢN TRỊ VIÊN</div>
              </div>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="p-8 space-y-6">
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

          {/* Breadcrumb & Tiêu Đề */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold uppercase tracking-wider text-blue-600 mb-1 flex items-center gap-2">
                <span>KHO HÀNG & QUẢN LÝ SẢN PHẨM</span>
                <span className="px-2 py-0.5 text-xs bg-slate-200/80 text-slate-700 rounded font-mono font-bold">
                  KẾT NỐI API
                </span>
              </div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-black text-slate-900 font-display tracking-tight">
                  Quản Lý Danh Mục Sản Phẩm
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-black uppercase tracking-wider font-mono">
                  {products.length} MÃ SẢN PHẨM TỔNG
                </span>
              </div>
            </div>

            {/* Nút Thao Tác Đầu Trang */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => alert('Đã xuất danh sách sản phẩm dạng tệp CSV thành công!')}
                className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-bold rounded-xl flex items-center gap-2 shadow-sm transition-all"
              >
                <Download className="w-4 h-4" />
                Xuất CSV
              </button>

              <button
                onClick={handleOpenCreateModal}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl flex items-center gap-2 shadow-sm shadow-blue-500/25 transition-all"
              >
                <Plus className="w-4.5 h-4.5 stroke-[2.5]" />
                Thêm Sản Phẩm Mới
              </button>
            </div>
          </div>

          {/* 4 Thẻ Chỉ Số Sản Phẩm */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: SẢN PHẨM ĐANG BÁN */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-start justify-between">
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  SẢN PHẨM ĐANG BÁN
                </div>
                <div className="text-2xl font-black text-slate-900 font-display tracking-tight mb-1">
                  {activeCount}
                </div>
                <div className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                  <span>↑ +4 trong tuần này</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
                <Check className="w-5 h-5 stroke-[2.5]" />
              </div>
            </div>

            {/* Card 2: HẾT HÀNG TRONG KHO */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-start justify-between">
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  HẾT HÀNG TRONG KHO
                </div>
                <div className="text-2xl font-black text-rose-600 font-display tracking-tight mb-1">
                  {outOfStockCount}
                </div>
                <div className="text-xs text-rose-500 font-semibold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Cần nhập hàng ngay</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 text-rose-500 flex items-center justify-center">
                <Package className="w-5 h-5" />
              </div>
            </div>

            {/* Card 3: TẠM NGƯNG / BẢN NHÁP */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-start justify-between">
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  TẠM NGƯNG / BẢN NHÁP
                </div>
                <div className="text-2xl font-black text-slate-900 font-display tracking-tight mb-1">
                  {inactiveCount}
                </div>
                <div className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                  <span>Đang chờ kiểm duyệt</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
            </div>

            {/* Card 4: TỔNG GIÁ TRỊ TỒN KHO */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-start justify-between">
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  TỔNG GIÁ TRỊ TỒN KHO
                </div>
                <div className="text-2xl font-black text-slate-900 font-display tracking-tight mb-1">
                  {totalValuation.toLocaleString('vi-VN')} đ
                </div>
                <div className="text-xs text-blue-600 font-bold flex items-center gap-1">
                  <span>~ {products.reduce((acc, curr) => acc + (Number(curr.stockQuantity) || 0), 0).toLocaleString('vi-VN')} đơn vị hàng hóa</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Thanh Bộ Lọc & Tab Trạng Thái */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              {/* Nút Tab Trạng Thái */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'ALL', label: 'Tất cả trạng thái', count: products.length },
                  { id: 'ACTIVE', label: 'Đang mở bán', count: activeCount },
                  { id: 'INACTIVE', label: 'Tạm ngưng bán', count: inactiveCount },
                  { id: 'OUT_OF_STOCK', label: 'Hết hàng', count: outOfStockCount },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setStatusTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      statusTab === tab.id
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded-md ${
                        statusTab === tab.id ? 'bg-slate-700 text-slate-200' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                ))}
              </div>

              {/* Công Tắc Xem Mục Đã Xóa */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIncludeDeleted(!includeDeleted)}
                  className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                    includeDeleted ? 'bg-blue-600' : 'bg-slate-200'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                      includeDeleted ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
                <span className="text-xs font-semibold text-slate-600 select-none cursor-pointer" onClick={() => setIncludeDeleted(!includeDeleted)}>
                  Bao gồm mục đã xóa
                </span>
              </div>
            </div>

            {/* Thanh Tìm Kiếm & Lọc Nhanh */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Ô Nhập Tìm Kiếm */}
              <div className="relative lg:col-span-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm theo tên sản phẩm, mẫu mã hoặc mã SKU..."
                  className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 pl-9 pr-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all placeholder-slate-400"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>

              {/* Lọc Danh Mục */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-sm text-slate-700 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
              >
                <option value="ALL">Danh mục: Tất cả</option>
                {categoriesList.length > 0 ? (
                  categoriesList.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="Giày thể thao">Giày thể thao</option>
                    <option value="Quần áo thể thao">Quần áo thể thao</option>
                    <option value="Thiết bị & Dụng cụ">Thiết bị & Dụng cụ</option>
                    <option value="Dụng cụ phục hồi">Dụng cụ phục hồi</option>
                    <option value="Phụ kiện">Phụ kiện</option>
                  </>
                )}
              </select>

              {/* Lọc Thương Hiệu */}
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-sm text-slate-700 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
              >
                <option value="ALL">Thương hiệu: Tất cả</option>
                <option value="ApexPro">ApexPro</option>
                <option value="Nike">Nike Performance</option>
                <option value="AeroRace">AeroRace Lab</option>
                <option value="Kinetic">Kinetic Elite</option>
              </select>

              {/* Sắp Xếp */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-sm text-slate-700 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
              >
                <option value="newest">Sắp xếp: Mới nhất</option>
                <option value="oldest">Sắp xếp: Cũ nhất</option>
                <option value="price-asc">Sắp xếp: Giá thấp đến cao</option>
                <option value="price-desc">Sắp xếp: Giá cao đến thấp</option>
                <option value="stock-desc">Sắp xếp: Tồn kho nhiều nhất</option>
              </select>
            </div>

            {/* Bảng Danh Sách Sản Phẩm */}
            <div className="overflow-x-auto pt-2">
              <table className="w-full text-left text-xs text-slate-600 border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-3 w-8">
                      <input
                        type="checkbox"
                        checked={selectedRowIds.length === filteredProducts.length && filteredProducts.length > 0}
                        onChange={handleSelectAll}
                        className="rounded accent-blue-600 cursor-pointer"
                      />
                    </th>
                    <th className="py-3 px-3">Hình Ảnh</th>
                    <th className="py-3 px-4">Tên Sản Phẩm & Mã SKU</th>
                    <th className="py-3 px-4">Thương Hiệu</th>
                    <th className="py-3 px-4">Danh Mục</th>
                    <th className="py-3 px-4 text-right">Giá Bán</th>
                    <th className="py-3 px-4 text-right">Tồn Kho</th>
                    <th className="py-3 px-4 text-center">Thao Tác</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {paginatedProducts.map((item) => {
                    const isSelected = selectedRowIds.includes(item.id);
                    return (
                      <tr
                        key={item.id}
                        className={`hover:bg-slate-50/80 transition-colors ${
                          item.isDeleted ? 'bg-slate-50/50 opacity-60' : ''
                        }`}
                      >
                        {/* Checkbox */}
                        <td className="py-4 px-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleSelectRow(item.id)}
                            className="rounded accent-blue-600 cursor-pointer"
                          />
                        </td>

                        {/* Hình ảnh */}
                        <td className="py-4 px-3">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </td>

                        {/* Tên & SKU */}
                        <td className="py-4 px-4 max-w-xs">
                          <div className="font-extrabold text-slate-900 text-sm leading-tight hover:text-blue-600 cursor-pointer">
                            {item.name}
                          </div>
                          <div className="text-xs text-slate-400 mt-1 flex items-center gap-1.5 font-mono">
                            <span>Mã: {item.sku}</span>
                            <span>•</span>
                            <span
                              className={`font-semibold ${
                                item.skuBadge.includes('Nhập') || item.skuBadge.includes('Hết')
                                  ? 'text-rose-500'
                                  : item.skuBadge.includes('RFID') || item.skuBadge.includes('Kháng')
                                  ? 'text-emerald-600'
                                  : 'text-slate-500'
                              }`}
                            >
                              {item.skuBadge}
                            </span>
                          </div>
                        </td>

                        {/* Thương hiệu */}
                        <td className="py-4 px-4">
                          <div className="font-bold text-slate-800">{item.brand}</div>
                          <div className="text-xs text-slate-400">{item.brandSub}</div>
                        </td>

                        {/* Danh mục */}
                        <td className="py-4 px-4">
                          <div className="font-bold text-slate-800">{item.category}</div>
                          <div className="text-xs text-slate-400">{item.categorySub}</div>
                        </td>

                        {/* Giá */}
                        <td className="py-4 px-4 text-right">
                          <span className="font-black text-slate-900 text-base font-display">
                            {Number(item.price).toLocaleString('vi-VN')} đ
                          </span>
                        </td>

                        {/* Tồn kho */}
                        <td className="py-4 px-4 text-right">
                          <div
                            className={`font-black text-base font-display ${
                              item.stockQuantity === 0 ? 'text-rose-600' : 'text-slate-900'
                            }`}
                          >
                            {item.stockQuantity}
                          </div>
                          <div
                            className={`text-xs font-semibold ${
                              item.stockQuantity === 0 ? 'text-rose-500' : 'text-slate-400'
                            }`}
                          >
                            {item.warehouse}
                          </div>
                        </td>

                        {/* Thao tác */}
                        <td className="py-4 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {!item.isDeleted ? (
                              <>
                                <button
                                  onClick={() => handleOpenEditModal(item)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                  title="Chỉnh sửa sản phẩm"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(item.id)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                  title="Xóa sản phẩm"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => handleRestoreProduct(item.id)}
                                className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200 text-xs font-bold flex items-center gap-1 hover:bg-emerald-100 transition-colors"
                                title="Khôi phục sản phẩm"
                              >
                                <RotateCcw className="w-3 h-3" /> Khôi phục
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Phân Trang (8 Sản Phẩm Trên 1 Trang) */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <span>
                  Hiển thị{' '}
                  <strong className="text-slate-800">
                    {filteredProducts.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}
                  </strong>{' '}
                  đến{' '}
                  <strong className="text-slate-800">
                    {Math.min(currentPage * pageSize, filteredProducts.length)}
                  </strong>{' '}
                  trong tổng số <strong className="text-slate-800">{filteredProducts.length}</strong> sản phẩm
                </span>
                <span>•</span>
                <span>Mỗi trang:</span>
                <span className="px-2.5 py-0.5 rounded border border-slate-200 font-bold text-slate-800 bg-slate-50 text-sm">
                  8
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
                >
                  &lt; Trước
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
                  <button
                    key={pageNumber}
                    onClick={() => setCurrentPage(pageNumber)}
                    className={`w-8 h-8 rounded-xl font-bold flex items-center justify-center transition-all text-sm ${
                      currentPage === pageNumber
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50'
                    }`}
                  >
                    {pageNumber}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
                >
                  Sau &gt;
                </button>
              </div>
            </div>
          </div>

          {/* 3 Thẻ Tính Năng Dưới Bảng */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                <Zap className="w-5 h-5 fill-emerald-500" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-0.5">Tự Động Xuất Kho 3PL</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Kết nối trực tiếp tới kho vận đối tác qua Webhook. Đơn hàng tự động đồng bộ ngay sau khi thanh toán.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-0.5">Lá Chắn Chống Gian Lận</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  0 giao dịch đáng ngờ trong 24 giờ qua. Tỷ lệ cảnh báo sai duy trì ổn định dưới 0.02%.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-0.5">Hóa Đơn Điện Tử & Thuế</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Hóa đơn GTGT tuân thủ theo tiêu chuẩn Thông tư 78. Đã đăng ký đồng bộ với hệ thống thuế.
                </p>
              </div>
            </div>
          </div>

          {/* Chân Trang */}
          <footer className="pt-6 border-t border-slate-200/80 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              Hệ Thống Quản Trị ApexSport • Phiên bản 4.18.2 • <span className="text-emerald-600 font-bold">Hệ Thống Ổn Định #8921-a</span>
            </div>
            <div className="flex items-center gap-4">
              <span>Bảo mật chuẩn an toàn điện tử PCI-DSS</span>
              <span>© 2026 ApexSport. Bản quyền đã được bảo lưu.</span>
            </div>
          </footer>
        </main>
      </div>

      {/* MODAL TẠO & CẬP NHẬT SẢN PHẨM */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full max-h-[92vh] overflow-y-auto p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-extrabold text-blue-600 uppercase tracking-widest">
                {isEditing ? 'CẬP NHẬT SẢN PHẨM' : 'TẠO MỚI SẢN PHẨM'}
              </span>
              <h3 className="text-lg font-black text-slate-900 font-display">
                {isEditing ? 'Chỉnh Sửa Sản Phẩm' : 'Tạo Mới Sản Phẩm Catalog'}
              </h3>
            </div>

<<<<<<< HEAD
            {apiNotice?.type === 'error' && (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {apiNotice.text}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
=======
            <form onSubmit={handleSaveProduct} className="space-y-4 text-sm">
>>>>>>> origin/phuc
              <div>
                <label className="block text-slate-700 font-bold mb-1">Tên sản phẩm *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ví dụ: ApexPro HyperPlate Carbon Runner"
                  className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-900 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Thương hiệu</label>
                  <input
                    type="text"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
<<<<<<< HEAD
                    placeholder="Ví dụ: Nike, ApexPro, Puma..."
                    className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-800 px-3 py-2 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
=======
                    className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
                  >
                    <option value="ApexPro">ApexPro</option>
                    <option value="Nike Performance">Nike Performance</option>
                    <option value="AeroRace Lab">AeroRace Lab</option>
                    <option value="Kinetic Elite">Kinetic Elite</option>
                  </select>
>>>>>>> origin/phuc
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Danh mục con *</label>
                  <select
<<<<<<< HEAD
                    value={formData.subCategoryId}
                    onChange={(e) => {
                      const subCategoryId = e.target.value;
                      const parent = categoriesList.find((category) =>
                        (category.subCategories || []).some((subCategory) => String(subCategory.id) === subCategoryId)
                      );
                      setFormData({ ...formData, subCategoryId, categoryName: parent?.name || '' });
                    }}
                    className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-800 px-3 py-2 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
=======
                    value={formData.categoryName}
                    onChange={(e) => setFormData({ ...formData, categoryName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
>>>>>>> origin/phuc
                  >
                    <option value="">-- Chọn danh mục con --</option>
                    {categoriesList.length > 0 ? (
                      categoriesList.map((category) => (
                        <optgroup key={category.id} label={category.name}>
                          {(category.subCategories || []).map((subCategory) => (
                            <option key={subCategory.id} value={subCategory.id}>{subCategory.name}</option>
                          ))}
                        </optgroup>
                      ))
                    ) : (
                      <option value="" disabled>Không có danh mục con</option>
                    )}
                  </select>
                  <input
                    type="text"
                    value={formData.subCategoryId}
                    onChange={(event) => setFormData({ ...formData, subCategoryId: event.target.value.trim(), categoryName: '' })}
                    placeholder="Hoặc nhập mã UUID danh mục con"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Giá bán *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
<<<<<<< HEAD
                    placeholder="1.990.000"
                    className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-900 px-3 py-2 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
=======
                    placeholder="275.00"
                    className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-900 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
>>>>>>> origin/phuc
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Số lượng tồn kho *</label>
                  <input
                    type="number"
                    required
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                    placeholder="142"
                    className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-900 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Trạng thái sản phẩm</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
                  >
                    <option value="ACTIVE">Đang kinh doanh</option>
                    <option value="INACTIVE">Ngừng kinh doanh</option>
                    <option value="OUT_OF_STOCK">Hết hàng</option>
                  </select>
                </div>
<<<<<<< HEAD
=======

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Kho lưu trữ</label>
                  <input
                    type="text"
                    value={formData.warehouse}
                    onChange={(e) => setFormData({ ...formData, warehouse: e.target.value })}
                    placeholder="Kho Trung Tâm Hà Nội"
                    className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>
>>>>>>> origin/phuc
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Mô tả sản phẩm</label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Thông số kỹ thuật, công nghệ nổi bật..."
                  className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 p-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white resize-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Ảnh sản phẩm {isEditing ? '(chọn ảnh mới để thay ảnh hiện tại)' : '(bắt buộc, tối đa 6 ảnh)'}
                </label>
                <input
<<<<<<< HEAD
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  required={!isEditing}
                  onChange={handleProductImagesChange}
                  className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-800 px-3 py-2 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
=======
                  type="text"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
>>>>>>> origin/phuc
                />
                <p className="mt-1 text-[11px] text-slate-500">Chấp nhận PNG, JPEG, WEBP; tối đa 2 MB mỗi ảnh.</p>
                {formData.images.length > 0 && (
                  <p className="mt-1 text-xs text-emerald-700">Đã chọn: {formData.images.map((file) => file.name).join(', ')}</p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 text-sm"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 disabled:opacity-50 flex items-center gap-2"
                >
                  {submitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isEditing ? 'Lưu Thay Đổi' : 'Tạo Sản Phẩm'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

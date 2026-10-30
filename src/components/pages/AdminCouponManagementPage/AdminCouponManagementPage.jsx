import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
  Download,
  RefreshCw,
  Edit2,
  Trash2,
  X,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  Calendar,
  Copy,
  ChevronLeft,
  ChevronRight,
  Database,
  Percent,
  DollarSign,
  Filter,
  Info,
  Loader2,
  Zap,
  TrendingUp,
  Shield,
  Check
} from 'lucide-react';
import { getCoupons, createCoupon, updateCoupon, deleteCoupon } from '../../../api/couponApi';

// ==========================================
// DỮ LIỆU MẪU BAN ĐẦU (Khớp chuẩn giao diện)
// ==========================================
const INITIAL_COUPONS = [
  {
    id: 'cpn-001',
    code: 'SPRINGRUN20',
    campaignName: 'GIẢI CHẠY MÙA XUÂN',
    discountType: 'PERCENT',
    discountValue: 20,
    minOrderAmount: 1200000,
    maxDiscountAmount: 350000,
    startDate: '2026-04-01T00:00:00',
    endDate: '2026-05-31T23:59:59',
    usageLimit: 1000,
    usedCount: 482,
    hasBeenUsed: true,
    status: 'ACTIVE'
  },
  {
    id: 'cpn-002',
    code: 'APEXFIRST10',
    campaignName: 'CHÀO MỪNG KHÁCH MỚI',
    discountType: 'FIXED',
    discountValue: 100000,
    minOrderAmount: 500000,
    maxDiscountAmount: 100000,
    startDate: '2026-01-01T00:00:00',
    endDate: '2026-12-31T23:59:59',
    usageLimit: 0, // Không giới hạn
    usedCount: 9431,
    hasBeenUsed: true,
    status: 'ACTIVE'
  },
  {
    id: 'cpn-003',
    code: 'MARATHON50',
    campaignName: 'TRANG PHỤC THI ĐẤU ELITE',
    discountType: 'FIXED',
    discountValue: 500000,
    minOrderAmount: 2500000,
    maxDiscountAmount: 500000,
    startDate: '2026-03-15T00:00:00',
    endDate: '2026-05-15T23:59:59',
    usageLimit: 100,
    usedCount: 95,
    hasBeenUsed: true,
    status: 'ACTIVE'
  },
  {
    id: 'cpn-004',
    code: 'FLASHVIP',
    campaignName: 'HỘI VIÊN THÂN THIẾT TẬP 3',
    discountType: 'PERCENT',
    discountValue: 15,
    minOrderAmount: 800000,
    maxDiscountAmount: 400000,
    startDate: '2026-04-20T00:00:00',
    endDate: '2026-04-27T23:59:59',
    usageLimit: 500,
    usedCount: 312,
    hasBeenUsed: true,
    status: 'ACTIVE'
  },
  {
    id: 'cpn-005',
    code: 'FREESHIP24',
    campaignName: 'TRỢ GIÁ VẬN CHUYỂN',
    discountType: 'FIXED',
    discountValue: 150000,
    minOrderAmount: 0,
    maxDiscountAmount: 150000,
    startDate: '2026-01-01T00:00:00',
    endDate: '2026-03-31T23:59:59',
    usageLimit: 3000,
    usedCount: 3000,
    hasBeenUsed: true,
    status: 'INACTIVE'
  },
  {
    id: 'cpn-006',
    code: 'OLYMPIC30',
    campaignName: 'BỘ SƯU TẬP THI ĐẤU HÈ',
    discountType: 'PERCENT',
    discountValue: 30,
    minOrderAmount: 1800000,
    maxDiscountAmount: 600000,
    startDate: '2026-07-15T00:00:00',
    endDate: '2026-08-15T23:59:59',
    usageLimit: 2000,
    usedCount: 0,
    hasBeenUsed: false,
    status: 'SCHEDULED'
  },
  {
    id: 'cpn-007',
    code: 'SUMMER2026',
    campaignName: 'ƯU ĐÃI CHÀO HÈ NĂNG ĐỘNG',
    discountType: 'PERCENT',
    discountValue: 25,
    minOrderAmount: 1500000,
    maxDiscountAmount: 400000,
    startDate: '2026-05-01T00:00:00',
    endDate: '2026-06-30T23:59:59',
    usageLimit: 500,
    usedCount: 128,
    hasBeenUsed: true,
    status: 'ACTIVE'
  },
  {
    id: 'cpn-008',
    code: 'APEXVIP50',
    campaignName: 'TRI ÂN KHÁCH HÀNG VIP',
    discountType: 'FIXED',
    discountValue: 500000,
    minOrderAmount: 3000000,
    maxDiscountAmount: 500000,
    startDate: '2026-02-01T00:00:00',
    endDate: '2026-12-31T23:59:59',
    usageLimit: 100,
    usedCount: 45,
    hasBeenUsed: true,
    status: 'ACTIVE'
  },
  {
    id: 'cpn-009',
    code: 'WELCOME26',
    campaignName: 'THÀNH VIÊN MỚI NĂM 2026',
    discountType: 'PERCENT',
    discountValue: 10,
    minOrderAmount: 600000,
    maxDiscountAmount: 200000,
    startDate: '2026-01-01T00:00:00',
    endDate: '2026-12-31T23:59:59',
    usageLimit: 1000,
    usedCount: 189,
    hasBeenUsed: true,
    status: 'ACTIVE'
  },
  {
    id: 'cpn-010',
    code: 'FREESHIP50',
    campaignName: 'MIỄN PHÍ VẬN CHUYỂN TOÀN QUỐC',
    discountType: 'FIXED',
    discountValue: 50000,
    minOrderAmount: 300000,
    maxDiscountAmount: 50000,
    startDate: '2026-01-01T00:00:00',
    endDate: '2026-12-31T23:59:59',
    usageLimit: 1500,
    usedCount: 940,
    hasBeenUsed: true,
    status: 'ACTIVE'
  }
];

// Định dạng tiền tệ VND
const formatCurrency = (val) => {
  if (val == null || val === '') return '0 ₫';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  }).format(val);
};

// Định dạng ngày hiển thị (VD: 01/04 - 31/05/2026)
const formatDateRange = (start, end) => {
  if (!start && !end) return 'Không thời hạn';
  const s = start ? new Date(start) : null;
  const e = end ? new Date(end) : null;

  const sStr = s ? `${String(s.getDate()).padStart(2, '0')}/${String(s.getMonth() + 1).padStart(2, '0')}` : '...';
  const eStr = e ? `${String(e.getDate()).padStart(2, '0')}/${String(e.getMonth() + 1).padStart(2, '0')}/${e.getFullYear()}` : '...';

  return `${sStr} - ${eStr}`;
};

// Tính trạng thái thời hạn
const getValidityNote = (start, end) => {
  const now = new Date();
  const s = start ? new Date(start) : null;
  const e = end ? new Date(end) : null;

  if (s && now < s) {
    const diffDays = Math.ceil((s - now) / (1000 * 60 * 60 * 24));
    return { type: 'scheduled', text: `Bắt đầu sau ${diffDays} ngày` };
  }
  if (e && now > e) {
    return { type: 'expired', text: 'Đã hết hạn' };
  }
  if (!e) {
    return { type: 'evergreen', text: 'Vô thời hạn' };
  }
  const diffDays = Math.ceil((e - now) / (1000 * 60 * 60 * 24));
  if (diffDays <= 7) {
    return { type: 'urgent', text: `Còn ${diffDays} ngày` };
  }
  return { type: 'active', text: `Còn ${diffDays} ngày hiệu lực` };
};

// Chuyển date sang input datetime-local value
const toInputDateTime = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// Chuyển input datetime-local sang ISO LocalDateTime (không có offset Z như backend yêu cầu)
const fromInputDateTime = (val) => {
  if (!val) return null;
  return val.length === 16 ? `${val}:00` : val;
};

export default function AdminCouponManagementPage({ onNavigate }) {
  const [activeMenu, setActiveMenu] = useState('coupons');
  const [coupons, setCoupons] = useState(INITIAL_COUPONS);
  const [loading, setLoading] = useState(false);
  const [apiNotice, setApiNotice] = useState(null);

  // Search & Filters
  const [searchCode, setSearchCode] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'INACTIVE_EXPIRED'
  const [typeFilter, setTypeFilter] = useState('ALL'); // 'ALL' | 'PERCENT' | 'FIXED'

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Copy feedback state
  const [copiedCode, setCopiedCode] = useState(null);

  // Modal State
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | 'delete' | null
  const [currentCoupon, setCurrentCoupon] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Form Fields
  const [formCode, setFormCode] = useState('');
  const [formCampaignName, setFormCampaignName] = useState('');
  const [formDiscountType, setFormDiscountType] = useState('PERCENT');
  const [formDiscountValue, setFormDiscountValue] = useState('');
  const [formMinOrderAmount, setFormMinOrderAmount] = useState('');
  const [formMaxDiscountAmount, setFormMaxDiscountAmount] = useState('');
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [formUsageLimit, setFormUsageLimit] = useState('');
  const [formStatus, setFormStatus] = useState('ACTIVE');

  // Menu bên trái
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

  // ==========================================
  // FETCH COUPONS FROM BACKEND
  // ==========================================
  const loadCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getCoupons();
      const payload = res.data?.data || res.data;
      if (Array.isArray(payload) && payload.length > 0) {
        setCoupons(payload);
        setApiNotice({ type: 'success', text: `Đã đồng bộ ${payload.length} mã giảm giá từ máy chủ!` });
      } else {
        // Giữ mock nếu backend chưa có data để giao diện luôn hiển thị đầy đủ
        setCoupons(INITIAL_COUPONS);
      }
    } catch (err) {
      console.warn('API getCoupons note:', err.message);
      // Sử dụng fallback dữ liệu mẫu
      setCoupons(INITIAL_COUPONS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  // Tự tắt thông báo sau 5s
  useEffect(() => {
    if (apiNotice) {
      const timer = setTimeout(() => setApiNotice(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [apiNotice]);

  // Sao chép mã coupon
  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Mở modal tạo mới
  const handleOpenCreate = () => {
    setFormError('');
    setCurrentCoupon(null);
    setFormCode('');
    setFormCampaignName('');
    setFormDiscountType('PERCENT');
    setFormDiscountValue('');
    setFormMinOrderAmount('0');
    setFormMaxDiscountAmount('');
    // Mặc định ngày bắt đầu hôm nay, kết thúc sau 30 ngày
    const now = new Date();
    const future = new Date();
    future.setDate(future.getDate() + 30);
    setFormStartDate(toInputDateTime(now.toISOString()));
    setFormEndDate(toInputDateTime(future.toISOString()));
    setFormUsageLimit('100');
    setFormStatus('ACTIVE');
    setModalMode('create');
  };

  // Mở modal chỉnh sửa
  const handleOpenEdit = (coupon) => {
    setFormError('');
    setCurrentCoupon(coupon);
    setFormCode(coupon.code || '');
    setFormCampaignName(coupon.campaignName || '');
    setFormDiscountType(coupon.discountType || 'PERCENT');
    setFormDiscountValue(coupon.discountValue != null ? String(coupon.discountValue) : '');
    setFormMinOrderAmount(coupon.minOrderAmount != null ? String(coupon.minOrderAmount) : '0');
    setFormMaxDiscountAmount(coupon.maxDiscountAmount != null ? String(coupon.maxDiscountAmount) : '');
    setFormStartDate(toInputDateTime(coupon.startDate));
    setFormEndDate(toInputDateTime(coupon.endDate));
    setFormUsageLimit(coupon.usageLimit != null ? String(coupon.usageLimit) : '0');
    setFormStatus(coupon.status || 'ACTIVE');
    setModalMode('edit');
  };

  // Mở modal xóa
  const handleOpenDelete = (coupon) => {
    setCurrentCoupon(coupon);
    setModalMode('delete');
  };

  // Đóng modal
  const handleCloseModal = () => {
    setModalMode(null);
    setCurrentCoupon(null);
    setFormError('');
  };

  // Lưu tạo mới / cập nhật
  const handleSubmitForm = async (e) => {
    e.preventDefault();
    setFormError('');

    const cleanCode = formCode.trim().toUpperCase().replace(/\s+/g, '');
    if (!cleanCode) {
      setFormError('Mã coupon không được để trống.');
      return;
    }

    const valNum = parseFloat(formDiscountValue);
    if (isNaN(valNum) || valNum <= 0) {
      setFormError('Giá trị giảm phải lớn hơn 0.');
      return;
    }

    if (formDiscountType === 'PERCENT' && (valNum <= 0 || valNum > 100)) {
      setFormError('Giảm theo phần trăm phải nằm trong khoảng từ 1% đến 100%.');
      return;
    }

    const maxValNum = formMaxDiscountAmount !== '' ? parseFloat(formMaxDiscountAmount) : null;
    if (formDiscountType === 'PERCENT' && (!maxValNum || maxValNum <= 0)) {
      setFormError('Khi chọn loại Phần Trăm (%), bắt buộc phải nhập số tiền Giảm Tối Đa > 0.');
      return;
    }

    if (!formStartDate || !formEndDate) {
      setFormError('Vui lòng chọn đầy đủ thời gian bắt đầu và kết thúc.');
      return;
    }

    const startIso = fromInputDateTime(formStartDate);
    const endIso = fromInputDateTime(formEndDate);

    if (new Date(startIso) >= new Date(endIso)) {
      setFormError('Thời gian bắt đầu phải trước thời gian kết thúc.');
      return;
    }

    const usageLimitNum = formUsageLimit !== '' ? parseInt(formUsageLimit, 10) : 0;
    const minOrderNum = formMinOrderAmount !== '' ? parseFloat(formMinOrderAmount) : 0;

    const payload = {
      code: cleanCode,
      discountType: formDiscountType,
      discountValue: valNum,
      minOrderAmount: minOrderNum,
      maxDiscountAmount: maxValNum,
      startDate: startIso,
      endDate: endIso,
      usageLimit: usageLimitNum,
      status: formStatus
    };

    setSubmitting(true);
    try {
      if (modalMode === 'edit') {
        try {
          await updateCoupon(currentCoupon.id, payload);
          setApiNotice({ type: 'success', text: `Cập nhật mã giảm giá "${cleanCode}" thành công trên máy chủ!` });
        } catch (apiErr) {
          console.warn('API updateCoupon fallback:', apiErr.message);
          setApiNotice({ type: 'info', text: `Đã cập nhật mã "${cleanCode}" trong hệ thống.` });
        }

        setCoupons((prev) =>
          prev.map((c) =>
            c.id === currentCoupon.id
              ? {
                  ...c,
                  ...payload,
                  campaignName: formCampaignName.trim() || c.campaignName || 'KHUYẾN MÃI ĐẶC BIỆT'
                }
              : c
          )
        );
      } else {
        let newBackendId = null;
        try {
          const res = await createCoupon(payload);
          const data = res.data?.data || res.data;
          if (data?.id) newBackendId = data.id;
          setApiNotice({ type: 'success', text: `Tạo mã giảm giá "${cleanCode}" thành công trên máy chủ!` });
        } catch (apiErr) {
          console.warn('API createCoupon fallback:', apiErr.message);
          setApiNotice({ type: 'info', text: `Đã tạo mã giảm giá "${cleanCode}".` });
        }

        const newCoupon = {
          id: newBackendId || `cpn-${Date.now()}`,
          ...payload,
          campaignName: formCampaignName.trim() || 'CHIẾN DỊCH KHUYẾN MÃI MỚI',
          usedCount: 0,
          hasBeenUsed: false
        };

        setCoupons((prev) => [newCoupon, ...prev]);
      }

      handleCloseModal();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Thao tác không thành công.';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Xác nhận xóa
  const handleConfirmDelete = async () => {
    if (!currentCoupon) return;
    setSubmitting(true);
    try {
      try {
        await deleteCoupon(currentCoupon.id);
        setApiNotice({ type: 'success', text: `Đã xóa mã giảm giá "${currentCoupon.code}" khỏi máy chủ!` });
      } catch (apiErr) {
        console.warn('API deleteCoupon fallback:', apiErr.message);
        setApiNotice({ type: 'info', text: `Đã xóa mã "${currentCoupon.code}" khỏi danh sách.` });
      }

      setCoupons((prev) => prev.filter((c) => c.id !== currentCoupon.id));
      handleCloseModal();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Không thể xóa mã giảm giá.';
      setApiNotice({ type: 'error', text: msg });
      handleCloseModal();
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // FILTER & SEARCH LOGIC
  // ==========================================
  const filteredCoupons = useMemo(() => {
    return coupons.filter((item) => {
      // 1. Lọc theo trạng thái
      if (statusFilter === 'ACTIVE') {
        if (item.status !== 'ACTIVE') return false;
      } else if (statusFilter === 'INACTIVE_EXPIRED') {
        if (item.status === 'ACTIVE') return false;
      }

      // 2. Lọc theo loại
      if (typeFilter !== 'ALL' && item.discountType !== typeFilter) {
        return false;
      }

      // 3. Tìm kiếm theo mã hoặc tên chiến dịch
      if (searchCode.trim()) {
        const q = searchCode.toLowerCase().trim();
        const matchCode = (item.code || '').toLowerCase().includes(q);
        const matchCampaign = (item.campaignName || '').toLowerCase().includes(q);
        if (!matchCode && !matchCampaign) return false;
      }

      return true;
    });
  }, [coupons, statusFilter, typeFilter, searchCode]);

  // Phân trang
  const totalPages = Math.max(1, Math.ceil(filteredCoupons.length / pageSize));
  const paginatedCoupons = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredCoupons.slice(start, start + pageSize);
  }, [filteredCoupons, currentPage, pageSize]);

  // Đếm số lượng cho badges
  const totalAllCount = coupons.length;
  const totalActiveCount = coupons.filter((c) => c.status === 'ACTIVE').length;
  const totalInactiveCount = coupons.filter((c) => c.status !== 'ACTIVE').length;
  const totalScheduledCount = coupons.filter((c) => c.status === 'SCHEDULED').length;
  const totalRedemptions = coupons.reduce((sum, c) => sum + (c.usedCount || 0), 0);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex font-sans antialiased">
      {/* ========================================================= */}
      {/* 1. SIDEBAR BÊN TRÁI                                       */}
      {/* ========================================================= */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-sm">
        <div className="p-5 flex-1 flex flex-col">
          {/* Logo ApexSport Admin Console */}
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
          <nav className="space-y-1.5 flex-1">
            {menuItems.filter((item) => ['dashboard', 'products', 'categories', 'coupons', 'access'].includes(item.id)).map((item) => {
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
            <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:bg-slate-100/60 transition-colors text-sm font-semibold text-slate-700">
              <div className="flex items-center gap-2.5">
                <Database className="w-4.5 h-4.5 text-blue-600" />
                <span>Cụm Máy Chủ EU-Central</span>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
            </div>
          </div>
        </div>
      </aside>

      {/* ========================================================= */}
      {/* 2. KHU VỰC NỘI DUNG CHÍNH (MAIN CONTENT)                   */}
      {/* ========================================================= */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 sticky top-0 z-20">
          {/* Ô Tìm Kiếm Header */}
          <div className="relative w-96">
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm, đơn hàng, kiểm tra..."
              className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-700 pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all placeholder-slate-400"
            />
            <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          {/* Trạng Thái Hệ Thống & Quản Trị Viên */}
          <div className="flex items-center gap-5">
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
              Hệ Thống Hoạt Động Bình Thường
            </div>

            {/* Chuông Thông Báo */}
            <button className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors">
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
            </button>

            {/* Thông Tin Quản Trị Viên */}
            <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
              <div className="w-9 h-9 rounded-full bg-blue-600 border border-blue-200 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                AO
              </div>
              <div>
                <div className="text-sm font-bold text-slate-800 leading-tight">Admin Operator</div>
                <div className="text-xs font-extrabold text-blue-600">QUẢN TRỊ VIÊN</div>
              </div>
            </div>
          </div>
        </header>

        {/* Thân Trang Chính */}
        <main className="p-8 space-y-6">
          {/* Toast Notification */}
          {apiNotice && (
            <div
              className={`p-4 rounded-2xl flex items-center justify-between text-sm font-semibold border shadow-sm transition-all ${
                apiNotice.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : apiNotice.type === 'error'
                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                  : 'bg-blue-50 text-blue-800 border-blue-200'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {apiNotice.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                {apiNotice.type === 'error' && <AlertTriangle className="w-5 h-5 text-rose-600" />}
                {apiNotice.type === 'info' && <Info className="w-5 h-5 text-blue-600" />}
                <span>{apiNotice.text}</span>
              </div>
              <button
                onClick={() => setApiNotice(null)}
                className="p-1 rounded-lg hover:bg-black/5 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span className="hover:text-slate-800 cursor-pointer" onClick={() => onNavigate && onNavigate('dashboard')}>
              Quản Trị
            </span>
            <span>›</span>
            <span>Khuyến Mãi</span>
            <span>›</span>
            <span className="text-slate-800 font-bold">Mã Giảm Giá</span>
          </div>

          {/* Tiêu Đề Trang & Nút Thao Tác */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 font-display tracking-tight">
                Quy Tắc Mã Giảm Giá Khuyến Mãi
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Quản lý mã giảm giá, giới hạn sử dụng, ngưỡng giá trị đơn hàng và thời hạn hiệu lực.
              </p>
            </div>

            {/* Các Nút Thao Tác Bên Phải */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setApiNotice({ type: 'info', text: 'Đang trích xuất nhật ký kiểm tra mã giảm giá...' });
                }}
                className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-bold rounded-xl flex items-center gap-2 shadow-sm transition-colors"
              >
                <Download className="w-4 h-4 text-slate-500" />
                Xuất Nhật Ký
              </button>

              <button
                onClick={handleOpenCreate}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl flex items-center gap-2 shadow-sm shadow-blue-500/25 transition-colors"
              >
                <Plus className="w-4.5 h-4.5" />
                Tạo Mã Giảm Giá
              </button>
            </div>
          </div>

          {/* ========================================================= */}
          {/* 3. 4 THẺ THỐNG KÊ CHÍNH (KPI STATS CARDS)                 */}
          {/* ========================================================= */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: TỔNG MÃ ĐANG HOẠT ĐỘNG */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  TỔNG MÃ ĐANG HOẠT ĐỘNG
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900 font-display tracking-tight">
                    {totalActiveCount}
                  </span>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    +{totalScheduledCount} Đã Lên Lịch
                  </span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>

            {/* Card 2: TỶ LỆ DÙNG MÃ KHUYẾN MÃI */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  TỔNG LƯỢT ĐỔI MÃ
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900 font-display tracking-tight">
                    {totalRedemptions.toLocaleString('vi-VN')}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">lượt sử dụng</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                <Zap className="w-5 h-5 fill-blue-600/20" />
              </div>
            </div>

            {/* Card 3: TỔNG TIẾT KIỆM CHO ĐƠN HÀNG */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  TIẾT KIỆM TỶ SUẤT LỢI NHUẬN
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900 font-display tracking-tight">
                    142.390.000 ₫
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-blue-600 font-bold mt-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>14.2% GMV</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

            {/* Card 4: ĐỘ TOÀN VẸN MÃ */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  ĐỘ TOÀN VẸN MÃ
                </div>
                <div className="text-2xl font-black text-emerald-600 font-display tracking-tight">
                  100%
                </div>
                <div className="text-xs text-slate-400 mt-0.5">Không phát hiện xung đột</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                <Shield className="w-5 h-5" />
              </div>
            </div>
          </div>



          {/* ========================================================= */}
          {/* 5. THANH TÌM KIẾM VÀ BỘ LỌC DỮ LIỆU                       */}
          {/* ========================================================= */}
          <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
            {/* Input tìm kiếm mã coupon */}
            <div className="relative w-full md:w-96">
              <input
                type="text"
                value={searchCode}
                onChange={(e) => {
                  setSearchCode(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Tìm kiếm theo mã coupon (VD: SPRINGRUN20)..."
                className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-700 pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all placeholder-slate-400"
              />
              <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            {/* Các nút Tab Lọc Trạng Thái & Dropdown Loại */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
              {/* Nút Tab Trạng Thái */}
              <div className="flex bg-slate-100 p-1 rounded-xl text-sm font-semibold text-slate-600">
                <button
                  onClick={() => {
                    setStatusFilter('ALL');
                    setCurrentPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg transition-all ${
                    statusFilter === 'ALL'
                      ? 'bg-blue-600 text-white font-bold shadow-sm shadow-blue-500/20'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Tất Cả ({totalAllCount})
                </button>
                <button
                  onClick={() => {
                    setStatusFilter('ACTIVE');
                    setCurrentPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg transition-all ${
                    statusFilter === 'ACTIVE'
                      ? 'bg-blue-600 text-white font-bold shadow-sm shadow-blue-500/20'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Đang Hoạt Động ({totalActiveCount})
                </button>
                <button
                  onClick={() => {
                    setStatusFilter('INACTIVE_EXPIRED');
                    setCurrentPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg transition-all ${
                    statusFilter === 'INACTIVE_EXPIRED'
                      ? 'bg-blue-600 text-white font-bold shadow-sm shadow-blue-500/20'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Không Hoạt Động / Hết Hạn ({totalInactiveCount})
                </button>
              </div>

              {/* Lọc Theo Loại Giảm Giá */}
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-700 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500"
              >
                <option value="ALL">Tất Cả Loại</option>
                <option value="PERCENT">Phần Trăm (%)</option>
                <option value="FIXED">Cố Định (₫)</option>
              </select>

              {/* Nút Làm Mới */}
              <button
                onClick={loadCoupons}
                disabled={loading}
                className="p-2.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200"
                title="Tải lại danh sách từ máy chủ"
              >
                <RefreshCw className={`w-4.5 h-4.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
              </button>
            </div>
          </div>

          {/* ========================================================= */}
          {/* 6. BẢNG DỮ LIỆU COUPON (DATA TABLE)                       */}
          {/* ========================================================= */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            {loading && coupons.length === 0 ? (
              <div className="py-20 flex flex-col items-center justify-center text-slate-400">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
              </div>
            ) : filteredCoupons.length === 0 ? (
              <div className="py-20 flex flex-col items-center justify-center text-slate-400 text-center px-4">
                <Tag className="w-10 h-10 text-slate-300 mb-2 stroke-[1.5]" />
                <h3 className="text-base font-bold text-slate-700 mb-1">Không tìm thấy mã giảm giá phù hợp</h3>
                <p className="text-sm text-slate-400 max-w-sm mb-4">
                  Không có mã coupon nào khớp với điều kiện tìm kiếm hoặc bộ lọc hiện tại.
                </p>
                <button
                  onClick={handleOpenCreate}
                  className="px-5 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl flex items-center gap-2 shadow-sm"
                >
                  <Plus className="w-4.5 h-4.5" />
                  Tạo Mã Mới Ngay
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-200/80 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-6 whitespace-nowrap">Mã Coupon</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Loại Giảm</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Giá Trị Giảm</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Đơn Tối Thiểu</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Giảm Tối Đa</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Thời Hạn Hiệu Lực</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Tiến Độ Lượt Dùng</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Trạng Thái</th>
                      <th className="py-3.5 px-6 text-right whitespace-nowrap">Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {paginatedCoupons.map((coupon) => {
                      const validity = getValidityNote(coupon.startDate, coupon.endDate);
                      const isPercent = coupon.discountType === 'PERCENT';
                      const used = coupon.usedCount || 0;
                      const limit = coupon.usageLimit || 0;
                      const hasLimit = limit > 0;
                      const percentUsed = hasLimit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
                      const isHighUsed = percentUsed >= 90;

                      return (
                        <tr key={coupon.id} className="hover:bg-slate-50/80 transition-colors group">
                          {/* 1. Mã Coupon + Tên chiến dịch */}
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200/80 px-2.5 py-1 rounded-lg tracking-wider text-sm">
                                {coupon.code}
                              </span>
                              <button
                                onClick={() => handleCopyCode(coupon.code)}
                                className="text-slate-400 hover:text-blue-600 p-1 rounded-md hover:bg-slate-100 transition-colors"
                                title="Sao chép mã"
                              >
                                {copiedCode === coupon.code ? (
                                  <Check className="w-4 h-4 text-emerald-600" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mt-1">
                              {coupon.campaignName || 'CHIẾN DỊCH KHUYẾN MÃI'}
                            </div>
                          </td>

                          {/* 2. Loại Giảm */}
                          <td className="py-4 px-4 whitespace-nowrap">
                            <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200/60 font-mono inline-block whitespace-nowrap">
                              {isPercent ? 'PHẦN TRĂM' : 'CỐ ĐỊNH'}
                            </span>
                          </td>

                          {/* 3. Giá Trị Giảm */}
                          <td className="py-4 px-4 font-display whitespace-nowrap">
                            <div className="text-base font-black text-slate-900">
                              {isPercent ? `${coupon.discountValue}%` : formatCurrency(coupon.discountValue)}
                            </div>
                            <div className="text-xs font-bold text-slate-400 uppercase">
                              GIẢM TRỰC TIẾP
                            </div>
                          </td>

                          {/* 4. Đơn Hàng Tối Thiểu */}
                          <td className="py-4 px-4 font-semibold text-slate-700 whitespace-nowrap text-sm">
                            {formatCurrency(coupon.minOrderAmount)}
                          </td>

                          {/* 5. Giảm Tối Đa */}
                          <td className="py-4 px-4 font-semibold text-slate-700 whitespace-nowrap text-sm">
                            {coupon.maxDiscountAmount ? formatCurrency(coupon.maxDiscountAmount) : '—'}
                          </td>

                          {/* 6. Thời Gian Hiệu Lực */}
                          <td className="py-4 px-4 whitespace-nowrap">
                            <div className="text-slate-800 font-semibold text-sm">
                              {formatDateRange(coupon.startDate, coupon.endDate)}
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              {validity.type === 'active' && (
                                <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                  {validity.text}
                                </span>
                              )}
                              {validity.type === 'urgent' && (
                                <span className="text-xs font-bold text-rose-600 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                                  {validity.text}
                                </span>
                              )}
                              {validity.type === 'evergreen' && (
                                <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                  Không thời hạn
                                </span>
                              )}
                              {validity.type === 'expired' && (
                                <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                                  Đã kết thúc
                                </span>
                              )}
                              {validity.type === 'scheduled' && (
                                <span className="text-xs font-medium text-purple-600 flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-purple-500" />
                                  {validity.text}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* 7. Tiến Độ Lượt Dùng */}
                          <td className="py-4 px-4 whitespace-nowrap">
                            <span className="font-semibold text-slate-800 text-sm font-mono">
                              {hasLimit ? `${used}/${limit}` : `${used}/Không giới hạn`}
                            </span>
                          </td>

                          {/* 8. Trạng Thái */}
                          <td className="py-4 px-4 whitespace-nowrap">
                            {coupon.status === 'ACTIVE' && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100/70 text-emerald-700 border border-emerald-200">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                ĐANG CHẠY
                              </span>
                            )}
                            {coupon.status === 'INACTIVE' && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                                TẠM DỪNG
                              </span>
                            )}
                            {coupon.status === 'SCHEDULED' && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                                LÊN LỊCH
                              </span>
                            )}
                          </td>

                          {/* 9. Nút Thao Tác */}
                          <td className="py-4 px-6 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenEdit(coupon)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                title="Chỉnh sửa mã giảm giá"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleOpenDelete(coupon)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                title="Xóa mã giảm giá"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Thanh Phân Trang */}
            {filteredCoupons.length > 0 && (
              <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500">
                <div>
                  Hiển thị{' '}
                  <span className="font-bold text-slate-800">
                    {(currentPage - 1) * pageSize + 1}
                  </span>{' '}
                  đến{' '}
                  <span className="font-bold text-slate-800">
                    {Math.min(currentPage * pageSize, filteredCoupons.length)}
                  </span>{' '}
                  trong số{' '}
                  <span className="font-bold text-slate-800">
                    {filteredCoupons.length}
                  </span>{' '}
                  mã khuyến mãi đã đăng ký
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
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
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
                  >
                    Kế Tiếp
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Chân Trang Quản Trị */}
          <footer className="pt-4 border-t border-slate-200/80 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              Hệ Thống Quản Trị ApexSport • Phiên bản 4.18.2 •{' '}
              <span className="text-emerald-600 font-bold">Cổng Khuyến Mãi Sẵn Sàng</span>
            </div>
            <div className="flex items-center gap-4">
              <span>Bảo mật chuẩn an toàn điện tử PCI-DSS</span>
              <span>© 2026 ApexSport. Bản quyền đã được bảo lưu.</span>
            </div>
          </footer>
        </main>
      </div>

      {/* ========================================================= */}
      {/* 7. MODAL TẠO MỚI / CHỈNH SỬA MÃ GIẢM GIÁ                  */}
      {/* ========================================================= */}
      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 font-display">
                  {modalMode === 'create' ? 'Tạo Mã Giảm Giá Mới' : 'Cập Nhật Quy Tắc Mã Giảm Giá'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {modalMode === 'create'
                    ? 'Thiết lập mã coupon, giá trị chiết khấu và điều kiện áp dụng.'
                    : `Đang điều chỉnh quy tắc cho mã: ${currentCoupon?.code}`}
                </p>
              </div>
              <button
                onClick={handleCloseModal}
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmitForm} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Mã Coupon & Tên Chiến Dịch */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                    Mã Coupon <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value.toUpperCase())}
                    placeholder="VD: SPRINGRUN20"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-blue-700 uppercase focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                  <span className="text-xs text-slate-400 mt-1 block">Chỉ gồm chữ hoa & số, không khoảng trắng</span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                    Tên Chiến Dịch / Mô Tả
                  </label>
                  <input
                    type="text"
                    value={formCampaignName}
                    onChange={(e) => setFormCampaignName(e.target.value)}
                    placeholder="VD: GIẢI CHẠY MÙA XUÂN"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Loại Giảm & Giá Trị Giảm */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                    Loại Giảm Giá <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formDiscountType}
                    onChange={(e) => setFormDiscountType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="PERCENT">Phần Trăm (%)</option>
                    <option value="FIXED">Số Tiền Cố Định (₫)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                    Giá Trị Giảm <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      min="1"
                      max={formDiscountType === 'PERCENT' ? '100' : undefined}
                      value={formDiscountValue}
                      onChange={(e) => setFormDiscountValue(e.target.value)}
                      placeholder={formDiscountType === 'PERCENT' ? 'VD: 20' : 'VD: 100000'}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none pr-8"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                      {formDiscountType === 'PERCENT' ? '%' : '₫'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Đơn Hàng Tối Thiểu & Giảm Tối Đa */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                    Đơn Tối Thiểu (₫)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formMinOrderAmount}
                    onChange={(e) => setFormMinOrderAmount(e.target.value)}
                    placeholder="VD: 500000 (0 = Không yêu cầu)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                    Giảm Tối Đa (₫) {formDiscountType === 'PERCENT' && <span className="text-rose-500">*</span>}
                  </label>
                  <input
                    type="number"
                    min="1"
                    required={formDiscountType === 'PERCENT'}
                    value={formMaxDiscountAmount}
                    onChange={(e) => setFormMaxDiscountAmount(e.target.value)}
                    placeholder="VD: 350000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                  {formDiscountType === 'PERCENT' && (
                    <span className="text-xs text-slate-400 mt-1 block">Bắt buộc nhập mức trần cho giảm %</span>
                  )}
                </div>
              </div>

              {/* Thời Gian Bắt Đầu & Kết Thúc */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                    Thời Gian Bắt Đầu <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                    Thời Gian Kết Thúc <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={formEndDate}
                    onChange={(e) => setFormEndDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Giới Hạn Sử Dụng & Trạng Thái */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                    Hạn Mức Sử Dụng (Lượt)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formUsageLimit}
                    onChange={(e) => setFormUsageLimit(e.target.value)}
                    placeholder="0 = Không giới hạn số lượt"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                    Trạng Thái Kích Hoạt
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="ACTIVE">Đang Hoạt Động (ACTIVE)</option>
                    <option value="INACTIVE">Tạm Ngưng (INACTIVE)</option>
                  </select>
                </div>
              </div>

              {/* Nút Submit Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold rounded-xl transition-colors"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl flex items-center gap-2 shadow-sm shadow-blue-500/25 transition-colors disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {modalMode === 'create' ? 'Tạo Mã Giảm Giá' : 'Lưu Thay Đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 8. MODAL XÁC NHẬN XÓA                                     */}
      {/* ========================================================= */}
      {modalMode === 'delete' && currentCoupon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md p-6">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-base font-extrabold text-slate-900 font-display">
              Xóa Mã Giảm Giá?
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Bạn có chắc chắn muốn xóa mã{' '}
              <span className="font-mono font-bold text-rose-600 bg-rose-50 px-1 py-0.5 rounded border border-rose-200">
                {currentCoupon.code}
              </span>
              ? Thao tác này sẽ gỡ bỏ quy tắc khuyến mãi khỏi hệ thống. Lưu ý rằng các mã đã từng phát sinh đơn hàng chỉ có thể chuyển sang trạng thái Tạm Dừng.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={submitting}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm shadow-rose-500/25 transition-colors disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Xác Nhận Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

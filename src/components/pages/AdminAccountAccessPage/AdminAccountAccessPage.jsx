import React, { useState, useEffect, useMemo } from 'react';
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
  Lock,
  Unlock,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  X,
  RefreshCw,
  UserCheck,
  UserX,
  Phone,
  Mail,
  MapPin,
  Clock,
  Shield,
  KeyRound,
  Eye,
  SlidersHorizontal,
  ChevronDown,
  Database
} from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { getAdminUsers, updateAccountAccess } from '../../../api/accountAccessApi';

export default function AdminAccountAccessPage({ onNavigate }) {
  const { user: currentAdmin } = useAuth();
  const [activeMenu, setActiveMenu] = useState('access');

  // Dữ liệu người dùng từ API
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [apiNotice, setApiNotice] = useState(null);

  // Bộ lọc & Tìm kiếm
  const [searchQuery, setSearchQuery] = useState('');
  const [statusTab, setStatusTab] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'LOCKED' | 'ADMIN' | 'USER'
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [lockFilter, setLockFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'name-asc' | 'last-login'

  // Phân trang chuẩn 8 tài khoản / trang
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Modal Xác Nhận Khóa / Mở Khóa
  const [lockModal, setLockModal] = useState({
    isOpen: false,
    user: null,
    targetLocked: false,
    reason: '',
  });

  // Modal Thay Đổi Quyền (Role)
  const [roleModal, setRoleModal] = useState({
    isOpen: false,
    user: null,
    targetRole: 'USER',
  });

  // Modal Xem Chi Tiết Tài Khoản
  const [detailModal, setDetailModal] = useState({
    isOpen: false,
    user: null,
  });

  const menuItems = [
    { id: 'dashboard', label: 'Bảng Điều Khiển', icon: LayoutDashboard },
    { id: 'products', label: 'Sản Phẩm', icon: Package },
    { id: 'categories', label: 'Danh Mục', icon: FolderTree },
    { id: 'coupons', label: 'Mã Giảm Giá', icon: Tag },
    { id: 'access', label: 'Quyền & Khóa Tài Khoản', icon: ShieldAlert },
    { id: 'orders', label: 'Đơn Hàng', icon: ShoppingBag },
    { id: 'reconciliation', label: 'Đối Soát Thanh Toán', icon: Building2 },
    { id: 'reviews', label: 'Kiểm Duyệt Đánh Giá', icon: MessageSquareCheck },
    { id: 'audit', label: 'Nhật Ký Hệ Thống', icon: ShieldCheck },
  ];

  // Tải danh sách tài khoản từ API
  const fetchUsers = async (showToast = false) => {
    try {
      if (showToast) setRefreshing(true);
      else setLoading(true);

      const data = await getAdminUsers();
      setUsers(Array.isArray(data) ? data : []);
      if (showToast) {
        showNotice('success', 'Đã làm mới danh sách tài khoản thành công');
      }
    } catch (err) {
      console.error('Lỗi khi tải danh sách người dùng:', err);
      showNotice('error', 'Không thể kết nối đến máy chủ để lấy danh sách tài khoản');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const showNotice = (type, message) => {
    setApiNotice({ type, message });
    setTimeout(() => setApiNotice(null), 4000);
  };

  // Tính toán các chỉ số thống kê (KPIs)
  const totalUsers = users.length;
  const lockedUsersCount = users.filter((u) => u.locked === true).length;
  const activeUsersCount = users.filter((u) => !u.locked && u.status === 'ACTIVE').length;
  const adminUsersCount = users.filter((u) => u.role === 'ADMIN').length;
  const standardUsersCount = users.filter((u) => u.role === 'USER').length;

  // Lọc và sắp xếp danh sách tài khoản
  const filteredUsers = useMemo(() => {
    return users
      .filter((u) => {
        // Tab lọc nhanh
        if (statusTab === 'ACTIVE' && (u.locked || u.status !== 'ACTIVE')) return false;
        if (statusTab === 'LOCKED' && !u.locked) return false;
        if (statusTab === 'ADMIN' && u.role !== 'ADMIN') return false;
        if (statusTab === 'USER' && u.role !== 'USER') return false;

        // Bộ lọc vai trò dropdown
        if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;

        // Bộ lọc trạng thái khóa dropdown
        if (lockFilter === 'LOCKED' && !u.locked) return false;
        if (lockFilter === 'UNLOCKED' && u.locked) return false;

        // Tìm kiếm theo tên, email, phone, id
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase().trim();
          const matchName = u.fullName?.toLowerCase().includes(query);
          const matchEmail = u.email?.toLowerCase().includes(query);
          const matchPhone = u.phone?.toLowerCase().includes(query);
          const matchId = u.id?.toLowerCase().includes(query);
          return matchName || matchEmail || matchPhone || matchId;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        }
        if (sortBy === 'oldest') {
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        }
        if (sortBy === 'name-asc') {
          return (a.fullName || '').localeCompare(b.fullName || '', 'vi');
        }
        if (sortBy === 'last-login') {
          return new Date(b.lastLogin || 0) - new Date(a.lastLogin || 0);
        }
        return 0;
      });
  }, [users, statusTab, roleFilter, lockFilter, searchQuery, sortBy]);

  // Phân trang
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage, pageSize]);

  // Reset trang về 1 khi thay đổi bộ lọc
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusTab, roleFilter, lockFilter, sortBy]);

  // Xử lý mở Modal Khóa / Mở Khóa
  const handleOpenLockModal = (targetUser) => {
    // Không cho phép tự khóa tài khoản của chính mình
    if (targetUser.id === currentAdmin?.id) {
      alert('Bạn không thể tự khóa tài khoản của chính mình để tránh mất quyền quản trị hệ thống!');
      return;
    }
    setLockModal({
      isOpen: true,
      user: targetUser,
      targetLocked: !targetUser.locked,
      reason: '',
    });
  };

  // Thực hiện khóa hoặc mở khóa tài khoản
  const handleExecuteLockToggle = async () => {
    const { user: targetUser, targetLocked } = lockModal;
    if (!targetUser) return;

    try {
      setActionLoadingId(targetUser.id);
      await updateAccountAccess(targetUser.id, {
        role: targetUser.role,
        locked: targetLocked,
      });

      // Cập nhật state trực tiếp
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, locked: targetLocked } : u))
      );

      showNotice(
        'success',
        targetLocked
          ? `Đã khóa tài khoản [${targetUser.email}] thành công. Toàn bộ phiên đăng nhập đã bị thu hồi!`
          : `Đã mở khóa tài khoản [${targetUser.email}]. Người dùng có thể đăng nhập bình thường.`
      );
      setLockModal({ isOpen: false, user: null, targetLocked: false, reason: '' });
    } catch (err) {
      console.error('Lỗi cập nhật trạng thái khóa:', err);
      showNotice(
        'error',
        err.response?.data?.message || 'Không thể cập nhật trạng thái khóa của tài khoản'
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  // Mở Modal Phân Quyền
  const handleOpenRoleModal = (targetUser) => {
    if (targetUser.id === currentAdmin?.id) {
      alert('Bạn không thể tự hạ quyền quản trị viên của chính mình!');
      return;
    }
    setRoleModal({
      isOpen: true,
      user: targetUser,
      targetRole: targetUser.role === 'ADMIN' ? 'USER' : 'ADMIN',
    });
  };

  // Thực hiện đổi quyền tài khoản
  const handleExecuteRoleChange = async () => {
    const { user: targetUser, targetRole } = roleModal;
    if (!targetUser) return;

    try {
      setActionLoadingId(targetUser.id);
      await updateAccountAccess(targetUser.id, {
        role: targetRole,
        locked: targetUser.locked,
      });

      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, role: targetRole } : u))
      );

      showNotice(
        'success',
        `Đã chuyển vai trò tài khoản [${targetUser.email}] sang [${targetRole}] thành công!`
      );
      setRoleModal({ isOpen: false, user: null, targetRole: 'USER' });
    } catch (err) {
      console.error('Lỗi thay đổi quyền tài khoản:', err);
      showNotice(
        'error',
        err.response?.data?.message || 'Không thể thay đổi quyền của tài khoản'
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  // Định dạng ngày giờ thân thiện
  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'Chưa đăng nhập';
    try {
      const d = new Date(dateStr);
      return d.toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex font-sans antialiased">
      {/* 1. SIDEBAR BÊN TRÁI (Chuẩn kích thước font chữ và icon) */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-sm">
        <div className="p-5">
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
          <nav className="space-y-1">
            {menuItems
              .filter((item) =>
                ['dashboard', 'products', 'categories', 'coupons', 'access'].includes(item.id)
              )
              .map((item) => {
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

          {/* Trạng Thái Cụm Máy Chủ */}
          <div className="mt-8 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
              <div className="flex items-center gap-2.5 text-slate-700 font-semibold">
                <Database className="w-4 h-4 text-blue-600" />
                <span>Cụm Máy Chủ Trung Tâm</span>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
            </div>
          </div>
        </div>
      </aside>

      {/* 2. KHU VỰC NỘI DUNG CHÍNH (FULL WIDTH) */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 sticky top-0 z-20">
          <div className="relative w-96">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm tài khoản theo email, họ tên, SĐT..."
              className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-700 pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all placeholder-slate-400"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex items-center gap-5">
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Hệ Thống Bảo Mật Hoạt Động
            </div>

            <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 font-bold text-xs">
                {currentAdmin?.fullName ? currentAdmin.fullName.slice(0, 2).toUpperCase() : 'QT'}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-800 leading-tight">
                  {currentAdmin?.fullName || 'Quản Trị Viên Hệ Thống'}
                </div>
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
              className={`p-4 rounded-xl border flex items-center justify-between text-sm font-semibold animate-fadeIn ${
                apiNotice.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {apiNotice.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                <span>{apiNotice.message}</span>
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
                <span>HỆ THỐNG & TRUY CẬP</span>
                <span className="px-2 py-0.5 text-xs bg-slate-200/80 text-slate-700 rounded font-mono font-bold">
                  BẢO MẬT TÀI KHOẢN
                </span>
              </div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight font-display">
                  Quản Lý Quyền & Khóa Tài Khoản
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-black uppercase tracking-wider font-mono">
                  {totalUsers} TÀI KHOẢN
                </span>
              </div>
            </div>

            {/* Nút Thao Tác Đầu Trang */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => fetchUsers(true)}
                disabled={refreshing}
                className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-bold rounded-xl flex items-center gap-2 shadow-sm transition-all"
                title="Làm mới dữ liệu từ máy chủ"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-blue-600' : ''}`} />
                <span>Làm Mới</span>
              </button>
            </div>
          </div>

          {/* 4 Thẻ Chỉ Số Tổng Quan (KPIs) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Tổng số tài khoản */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-start justify-between">
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  TỔNG SỐ TÀI KHOẢN
                </div>
                <div className="text-2xl font-black text-slate-900 font-display tracking-tight mb-1">
                  {totalUsers}
                </div>
                <div className="text-xs text-blue-600 font-bold flex items-center gap-1">
                  <span>Toàn bộ thành viên trong hệ thống</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>

            {/* Card 2: Tài khoản đang hoạt động */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-start justify-between">
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  ĐANG HOẠT ĐỘNG
                </div>
                <div className="text-2xl font-black text-emerald-600 font-display tracking-tight mb-1">
                  {activeUsersCount}
                </div>
                <div className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Quyền truy cập bình thường</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
            </div>

            {/* Card 3: Tài khoản đang bị khóa */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-start justify-between">
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  TÀI KHOẢN BỊ KHÓA
                </div>
                <div className="text-2xl font-black text-rose-600 font-display tracking-tight mb-1">
                  {lockedUsersCount}
                </div>
                <div className="text-xs text-rose-500 font-semibold flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Bị đình chỉ quyền đăng nhập</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center">
                <UserX className="w-5 h-5" />
              </div>
            </div>

            {/* Card 4: Quản trị viên (ADMIN) */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-start justify-between">
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  QUẢN TRỊ VIÊN (ADMIN)
                </div>
                <div className="text-2xl font-black text-indigo-600 font-display tracking-tight mb-1">
                  {adminUsersCount}
                </div>
                <div className="text-xs text-indigo-600 font-bold flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Toàn quyền quản trị hệ thống</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
                <KeyRound className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Thanh Bộ Lọc & Tab Trạng Thái */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              {/* Nút Tab Trạng Thái */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'ALL', label: 'Tất cả tài khoản', count: totalUsers },
                  { id: 'ACTIVE', label: 'Đang hoạt động', count: activeUsersCount },
                  { id: 'LOCKED', label: 'Bị khóa', count: lockedUsersCount },
                  { id: 'ADMIN', label: 'Quản trị viên', count: adminUsersCount },
                  { id: 'USER', label: 'Khách hàng', count: standardUsersCount },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setStatusTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      statusTab === tab.id
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded-md ${
                        statusTab === tab.id
                          ? 'bg-slate-700 text-slate-200'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Hàng Tìm Kiếm & Các Bộ Lọc Chi Tiết */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              {/* Ô Tìm Kiếm */}
              <div className="md:col-span-5 relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm theo tên, email, số điện thoại..."
                  className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-800 pl-9 pr-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all placeholder-slate-400"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>

              {/* Lọc Vai Trò */}
              <div className="md:col-span-3">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-700 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
                >
                  <option value="ALL">Vai trò: Tất cả</option>
                  <option value="ADMIN">Quản trị viên (ADMIN)</option>
                  <option value="USER">Khách hàng (USER)</option>
                </select>
              </div>

              {/* Lọc Trạng Thái Khóa */}
              <div className="md:col-span-2">
                <select
                  value={lockFilter}
                  onChange={(e) => setLockFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-700 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
                >
                  <option value="ALL">Trạng thái: Tất cả</option>
                  <option value="UNLOCKED">Bình thường</option>
                  <option value="LOCKED">Đang bị khóa</option>
                </select>
              </div>

              {/* Sắp Xếp */}
              <div className="md:col-span-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-700 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white"
                >
                  <option value="newest">Ngày tạo: Mới nhất</option>
                  <option value="oldest">Ngày tạo: Cũ nhất</option>
                  <option value="last-login">Đăng nhập gần nhất</option>
                  <option value="name-asc">Họ tên: A → Z</option>
                </select>
              </div>
            </div>

            {/* BẢNG DANH SÁCH TÀI KHOẢN */}
            <div className="overflow-x-auto pt-2">
              <table className="w-full text-left text-sm text-slate-600 border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Tài Khoản & Người Dùng</th>
                    <th className="py-3.5 px-4">Số Điện Thoại / Địa Chỉ</th>
                    <th className="py-3.5 px-4 text-center">Vai Trò (Role)</th>
                    <th className="py-3.5 px-4 text-center">Quyền Truy Cập</th>
                    <th className="py-3.5 px-4 text-center">Xác Thực</th>
                    <th className="py-3.5 px-4">Đăng Nhập Cuối</th>
                    <th className="py-3.5 px-4 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading && users.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-12 text-center text-slate-400">
                        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
                        <span>Đang tải danh sách tài khoản từ máy chủ...</span>
                      </td>
                    </tr>
                  ) : paginatedUsers.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-12 text-center text-slate-400">
                        <Users className="w-10 h-10 mx-auto mb-2 text-slate-300 stroke-[1.5]" />
                        <div className="text-base font-bold text-slate-700">Không tìm thấy tài khoản nào</div>
                        <div className="text-xs text-slate-400 mt-1">
                          Vui lòng kiểm tra lại từ khóa tìm kiếm hoặc điều kiện lọc.
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedUsers.map((item) => {
                      const isSelf = item.id === currentAdmin?.id;
                      const isLocked = item.locked === true;
                      const initials = item.fullName
                        ? item.fullName
                            .split(' ')
                            .filter(Boolean)
                            .map((w) => w[0])
                            .slice(-2)
                            .join('')
                            .toUpperCase()
                        : item.email.slice(0, 2).toUpperCase();

                      return (
                        <tr
                          key={item.id}
                          className={`hover:bg-slate-50/80 transition-colors ${
                            isLocked ? 'bg-rose-50/30' : ''
                          }`}
                        >
                          {/* 1. Tài Khoản & Người Dùng */}
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 shadow-sm ${
                                  item.role === 'ADMIN'
                                    ? 'bg-gradient-to-tr from-indigo-600 to-blue-600 text-white'
                                    : isLocked
                                    ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                                }`}
                              >
                                {initials}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-extrabold text-slate-900 text-sm hover:text-blue-600 cursor-pointer">
                                    {item.fullName || 'Chưa đặt họ tên'}
                                  </span>
                                  {isSelf && (
                                    <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                                      CHÍNH BẠN
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                                  <Mail className="w-3 h-3 text-slate-400" />
                                  <span className="truncate">{item.email}</span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* 2. Số Điện Thoại / Địa Chỉ */}
                          <td className="py-4 px-4 text-xs">
                            <div className="font-semibold text-slate-700">
                              {item.phone || <span className="text-slate-400 italic">Chưa cập nhật SĐT</span>}
                            </div>
                            <div className="text-slate-400 truncate max-w-[180px] mt-0.5">
                              {item.address || <span className="text-slate-300 italic">Chưa có địa chỉ</span>}
                            </div>
                          </td>

                          {/* 3. Vai Trò (Role) */}
                          <td className="py-4 px-4 text-center">
                            {item.role === 'ADMIN' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-indigo-50 text-indigo-700 border border-indigo-200">
                                <Shield className="w-3 h-3" />
                                ADMIN
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                USER
                              </span>
                            )}
                          </td>

                          {/* 4. Trạng Thái Khóa (Quyền Truy Cập) */}
                          <td className="py-4 px-4 text-center">
                            {isLocked ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700 border border-rose-200 animate-pulse">
                                <Lock className="w-3.5 h-3.5" />
                                ĐÃ BỊ KHÓA
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                HOẠT ĐỘNG
                              </span>
                            )}
                          </td>

                          {/* 5. Trạng Thái Xác Thực */}
                          <td className="py-4 px-4 text-center text-xs">
                            {item.status === 'ACTIVE' && (
                              <span className="font-bold text-emerald-600">Đã kích hoạt</span>
                            )}
                            {item.status === 'PENDING_VERIFICATION' && (
                              <span className="font-bold text-amber-600">Chờ xác thực OTP</span>
                            )}
                            {item.status === 'INACTIVE' && (
                              <span className="font-bold text-slate-400">Tạm ngưng</span>
                            )}
                          </td>

                          {/* 6. Đăng Nhập Cuối */}
                          <td className="py-4 px-4 text-xs text-slate-500">
                            <div className="flex items-center gap-1.5 font-medium">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <span>{formatDateTime(item.lastLogin)}</span>
                            </div>
                          </td>

                          {/* 7. Thao Tác Hành Động */}
                          <td className="py-4 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Nút Xem Chi Tiết */}
                              <button
                                onClick={() => setDetailModal({ isOpen: true, user: item })}
                                className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                title="Xem hồ sơ chi tiết"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              {/* Nút Đổi Vai Trò (Chỉ khi không phải chính mình) */}
                              {!isSelf && (
                                <button
                                  onClick={() => handleOpenRoleModal(item)}
                                  className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                  title={`Chuyển sang vai trò ${item.role === 'ADMIN' ? 'USER' : 'ADMIN'}`}
                                >
                                  <KeyRound className="w-4 h-4" />
                                </button>
                              )}

                              {/* NÚT KHÓA / MỞ KHÓA TÀI KHOẢN (CHỨC NĂNG CHÍNH) */}
                              {isSelf ? (
                                <span
                                  className="p-2 text-slate-300 cursor-not-allowed"
                                  title="Không thể tự khóa tài khoản của bạn"
                                >
                                  <Lock className="w-4 h-4" />
                                </span>
                              ) : isLocked ? (
                                <button
                                  onClick={() => handleOpenLockModal(item)}
                                  disabled={actionLoadingId === item.id}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                                  title="Mở khóa tài khoản này"
                                >
                                  <Unlock className="w-3.5 h-3.5" />
                                  <span>Mở Khóa</span>
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleOpenLockModal(item)}
                                  disabled={actionLoadingId === item.id}
                                  className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                                  title="Khóa tài khoản này ngay lập tức"
                                >
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>Khóa Lại</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Phân Trang (8 Tài Khoản Trên 1 Trang) */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <span>
                  Hiển thị{' '}
                  <strong className="text-slate-800">
                    {filteredUsers.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}
                  </strong>{' '}
                  đến{' '}
                  <strong className="text-slate-800">
                    {Math.min(currentPage * pageSize, filteredUsers.length)}
                  </strong>{' '}
                  trong tổng số <strong className="text-slate-800">{filteredUsers.length}</strong> tài khoản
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

          {/* 3 Thẻ Hướng Dẫn & Tiêu Chuẩn Bảo Mật Dưới Bảng */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-0.5">Thu Hồi Token Tức Thì</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Khi khóa tài khoản, toàn bộ JWT token và phiên đăng nhập hiện hữu của người dùng sẽ bị vô hiệu hóa ngay lập tức.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-0.5">Bảo Vệ Tài Khoản Quản Trị</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Hệ thống tự động ngăn chặn việc tự khóa tài khoản quản trị đang đăng nhập nhằm đảm bảo an toàn truy cập máy chủ.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-0.5">Phân Quyền Vai Trò (RBAC)</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Quản trị viên có toàn quyền nâng cấp khách hàng thành Quản Trị Viên hoặc hạ cấp về Người Dùng chỉ với 1 cú nhấp.
                </p>
              </div>
            </div>
          </div>

          {/* Chân Trang */}
          <footer className="pt-6 border-t border-slate-200/80 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              Hệ Thống Quản Trị ApexSport • Phiên bản 4.18.2 •{' '}
              <span className="text-emerald-600 font-bold">Bảo Mật Máy Chủ #8921-a</span>
            </div>
            <div className="flex items-center gap-6">
              <button
                onClick={() => fetchUsers(true)}
                className="hover:text-blue-600 transition-colors"
              >
                Đồng Bộ Quyền Hạn
              </button>
              <a href="#privacy" className="hover:text-blue-600 transition-colors">
                Chính Sách Kiểm Soát Truy Cập
              </a>
            </div>
          </footer>
        </main>
      </div>

      {/* ========================================================= */}
      {/* MODAL 1: XÁC NHẬN KHÓA / MỞ KHÓA TÀI KHOẢN                */}
      {/* ========================================================= */}
      {lockModal.isOpen && lockModal.user && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                    lockModal.targetLocked
                      ? 'bg-rose-50 text-rose-600 border border-rose-200'
                      : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                  }`}
                >
                  {lockModal.targetLocked ? (
                    <Lock className="w-6 h-6" />
                  ) : (
                    <Unlock className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 font-display">
                    {lockModal.targetLocked ? 'Xác Nhận Khóa Tài Khoản' : 'Xác Nhận Mở Khóa Tài Khoản'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Hành động sẽ có hiệu lực ngay lập tức
                  </p>
                </div>
              </div>
              <button
                onClick={() =>
                  setLockModal({ isOpen: false, user: null, targetLocked: false, reason: '' })
                }
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-xs font-bold uppercase">Người Dùng:</span>
                <span className="font-bold text-slate-900">{lockModal.user.fullName || 'Chưa cập nhật'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-xs font-bold uppercase">Email:</span>
                <span className="font-mono font-semibold text-slate-700">{lockModal.user.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-xs font-bold uppercase">Vai Trò:</span>
                <span className="font-bold text-indigo-600">{lockModal.user.role}</span>
              </div>
            </div>

            {lockModal.targetLocked ? (
              <div className="p-3.5 bg-rose-50 rounded-2xl border border-rose-100 text-xs text-rose-700 space-y-1 leading-relaxed">
                <div className="font-bold flex items-center gap-1.5 text-rose-800">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>Cảnh báo an toàn:</span>
                </div>
                <p>
                  • Người dùng sẽ bị <strong>ngắt kết nối ngay lập tức</strong> và không thể đăng nhập lại vào hệ thống.
                </p>
                <p>• Mọi mã OTP xác thực đang hoạt động của người dùng sẽ bị xóa bỏ.</p>
              </div>
            ) : (
              <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-100 text-xs text-emerald-700 space-y-1 leading-relaxed">
                <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Thông báo mở khóa:</span>
                </div>
                <p>• Người dùng sẽ được khôi phục quyền đăng nhập và thực hiện giao dịch mua sắm bình thường.</p>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  setLockModal({ isOpen: false, user: null, targetLocked: false, reason: '' })
                }
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors"
              >
                Hủy Bỏ
              </button>
              <button
                type="button"
                onClick={handleExecuteLockToggle}
                disabled={actionLoadingId === lockModal.user.id}
                className={`px-5 py-2.5 rounded-xl text-white font-bold text-sm shadow-md transition-all flex items-center gap-2 ${
                  lockModal.targetLocked
                    ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/25'
                    : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/25'
                }`}
              >
                {actionLoadingId === lockModal.user.id && (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                )}
                <span>{lockModal.targetLocked ? 'Xác Nhận Khóa' : 'Xác Nhận Mở Khóa'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: THAY ĐỔI VAI TRÒ QUẢN TRỊ (ROLE MANAGEMENT)       */}
      {/* ========================================================= */}
      {roleModal.isOpen && roleModal.user && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center">
                  <KeyRound className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 font-display">
                    Thay Đổi Vai Trò Tài Khoản
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Phân quyền truy cập chức năng hệ thống
                  </p>
                </div>
              </div>
              <button
                onClick={() => setRoleModal({ isOpen: false, user: null, targetRole: 'USER' })}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-xs font-bold uppercase">Họ Tên:</span>
                <span className="font-bold text-slate-900">{roleModal.user.fullName || 'Chưa cập nhật'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-xs font-bold uppercase">Email:</span>
                <span className="font-mono font-semibold text-slate-700">{roleModal.user.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-xs font-bold uppercase">Vai Trò Hiện Tại:</span>
                <span className="font-black text-indigo-700">{roleModal.user.role}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-slate-600">
                Chọn Vai Trò Mới Cho Tài Khoản:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRoleModal((prev) => ({ ...prev, targetRole: 'USER' }))}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    roleModal.targetRole === 'USER'
                      ? 'border-blue-600 bg-blue-50/70 text-blue-900 font-bold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="font-bold text-sm">Khách Hàng (USER)</div>
                  <div className="text-xs text-slate-500 mt-1">Chỉ mua sắm & quản lý tài khoản cá nhân</div>
                </button>

                <button
                  type="button"
                  onClick={() => setRoleModal((prev) => ({ ...prev, targetRole: 'ADMIN' }))}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    roleModal.targetRole === 'ADMIN'
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 font-bold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="font-bold text-sm">Quản Trị Viên (ADMIN)</div>
                  <div className="text-xs text-slate-500 mt-1">Toàn quyền cấu hình & quản lý hệ thống</div>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRoleModal({ isOpen: false, user: null, targetRole: 'USER' })}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50"
              >
                Hủy Bỏ
              </button>
              <button
                type="button"
                onClick={handleExecuteRoleChange}
                disabled={actionLoadingId === roleModal.user.id}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 flex items-center gap-2"
              >
                {actionLoadingId === roleModal.user.id && (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                )}
                <span>Lưu Thay Đổi Vai Trò</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: XEM CHI TIẾT HỒ SƠ TÀI KHOẢN                     */}
      {/* ========================================================= */}
      {detailModal.isOpen && detailModal.user && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-blue-500/20">
                  {detailModal.user.fullName
                    ? detailModal.user.fullName
                        .split(' ')
                        .filter(Boolean)
                        .map((w) => w[0])
                        .slice(-2)
                        .join('')
                        .toUpperCase()
                    : detailModal.user.email.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 font-display">
                    {detailModal.user.fullName || 'Chưa đặt họ tên'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono">{detailModal.user.email}</p>
                </div>
              </div>
              <button
                onClick={() => setDetailModal({ isOpen: false, user: null })}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-xs font-bold uppercase text-slate-400 block mb-1">Mã Tài Khoản:</span>
                <span className="font-mono text-xs font-semibold text-slate-700 select-all block truncate">
                  {detailModal.user.id}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-xs font-bold uppercase text-slate-400 block mb-1">Vai Trò:</span>
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-black ${
                    detailModal.user.role === 'ADMIN'
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {detailModal.user.role}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-xs font-bold uppercase text-slate-400 block mb-1">Quyền Truy Cập:</span>
                {detailModal.user.locked ? (
                  <span className="text-xs font-black text-rose-600 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" /> BỊ KHÓA
                  </span>
                ) : (
                  <span className="text-xs font-black text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> BÌNH THƯỜNG
                  </span>
                )}
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-xs font-bold uppercase text-slate-400 block mb-1">Số Điện Thoại:</span>
                <span className="font-semibold text-slate-800">
                  {detailModal.user.phone || 'Chưa cập nhật'}
                </span>
              </div>

              <div className="col-span-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-xs font-bold uppercase text-slate-400 block mb-1">Địa Chỉ:</span>
                <span className="text-slate-700">
                  {detailModal.user.address || 'Chưa thiết lập địa chỉ giao nhận'}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-xs font-bold uppercase text-slate-400 block mb-1">Ngày Đăng Ký:</span>
                <span className="text-xs text-slate-600 font-medium">
                  {formatDateTime(detailModal.user.createdAt)}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-xs font-bold uppercase text-slate-400 block mb-1">Đăng Nhập Gần Nhất:</span>
                <span className="text-xs text-slate-600 font-medium">
                  {formatDateTime(detailModal.user.lastLogin)}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setDetailModal({ isOpen: false, user: null })}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

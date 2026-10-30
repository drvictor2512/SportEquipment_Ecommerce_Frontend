import React, { useState } from 'react';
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
  TrendingUp,
  FileText,
  DollarSign,
  Box,
  Wallet,
  ArrowRight,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  HelpCircle,
  Activity,
  Layers,
  Award,
  CircleDollarSign,
  Database
} from 'lucide-react';

export default function AdminDashboardPage({ onNavigate }) {
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [timeFilter, setTimeFilter] = useState('7days'); // '7days' | '30days' | 'thisMonth'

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
<<<<<<< HEAD
          <nav className="space-y-1">
            {menuItems.filter((item) => ['dashboard', 'products', 'categories', 'reviews'].includes(item.id)).map((item) => {
=======
          <nav className="space-y-1.5">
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
            <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-slate-50 border border-slate-200/70 hover:bg-slate-100/60 transition-colors text-sm">
              <div className="flex items-center gap-2.5 text-slate-700 font-semibold">
                <Database className="w-4.5 h-4.5 text-blue-600" />
                <span>Cụm Máy Chủ Trung Tâm</span>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
            </div>
          </div>
        </div>
      </aside>

      {/* 2. KHU VỰC NỘI DUNG CHÍNH (MAIN DASHBOARD) */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 sticky top-0 z-20">
          {/* Ô Tìm Kiếm */}
          <div className="relative w-96">
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm, đơn hàng, nhật ký hệ thống..."
              className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-700 pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all placeholder-slate-400"
            />
            <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          {/* Trạng Thái Hệ Thống & Người Dùng */}
          <div className="flex items-center gap-5">
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Hệ Thống Hoạt Động Bình Thường
            </div>

            {/* Chuông Thông Báo */}
            <button className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors">
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
            </button>

            {/* Thông Tin Quản Trị Viên */}
            <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
              <div className="w-9 h-9 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 font-bold text-sm">
                QT
              </div>
              <div>
                <div className="text-sm font-bold text-slate-800 leading-tight">Quản Trị Viên Hệ Thống</div>
                <div className="text-xs font-extrabold text-blue-600">QUẢN TRỊ VIÊN</div>
              </div>
            </div>
          </div>
        </header>

        {/* Thân Nội Dung */}
        <main className="p-8 space-y-6">
          {/* Tiêu Đề & Bộ Lọc Thời Gian */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-blue-600 tracking-wider uppercase flex items-center gap-2 mb-1">
                <span>ĐIỀU HÀNH HỆ THỐNG</span>
                <span>•</span>
                <span>DỮ LIỆU THỜI GIAN THỰC</span>
              </div>
              <h1 className="text-2xl font-black text-slate-900 font-display tracking-tight">
                Trung Tâm Điều Hành Hiệu Suất
              </h1>
            </div>

            {/* Nút Bộ Lọc & Xuất Dữ Liệu */}
            <div className="flex items-center gap-3">
              <div className="flex bg-white border border-slate-200 p-1 rounded-xl shadow-sm text-sm font-semibold text-slate-600">
                <button
                  onClick={() => setTimeFilter('7days')}
                  className={`px-3.5 py-1.5 rounded-lg transition-all ${
                    timeFilter === '7days' ? 'bg-slate-100 font-bold text-slate-900' : 'hover:text-slate-900'
                  }`}
                >
                  7 Ngày Qua
                </button>
                <button
                  onClick={() => setTimeFilter('30days')}
                  className={`px-3.5 py-1.5 rounded-lg transition-all ${
                    timeFilter === '30days' ? 'bg-slate-100 font-bold text-slate-900' : 'hover:text-slate-900'
                  }`}
                >
                  30 Ngày Qua
                </button>
                <button
                  onClick={() => setTimeFilter('thisMonth')}
                  className={`px-3.5 py-1.5 rounded-lg transition-all ${
                    timeFilter === 'thisMonth' ? 'bg-slate-100 font-bold text-slate-900' : 'hover:text-slate-900'
                  }`}
                >
                  Tháng Này
                </button>
              </div>

              <button className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl flex items-center gap-2 shadow-sm shadow-blue-500/20 transition-colors">
                <Download className="w-4 h-4" />
                Xuất Báo Cáo
              </button>
            </div>
          </div>

          {/* 4 THẺ THỐNG KÊ CHÍNH (KPI CARDS) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: SỐ ĐƠN HÀNG ĐÃ TẠO */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  SỐ ĐƠN HÀNG ĐÃ TẠO
                </span>
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                  <FileText className="w-4.5 h-4.5" />
                </div>
              </div>

              <div>
                <div className="text-2xl font-black text-slate-900 font-display tracking-tight mb-1.5">
                  1,482
                </div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-bold">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>+12.4%</span>
                  <span className="text-slate-400 font-normal">so với chu kỳ trước</span>
                </div>
              </div>
            </div>

            {/* Card 2: DOANH THU */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  DOANH THU
                </span>
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                  <DollarSign className="w-4.5 h-4.5" />
                </div>
              </div>

              <div>
                <div className="text-2xl font-black text-slate-900 font-display tracking-tight mb-1.5">
                  $284,950.00
                </div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-bold">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>+8.1%</span>
                  <span className="text-slate-400 font-normal">tổng doanh số bán</span>
                </div>
              </div>
            </div>

            {/* Card 3: TỔNG SẢN PHẨM */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  TỔNG SẢN PHẨM
                </span>
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                  <Box className="w-4.5 h-4.5" />
                </div>
              </div>

              <div>
                <div className="flex items-baseline gap-1.5 mb-1.5">
                  <span className="text-2xl font-black text-slate-900 font-display tracking-tight">
                    3,890
                  </span>
                  <span className="text-xs font-semibold text-slate-400">sản phẩm</span>
                </div>
                <div className="text-xs text-slate-500 font-medium">
                  <strong className="text-slate-700">2.62</strong> sản phẩm / đơn trung bình
                </div>
              </div>
            </div>

            {/* Card 4: DOANH THU THUẦN SẢN PHẨM */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  DOANH THU THUẦN SẢN PHẨM
                </span>
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                  <Wallet className="w-4.5 h-4.5" />
                </div>
              </div>

              <div>
                <div className="text-2xl font-black text-slate-900 font-display tracking-tight mb-1.5">
                  $266,530.00
                </div>
                <div className="text-xs text-slate-500 font-medium">
                  Doanh thu sản phẩm sau khuyến mãi
                </div>
              </div>
            </div>
          </div>

          {/* BIỂU ĐỒ & TIẾN TRÌNH TRẠNG THÁI */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* CỘT TRÁI: KHU VỰC BIỂU ĐỒ */}
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div>
                {/* Header Biểu Đồ */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 font-display">
                      Xu Hướng Doanh Số Hàng Ngày
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Đồng bộ hóa doanh thu hàng ngày theo chu kỳ giao dịch thực tế
                    </p>
                  </div>

                  {/* Chú Thích */}
                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                      <span>DOANH THU ($)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
                      <span>SỐ ĐƠN HÀNG</span>
                    </div>
                  </div>
                </div>

                {/* Khoảng Trống Dành Cho Biểu Đồ */}
                <div className="h-72 w-full rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center text-center p-6 my-4 transition-all hover:bg-slate-50">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 mb-3 shadow-sm">
                    <Activity className="w-6 h-6 animate-pulse" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-700 mb-1">
                    Khu Vực Biểu Đồ Xu Hướng Hàng Ngày
                  </h4>
                  <p className="text-xs text-slate-400 max-w-md">
                    Sẵn sàng tích hợp thư viện biểu đồ hiển thị thời gian thực
                  </p>
                </div>
              </div>

              {/* 3 Chỉ Số Phụ Dưới Biểu Đồ */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    KHỐI LƯỢNG NGÀY CAO NHẤT
                  </div>
                  <div className="text-lg font-black text-slate-900 font-display mt-0.5">
                    $54,820.00
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">Thứ Sáu 14 • 285 đơn</div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    TỶ LỆ CHUYỂN ĐỔI
                  </div>
                  <div className="text-lg font-black text-slate-900 font-display mt-0.5">
                    3.82%
                  </div>
                  <div className="text-xs text-emerald-600 font-bold mt-0.5">+0.4% so với trung bình</div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    THỜI GIAN XỬ LÝ XUẤT KHO
                  </div>
                  <div className="text-lg font-black text-slate-900 font-display mt-0.5">
                    4.6 giờ
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">Năng suất đóng gói kho</div>
                </div>
              </div>
            </div>

            {/* CỘT PHẢI: TIẾN TRÌNH TRẠNG THÁI */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-base font-extrabold text-slate-900 font-display">
                    Tiến Trình Đơn Hàng
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-mono font-bold">
                    1,482 TỔNG
                  </span>
                </div>
                <p className="text-xs text-slate-400 mb-4">
                  Phân bổ các giai đoạn thực hiện chu kỳ đơn hàng
                </p>

                {/* Thanh Tiến Độ */}
                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex mb-6">
                  <div style={{ width: '80.6%' }} className="bg-emerald-500" title="Hoàn thành" />
                  <div style={{ width: '9.6%' }} className="bg-blue-600" title="Đã xác nhận" />
                  <div style={{ width: '6.0%' }} className="bg-slate-400" title="Đang giao" />
                  <div style={{ width: '2.2%' }} className="bg-rose-500" title="Đã hủy" />
                  <div style={{ width: '1.6%' }} className="bg-sky-300" title="Chờ xử lý" />
                </div>

                {/* Danh Sách Trạng Thái */}
                <div className="space-y-3.5">
                  {/* HOÀN THÀNH */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      <div>
                        <div className="font-bold text-slate-800 text-sm">HOÀN THÀNH</div>
                        <div className="text-xs text-slate-500">Đã giao & đối soát thành công</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-slate-900 text-sm">1,195</div>
                      <div className="text-xs font-bold text-emerald-600">80.6%</div>
                    </div>
                  </div>

                  {/* ĐÃ XÁC NHẬN */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                      <div>
                        <div className="font-bold text-slate-800 text-sm">ĐÃ XÁC NHẬN</div>
                        <div className="text-xs text-slate-500">Đã thanh toán & giữ hàng trong kho</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-slate-900 text-sm">142</div>
                      <div className="text-xs font-bold text-blue-600">9.6%</div>
                    </div>
                  </div>

                  {/* ĐANG VẬN CHUYỂN */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                      <div>
                        <div className="font-bold text-slate-800 text-sm">ĐANG VẬN CHUYỂN</div>
                        <div className="text-xs text-slate-500">Đơn vị vận chuyển đang phát hàng</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-slate-900 text-sm">89</div>
                      <div className="text-xs font-bold text-slate-500">6.0%</div>
                    </div>
                  </div>

                  {/* ĐÃ HỦY */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      <div>
                        <div className="font-bold text-slate-800 text-sm">ĐÃ HỦY</div>
                        <div className="text-xs text-slate-500">Khách hủy hoặc đơn gian lận</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-slate-900 text-sm">32</div>
                      <div className="text-xs font-bold text-rose-500">2.2%</div>
                    </div>
                  </div>

                  {/* CHỜ XỬ LÝ */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-300" />
                      <div>
                        <div className="font-bold text-slate-800 text-sm">CHỜ XỬ LÝ</div>
                        <div className="text-xs text-slate-500">Đang chờ xác thực từ cổng thanh toán</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-slate-900 text-sm">24</div>
                      <div className="text-xs font-bold text-slate-400">1.6%</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Xem Chi Tiết */}
              <button className="w-full mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors">
                <span>Xem chi tiết tiến trình đơn hàng</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3 THẺ CHỈ SỐ VẬN HÀNH DƯỚI */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    MỤC TIÊU VẬN CHUYỂN
                  </span>
                  <Truck className="w-4.5 h-4.5 text-blue-600" />
                </div>
                <div className="text-2xl font-black text-slate-900 font-display">
                  98.4% Đạt Chuẩn
                </div>
                <p className="text-sm text-slate-500 mt-1">
                  Đơn hàng được xuất kho trong khung giờ cam kết tiêu chuẩn 6 tiếng.
                </p>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-4">
                <div className="bg-blue-600 h-full rounded-full" style={{ width: '98.4%' }} />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    HIỆU QUẢ KHUYẾN MÃI
                  </span>
                  <Award className="w-4.5 h-4.5 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-slate-900 font-display">
                  1 : 14.47 Doanh Thu
                </div>
                <p className="text-sm text-slate-500 mt-1">
                  Mỗi $1.00 chi phí phiếu giảm giá tạo ra $14.47 doanh thu thực tế.
                </p>
              </div>
              <div className="text-xs text-emerald-600 font-bold flex items-center gap-1.5 mt-4">
                <CheckCircle2 className="w-4 h-4" />
                Đạt ngưỡng hiệu suất chiến dịch tối ưu
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    CHI PHÍ VẬN CHUYỂN TRỢ GIÁ
                  </span>
                  <CircleDollarSign className="w-4.5 h-4.5 text-purple-600" />
                </div>
                <div className="text-2xl font-black text-slate-900 font-display">
                  $2.86 / Đơn Vị
                </div>
                <p className="text-sm text-slate-500 mt-1">
                  Chi phí vận chuyển trung bình phân bổ trên mọi tuyến đường giao hàng.
                </p>
              </div>
              <div className="text-xs text-emerald-600 font-bold flex items-center gap-1.5 mt-4">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Cổng vận chuyển: 100% Sẵn Sàng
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
    </div>
  );
}

import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProductDetailPage from "./pages/ProductDetailPage/ProductDetailPage";
import ProductCatalogPage from "./pages/ProductCatalogPage/ProductCatalogPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import VerifyOtpPage from "./pages/VerifyOtp";
import HomePage from "./pages/HomePage";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { Route, Routes } from "react-router-dom";
import { Home } from "lucide-react";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/catalog" replace />} />
        <Route path="/catalog" element={<ProductCatalogPage />} />
        <Route path="/products" element={<ProductCatalogPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="*" element={<Navigate to="/catalog" replace />} />
      </Routes>
      <Header />

      <main>
        <Routes>
          <Route path="/" element={<HomePage />}></Route>
          <Route path="/login" element={<LoginPage />}></Route>
          <Route path="/register" element={<RegisterPage />}></Route>
          <Route path="/register/verify" element={<VerifyOtpPage />}></Route>
        </Routes>
      </main>

      <Footer />
    </BrowserRouter>
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Thanh chọn nhanh 3 màn hình Quản Trị Admin */}
      <div className="bg-slate-900 border-b border-slate-800 text-white px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-extrabold uppercase tracking-wider text-slate-300">
            Hệ Thống Quản Trị ApexSport:
          </span>
        </div>

        {/* 3 Màn hình Admin */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setCurrentPage('dashboard')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all ${
              currentPage === 'dashboard'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            1. Bảng Điều Khiển
          </button>
          <button
            onClick={() => setCurrentPage('products')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all ${
              currentPage === 'products'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            2. Quản Lý Sản Phẩm
          </button>
          <button
            onClick={() => setCurrentPage('categories')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all ${
              currentPage === 'categories'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            3. Quản Lý Danh Mục
          </button>
        </div>

        {/* Trạng thái xác thực Token Admin */}
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <div className="flex items-center gap-2 bg-emerald-950/80 border border-emerald-800/80 px-3 py-1 rounded-lg">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span className="text-emerald-300 font-semibold">Admin: admin@apexsport.com</span>
              <button
                onClick={handleLogout}
                className="ml-2 text-slate-400 hover:text-red-400 font-medium underline text-[11px]"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={handleQuickLogin}
                disabled={authLoading}
                className="px-3 py-1.5 rounded-lg font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[16px]">lock_open</span>
                {authLoading ? 'Đang xác thực...' : 'Đăng nhập Quản Trị Viên (1 chạm)'}
              </button>
            </div>
          )}
        </div>
      </div>

      {loginMessage && (
        <div className="bg-blue-600 text-white px-4 py-2 text-center text-xs font-semibold shadow-md">
          {loginMessage}
        </div>
      )}

      {currentPage === 'dashboard' && <AdminDashboardPage onNavigate={handleNavigate} />}
      {currentPage === 'products' && <AdminProductManagementPage onNavigate={handleNavigate} />}
      {currentPage === 'categories' && <AdminCategoryManagementPage onNavigate={handleNavigate} />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

import { useState } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './auth/useAuth';
import HomePage from './pages/HomePage/HomePage';
import LoginPage from './pages/AuthPage/LoginPage';
import RegisterPage from './pages/AuthPage/RegisterPage';
import VerifyOtpPage from './pages/AuthPage/VerifyOtp';
import ForgotPasswordPage from './pages/AuthPage/ForgotPasswordPage';
import ProductCatalogPage from './pages/ProductCatalogPage/ProductCatalogPage';
import ProductDetailPage from './pages/ProductDetailPage/ProductDetailPage';
import AdminDashboardPage from './components/pages/AdminDashboardPage/AdminDashboardPage';
import AdminProductManagementPage from './components/pages/AdminProductManagementPage/AdminProductManagementPage';
import AdminCategoryManagementPage from './components/pages/AdminCategoryManagementPage/AdminCategoryManagementPage';
import AdminCouponManagementPage from './components/pages/AdminCouponManagementPage/AdminCouponManagementPage';
import AdminAccountAccessPage from './components/pages/AdminAccountAccessPage/AdminAccountAccessPage';
import Header from './components/Header';
import Footer from './components/Footer';
import CartPage from './pages/CartPage/CartPage';

function StoreLayout() {
  return <><Header /><Outlet /><Footer /></>;
}

function ProtectedRoute({ adminOnly = false }) {
  const { user, loading, error, reloadSession } = useAuth();
  const location = useLocation();
  if (loading) return <p className="p-12 text-center" role="status">Đang kiểm tra phiên đăng nhập...</p>;
  if (error) return <div className="p-12 text-center" role="alert"><p>{error}</p><button onClick={reloadSession} className="mt-4 text-blue-600">Thử lại</button></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/forbidden" replace />;
  return <Outlet />;
}

function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-12 text-center">Đang kiểm tra phiên đăng nhập...</p>;
  return user ? <Navigate to={user.role === 'ADMIN' ? '/admin' : '/'} replace /> : <Outlet />;
}

function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [error, setError] = useState('');
  const handleLogout = async () => {
    try { await signOut(); navigate('/login', { replace: true }); }
    catch { setError('Đã đăng xuất trên trình duyệt này. Không thể xác nhận thu hồi phiên trên máy chủ.'); }
  };
  return <>{pathname !== '/admin/reviews' && <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 px-6 py-3 text-sm text-white">
    <Link to="/">← Về cửa hàng</Link><span>Quản trị viên: {user.fullName || user.email}</span>
    <button onClick={handleLogout}>Đăng xuất</button>{error && <p role="alert">{error}</p>}
  </div>}<Outlet /></>;
}

function AdminPage({ page: Page }) {
  const navigate = useNavigate();
  return <Page onNavigate={(id) => navigate(id === 'dashboard' ? '/admin' : `/admin/${id}`)} />;
}

function MessagePage({ title, children }) {
  return <main className="mx-auto max-w-2xl px-6 py-20 text-center"><h1 className="mb-4 text-3xl font-bold">{title}</h1><p>{children}</p><Link className="mt-6 inline-block text-blue-600" to="/">Về trang chủ</Link></main>;
}

export default function App() {
  return <Routes>
    <Route element={<StoreLayout />}>
      <Route index element={<HomePage />} />
      <Route path="cart" element={<CartPage />} />
      <Route element={<GuestRoute />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="register/verify" element={<VerifyOtpPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
      </Route>
      <Route path="forbidden" element={<MessagePage title="Bạn không có quyền truy cập">Trang này chỉ dành cho quản trị viên.</MessagePage>} />
      <Route path="*" element={<MessagePage title="Không tìm thấy trang">Đường dẫn không tồn tại.</MessagePage>} />
    </Route>

    <Route path="catalog" element={<ProductCatalogPage />} />
    <Route path="products" element={<ProductCatalogPage />} />
    <Route path="categories" element={<Navigate to="/catalog#categories" replace />} />
    <Route path="product/:id" element={<ProductDetailPage />} />
    <Route path="products/:id" element={<ProductDetailPage />} />
    <Route element={<ProtectedRoute adminOnly />}>
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<AdminPage page={AdminDashboardPage} />} />
        <Route path="dashboard" element={<Navigate to="/admin" replace />} />
        <Route path="products" element={<AdminPage page={AdminProductManagementPage} />} />
        <Route path="categories" element={<AdminPage page={AdminCategoryManagementPage} />} />
        <Route path="coupons" element={<AdminPage page={AdminCouponManagementPage} />} />
        <Route path="access" element={<AdminPage page={AdminAccountAccessPage} />} />
        <Route path="accounts" element={<AdminPage page={AdminAccountAccessPage} />} />
      </Route>
    </Route>
  </Routes>;
}

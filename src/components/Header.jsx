import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { getCategoryLabel } from '../utils/categoryLabels';

export default function Header({ categories = [], selectedCategoryId = '', searchValue = '', onSearchChange, onSearchClear, onSearchSubmit, onCategorySelect }) {
  const [localSearch, setLocalSearch] = useState('');
  const [logoutError, setLogoutError] = useState('');
  const { user, isAdmin, loading, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const value = onSearchChange ? searchValue : localSearch;
  const handleSubmit = (event) => {
    event.preventDefault();
    if (onSearchSubmit) return onSearchSubmit(event);
    navigate(value.trim() ? `/catalog?search=${encodeURIComponent(value.trim())}` : '/catalog');
  };
  const handleLogout = async () => {
    try { await signOut(); navigate('/login'); }
    catch { setLogoutError('Đã đăng xuất trên trình duyệt này. Không thể xác nhận thu hồi phiên trên máy chủ.'); }
  };
  return <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
    <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-4 px-4 py-3 sm:px-6">
      <Link to="/" aria-label="Trang chủ ApexSport" className="text-xl font-black tracking-tight text-slate-900"><span className="mr-2 text-blue-600">●</span>APEXSPORT</Link>
      <form onSubmit={handleSubmit} className="flex min-w-48 flex-1 gap-2">
        <input type="search" value={value} onChange={(event) => onSearchChange ? onSearchChange(event) : setLocalSearch(event.target.value)} placeholder="Tìm sản phẩm, giày, quần áo thể thao..." aria-label="Tìm sản phẩm" className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
        {value && <button type="button" aria-label="Xóa tìm kiếm" onClick={() => onSearchClear ? onSearchClear() : setLocalSearch('')}>×</button>}
        <button type="submit" className="rounded-lg bg-blue-600 px-3 text-sm text-white">Tìm kiếm</button>
      </form>
      <nav className="flex flex-wrap items-center gap-4 text-sm font-semibold text-slate-600">
        <Link to="/" className={location.pathname === '/' ? 'text-blue-600' : ''}>Trang chủ</Link>
        <Link to="/catalog">Sản phẩm</Link>
        <Link to="/catalog#categories">Danh mục</Link>
        {isAdmin && <Link to="/admin" className="text-blue-600">Quản trị</Link>}
      </nav>
      {!loading && (user ? <div className="flex items-center gap-3 text-sm"><span className="max-w-44 truncate" title={user.email}>{user.fullName || user.email}</span><button onClick={handleLogout} className="text-red-600">Đăng xuất</button></div> : <div className="flex gap-3 text-sm font-semibold"><Link to="/login">Đăng nhập</Link><Link to="/register" className="text-blue-600">Đăng ký</Link></div>)}
    </div>
    {categories.length > 0 && <nav id="categories" aria-label="Danh mục sản phẩm" className="border-t border-slate-100"><div className="mx-auto flex max-w-[1400px] gap-6 overflow-x-auto px-6 py-2 text-sm">
      {categories.map((category) => <button key={category.id} onClick={() => onCategorySelect ? onCategorySelect(category.id) : navigate(`/catalog?categoryId=${encodeURIComponent(category.id)}`)} className={`shrink-0 ${String(category.id) === String(selectedCategoryId) ? 'font-bold text-blue-600' : 'text-slate-600'}`}>{getCategoryLabel(category.name)}</button>)}
    </div></nav>}
    {logoutError && <p role="alert" className="px-6 py-2 text-sm text-red-600">{logoutError}</p>}
  </header>;
}

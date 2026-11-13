import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { getCategoryLabel } from '../utils/categoryLabels';
import { Handbag, User } from 'lucide-react';
import DefaultUserAvatar from './DefaultUserAvatar';
import useCartQuantity from './useCartQuantity';

export default function Header({ searchValue = '', onSearchChange, onSearchClear, onSearchSubmit, categories = [], onCategorySelect, selectedCategoryId }) {
  const [localSearch, setLocalSearch] = useState('');
  const [logoutError, setLogoutError] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { user, isAdmin, loading, signOut } = useAuth();
  const cartQuantity = useCartQuantity(user?.id, loading);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const value = onSearchChange ? searchValue : localSearch;

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (onSearchSubmit) return onSearchSubmit(event);
    navigate(value.trim() ? `/catalog?search=${encodeURIComponent(value.trim())}` : '/catalog');
  };

  const handleLogout = async () => {
    setIsDropdownOpen(false);
    try { await signOut(); navigate('/login'); }
    catch { setLogoutError('Đã đăng xuất trên trình duyệt này. Không thể xác nhận thu hồi phiên trên máy chủ.'); }
  };

  return <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
    <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-8 px-4 py-3 sm:px-6">
      <Link to="/" aria-label="Trang chủ ApexSport" className="text-3xl font-black tracking-tight text-slate-900 transition-opacity hover:opacity-80">APEXSPORT</Link>

      <form onSubmit={handleSubmit} className="flex min-w-48 flex-1 gap-2">
        <input
          type="search"
          value={value}
          onChange={(event) => onSearchChange ? onSearchChange(event) : setLocalSearch(event.target.value)}
          placeholder="Tìm sản phẩm, giày, quần áo thể thao..."
          aria-label="Tìm sản phẩm"
          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {value && (
          <button
            type="button"
            aria-label="Xóa tìm kiếm"
            onClick={() => onSearchClear ? onSearchClear() : setLocalSearch('')}
            className="px-2 text-slate-400 transition-colors hover:text-slate-700 font-bold"
          >
            ×
          </button>
        )}
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 text-base font-medium text-white transition-colors hover:bg-blue-700"
        >
          Tìm kiếm
        </button>
      </form>

      {/* Menu Sản phẩm, Danh mục, Quản trị có hiệu ứng hiện ô khi hover */}
      <nav className="flex flex-wrap items-center gap-2 text-base font-semibold text-slate-600">
        <Link to="/catalog" className="rounded-lg px-3 py-1.5 transition-colors hover:bg-slate-100 hover:text-slate-900">Sản phẩm</Link>
        <Link to="/chat" className="rounded-lg px-3 py-1.5 transition-colors hover:bg-blue-50 hover:text-blue-700">AI tư vấn</Link>
        {user && <Link to="/orders" className="rounded-lg px-3 py-1.5 transition-colors hover:bg-slate-100 hover:text-slate-900">Đơn mua</Link>}
        {isAdmin && <Link to="/admin" className="rounded-lg px-3 py-1.5 text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-700">Quản trị</Link>}
      </nav>

      {/* Giỏ hàng */}
      <nav className="flex flex-wrap items-center gap-2 text-base font-semibold text-slate-600">
        <Link to="/cart" aria-label={`Giỏ hàng${cartQuantity > 0 ? `, ${cartQuantity} sản phẩm` : ''}`} className="relative rounded-full p-2 transition-colors hover:bg-slate-100 hover:text-slate-900 flex items-center">
          <Handbag className="w-6 h-6" />
          {cartQuantity > 0 && <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold leading-none text-white ring-2 ring-white">{cartQuantity > 99 ? '99+' : cartQuantity}</span>}
        </Link>
      </nav>

      {/* Phần Đăng nhập, Đăng ký hoặc Icon Profile kèm Dropdown */}
      {!loading && (user ?
        <div className="relative ml-auto" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Tài khoản người dùng"
          >
            <DefaultUserAvatar name={user?.fullName} src={user?.avatar} size="md" />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white shadow-lg border border-slate-200 py-2 z-50">
              <div className="px-4 py-3 border-b border-slate-100">
                <p className="text-s font-bold text-slate-900 truncate">{user.fullName || 'Người dùng'}</p>
                <p className="text-base text-slate-500 truncate mt-0.5">{user.email}</p>
              </div>

              <div className="py-1">
                <Link to="/profile" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-3 text-base text-slate-700 hover:bg-slate-50">Trang cá nhân của tôi</Link>
                <Link to="/orders" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-3 text-base text-slate-700 hover:bg-slate-50">Đơn mua của tôi</Link>
                <Link to="/chat" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-3 text-base text-slate-700 hover:bg-slate-50">Trò chuyện với AI</Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 font-medium"
                >
                  Đăng xuất
                </button>
              </div>
            </div>
          )}
        </div> :
        <div className="flex gap-2 text-base font-semibold ml-auto">
          <Link to="/login" className="rounded-lg px-3 py-1.5 transition-colors hover:bg-slate-100 hover:text-slate-900">Đăng nhập</Link>
          <Link to="/register" className="rounded-lg bg-blue-50 px-3 py-1.5 text-blue-600 transition-colors hover:bg-blue-100 hover:text-blue-700">Đăng ký</Link>
        </div>
      )}
    </div>

    {categories.length > 0 && <nav id="categories" aria-label="Danh mục sản phẩm" className="border-t border-slate-100"><div className="mx-auto flex max-w-[1400px] gap-6 overflow-x-auto px-6 py-2 text-base">
      {categories.map((category) => <button key={category.id} onClick={() => onCategorySelect ? onCategorySelect(category.id) : navigate(`/catalog?categoryId=${encodeURIComponent(category.id)}`)} className={`shrink-0 ${String(category.id) === String(selectedCategoryId) ? 'font-bold text-blue-600' : 'text-slate-600'}`}>{getCategoryLabel(category.name)}</button>)}
    </div>
    </nav>}

    {logoutError && <p role="alert" className="px-6 py-2 text-base text-red-600">{logoutError}</p>}
  </header>;
}

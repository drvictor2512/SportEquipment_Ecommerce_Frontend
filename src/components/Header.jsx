import React, { useState, useEffect, useRef } from "react";
import { Handbag, Heart, User, LogOut, Package, Settings, ChevronDown } from "lucide-react";
import { NavLink } from "react-router-dom";

// Import hàm logout từ authApi
import { logout } from "../api/authApi";

export default function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState({
    fullName: "Athlete User",
    email: "athlete@apexsport.io",
    avatar: ""
  });
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Kiểm tra trạng thái đăng nhập & đọc thông tin user từ localStorage
  useEffect(() => {
    const token = localStorage.getItem("token") || localStorage.getItem("accessToken");
    if (token) {
      setIsLoggedIn(true);

      const savedUser = localStorage.getItem("user");
      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          setUserInfo({
            fullName: parsedUser.fullName || parsedUser.name || "Athlete User",
            email: parsedUser.email || "athlete@apexsport.io",
            avatar: parsedUser.avatar || ""
          });
        } catch (error) {
          console.error("Lỗi khi đọc dữ liệu user:", error);
        }
      }
    }
  }, []);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Xử lý đăng xuất
  const handleLogout = async () => {
    try {
      await logout(); // Gọi API logout & xóa token
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("user"); // Xóa dữ liệu user tạm
      setIsLoggedIn(false);
      setIsDropdownOpen(false);
      window.location.href = "/login"; // Reload và chuyển về trang đăng nhập
    }
  };

  return (
    <header className="w-full bg-white border-b border-[#f0f0f0] sticky top-0 z-50">

      {/* Main header */}
      <div className="h-16 flex items-center px-[22px] gap-6">

        <NavLink
          to="/"
          className="flex items-center gap-3 no-underline text-[#142033] text-[21px] font-bold whitespace-nowrap"
        >
          <span className="w-3 h-3 bg-blue-600 rounded-full inline-block" />
          <span>APEXSPORT</span>
        </NavLink>

        <div className="w-[430px] h-[42px] flex items-center gap-2.5 px-3.5 border border-[#d9deea] rounded-[9px] bg-[#f8f9fc]">
          <span className="text-lg text-slate-400">⌕</span>

          <input
            type="text"
            placeholder="Search technical gear, footwear, carbon apparel..."
            className="w-full border-none outline-none bg-transparent text-sm text-[#333]"
          />
        </div>

        <nav className="ml-auto flex items-center gap-[26px]">
          <NavLink
            to="/products"
            className="text-[#303444] hover:text-blue-600 no-underline text-[15px] font-medium whitespace-nowrap transition-colors"
          >
            Products
          </NavLink>

          <NavLink
            to="/categories"
            className="text-[#303444] hover:text-blue-600 no-underline text-[15px] font-medium whitespace-nowrap transition-colors"
          >
            Categories
          </NavLink>

          <NavLink
            to="/orders"
            className="text-[#303444] hover:text-blue-600 no-underline text-[15px] font-medium whitespace-nowrap transition-colors"
          >
            My Orders
          </NavLink>

          <NavLink
            to="/reviews"
            className="text-[#303444] hover:text-blue-600 no-underline text-[15px] font-medium whitespace-nowrap transition-colors"
          >
            My Reviews
          </NavLink>
        </nav>

        {/* Wishlist */}
        <button className="relative border-none bg-transparent cursor-pointer text-[#303444] hover:text-blue-600 transition-colors">
          <Heart className="w-6 h-6" />
        </button>

        {/* Cart */}
        <button className="relative border-none bg-transparent cursor-pointer text-[#303444] hover:text-blue-600 transition-colors">
          <Handbag className="w-6 h-6" />
        </button>

        {/* Profile Area */}
        <div className="relative" ref={dropdownRef}>
          {isLoggedIn ? (
            /* Khi đã ĐĂNG NHẬP */
            <div>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 border-none bg-transparent cursor-pointer p-1 rounded-full hover:bg-slate-100 transition-colors"
              >
                <img
                  src={userInfo.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80"}
                  alt="Profile"
                  className="w-[34px] h-[34px] rounded-full object-cover border border-slate-200"
                />
                <ChevronDown className={`w-4 h-4 text-slate-600 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900 truncate">{userInfo.fullName}</p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{userInfo.email}</p>
                  </div>

                  <NavLink
                    to="/profile"
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    <span>My Account</span>
                  </NavLink>

                  <NavLink
                    to="/orders"
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                  >
                    <Package className="w-4 h-4 text-slate-400" />
                    <span>Order History</span>
                  </NavLink>

                  <NavLink
                    to="/settings"
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    <span>Settings</span>
                  </NavLink>

                  <div className="border-t border-slate-100 my-1" />

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Khi CHƯA ĐĂNG NHẬP */
            <div className="flex items-center gap-2">
              <NavLink
                to="/login"
                className="text-xs font-bold text-slate-700 hover:text-blue-600 px-3 py-2 rounded-lg transition-colors"
              >
                Sign In
              </NavLink>
              <NavLink
                to="/register"
                className="text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-3.5 py-2 rounded-lg shadow-sm transition-all"
              >
                Register
              </NavLink>
            </div>
          )}
        </div>

      </div>

      {/* Category navigation */}
      <nav className="h-11 flex items-center gap-[34px] px-[21px] border-t border-[#f4f4f4]">
        <NavLink
          to="/running"
          className="text-[#343846] hover:text-blue-600 no-underline text-[13px] font-medium transition-colors"
        >
          Running
        </NavLink>

        <NavLink
          to="/training"
          className="text-[#343846] hover:text-blue-600 no-underline text-[13px] font-medium transition-colors"
        >
          Training
        </NavLink>

        <NavLink
          to="/basketball"
          className="text-[#343846] hover:text-blue-600 no-underline text-[13px] font-medium transition-colors"
        >
          Basketball
        </NavLink>

        <NavLink
          to="/outdoor"
          className="text-[#343846] hover:text-blue-600 no-underline text-[13px] font-medium transition-colors"
        >
          Outdoor
        </NavLink>

        <NavLink
          to="/footwear"
          className="text-[#343846] hover:text-blue-600 no-underline text-[13px] font-medium transition-colors"
        >
          Footwear
        </NavLink>

        <NavLink
          to="/apparel"
          className="text-[#343846] hover:text-blue-600 no-underline text-[13px] font-medium transition-colors"
        >
          Apparel
        </NavLink>
      </nav>

    </header>
  );
} import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getCategoryLabel } from '../utils/categoryLabels';

const FALLBACK_CATEGORIES = ['Running', 'Training', 'Basketball', 'Outdoor', 'Footwear', 'Apparel'];

export default function Header({
  categories = [],
  selectedCategoryId = '',
  searchValue = '',
  onSearchChange,
  onSearchClear,
  onSearchSubmit,
  onCategorySelect,
}) {
  const [localSearch, setLocalSearch] = useState(searchValue);
  const navigate = useNavigate();
  const location = useLocation();
  const value = onSearchChange ? searchValue : localSearch;
  const quickCategories = categories.length > 0
    ? categories.slice(0, 8).map((category) => ({
      id: category.id,
      label: getCategoryLabel(category.name),
    }))
    : FALLBACK_CATEGORIES.map((label) => ({ id: null, label }));

  const handleSubmit = (event) => {
    event.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(event);
      return;
    }

    const search = value.trim();
    navigate(search ? `/catalog?search=${encodeURIComponent(search)}` : '/catalog');
  };

  const handleCategoryClick = (category) => {
    if (category.id && onCategorySelect) {
      onCategorySelect(category.id);
    } else if (category.id) {
      navigate(`/catalog?categoryId=${encodeURIComponent(category.id)}`);
    } else {
      navigate(`/catalog?search=${encodeURIComponent(category.label)}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-4 px-4 sm:px-6">
        <Link to="/catalog" className="flex shrink-0 items-center gap-2" aria-label="ApexSport home">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 text-white">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </span>
          <span className="text-lg font-black tracking-tight text-slate-900">APEXSPORT</span>
        </Link>

        <form onSubmit={handleSubmit} className="relative hidden min-w-40 max-w-md flex-1 md:block">
          <svg className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m21 21-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
          </svg>
          <input
            type="search"
            value={value}
            onChange={(event) => onSearchChange ? onSearchChange(event) : setLocalSearch(event.target.value)}
            placeholder="Search technical gear, footwear, carbon apparel..."
            aria-label="Search products"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-9 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          {value && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchClear ? onSearchClear() : setLocalSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400 hover:text-slate-700"
            >
              ×
            </button>
          )}
        </form>

        <nav className="ml-auto hidden items-center gap-5 text-xs font-semibold text-slate-600 lg:flex">
          <Link to="/catalog" className={`whitespace-nowrap ${location.pathname.startsWith('/catalog') ? 'text-blue-600' : 'hover:text-slate-900'}`}>Products</Link>
          <Link to="/catalog#categories" className="whitespace-nowrap hover:text-slate-900">Categories</Link>
          <a href="#" className="whitespace-nowrap hover:text-slate-900">My Orders</a>
          <a href="#reviews" className="whitespace-nowrap hover:text-slate-900">My Reviews</a>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 lg:ml-0">
          <button type="button" aria-label="Favorites" className="rounded-md p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
            </svg>
          </button>
          <button type="button" aria-label="Shopping bag" className="relative rounded-md p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M6 8h12l1 13H5L6 8Zm3 0V6a3 3 0 0 1 6 0v2" />
            </svg>
            <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-blue-600 px-0.5 text-[9px] font-bold text-white">3</span>
          </button>
          <button type="button" aria-label="Account menu" className="flex items-center gap-1 text-slate-500">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80"
              alt="Account"
              className="h-7 w-7 rounded-full object-cover"
            />
            <svg className="hidden h-3 w-3 sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m7 10 5 5 5-5" />
            </svg>
          </button>
        </div>
      </div>

      <nav id="categories" aria-label="Product categories" className="border-t border-slate-100">
        <div className="mx-auto flex h-9 max-w-[1400px] items-center gap-7 overflow-x-auto px-4 text-[11px] font-medium text-slate-600 sm:px-6">
          {quickCategories.map((category) => (
            <button
              key={category.id ?? category.label}
              type="button"
              onClick={() => handleCategoryClick(category)}
              className={`shrink-0 whitespace-nowrap transition-colors hover:text-blue-600 ${category.id && String(category.id) === String(selectedCategoryId) ? 'font-bold text-blue-600' : ''
                }`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}

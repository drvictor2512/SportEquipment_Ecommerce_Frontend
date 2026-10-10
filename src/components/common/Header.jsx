import React, { useState, useEffect, useRef } from "react";
import { Handbag, Heart, User, LogOut, Package, Settings, ChevronDown } from "lucide-react";
import { NavLink } from "react-router-dom";

// Import hàm logout từ authApi
import { logout } from "../../api/authApi";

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
}
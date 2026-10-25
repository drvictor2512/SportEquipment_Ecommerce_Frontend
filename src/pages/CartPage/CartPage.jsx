import { 
  ShieldCheck, 
  Lock, 
  HelpCircle, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowLeft, 
  MapPin, 
  Phone, 
  User, 
  Truck, 
  Clock, 
  Package, 
  RefreshCcw,
  AlertCircle
} from 'lucide-react';
import {} from '../../utils/guestCart';

import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth';
import {
  getGuestCart,
  updateGuestCartItem,
  removeGuestCartItem
} from '../../utils/guestCart';
import {
  getCart,
  updateCartItem,
  removeCartItem,
} from '../../api/cartApi';

export default function CartPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Lấy giỏ hàng theo trạng thái đăng nhập
  useEffect(() => {
    const loadCart = async () => {
      if (!user) {
        setCartItems(getGuestCart().items);
        return;
      }

      try {
        setLoading(true);

        const response = await getCart();
        const data = response.data;
        
        console.log("Cart API response:", response.data);

        const items = response.data?.data?.items ?? [];
        setCartItems(items);
        
      } catch (error) {
        console.error('Lỗi lấy giỏ hàng:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [user]);

// Cập nhật state guestCart
  const refreshGuestCart = () => {
    setCartItems(getGuestCart().items);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    // WIP - Order
    if (!user) {
      setShowLoginModal(true);
    } else {
      alert("Đã đặt hàng thành công!");
    }
    
  }

  if (showLoginModal) {
    return (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center
                    bg-black/40 backdrop-blur-sm p-4">
                    <div className="w-full max-w-sm rounded-2xl bg-white p-6
                                    shadow-xl animate-in fade-in zoom-in duration-200">

                    {/* Icon thành công */}
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center
                                    justify-center rounded-full bg-yellow-100">
                        <AlertCircle className="h-8 w-8 text-yellow-600" />
                    </div>

                    {/* Nội dung */}
                    <h2 className="text-center text-xl font-semibold text-gray-900">
                        Thông báo
                    </h2>

                    <p className="mt-2 text-center text-sm text-gray-500">
                        Hãy đăng nhập để tiếp tục thanh toán!
                    </p>

                    {/* Nút đóng */}
                    <NavLink to="/login">
                      <button
                        onClick={() => {
                          setShowLoginModal(false)
                          
                        }}
                          className="mt-6 w-full rounded-xl bg-blue-400 px-4 py-3
                                  text-sm font-medium text-white
                                  transition hover:bg-blue-300"
                      >
                          Đăng nhập
                      </button>
                    </NavLink>

                    {/* Nút đóng */}
                    <button
                        onClick={() => setShowLoginModal(false)}
                        className="mt-6 w-full rounded-xl bg-gray-700 px-4 py-3
                                text-sm font-medium text-white
                                transition hover:bg-gray-600"
                    >
                        Tiếp tục xem giỏ hàng
                    </button>
                </div>
            </div>
    )
  }

  // Thay đổi số lượng
  const handleQuantityChange = async (productId, delta) => {
    const item = cartItems.find(
      item => String(item.productId) === String(productId)
    );

    if (!item) return;

    const newQty = item.quantity + delta;

    if (newQty < 1 || newQty > 999) return;

    if (newQty > item.stockQuantity) {
      alert('Số lượng vượt quá tồn kho!');
      return;
    }

    try {
      if (user) {
        await updateCartItem(productId, {
            quantity: newQty,
        });

        setCartItems(prev =>
            prev.map(item =>
                String(item.productId) === String(productId)
                    ? { ...item, quantity: newQty }
                    : item
            )
        );
      } else {
          updateGuestCartItem(productId, newQty);
          refreshGuestCart();
      }
    } catch (error) {
      console.error('Lỗi cập nhật số lượng:', error);
      alert('Không thể cập nhật số lượng sản phẩm!');
    }
  };

  // Xóa sản phẩm
  const handleRemoveItem = async (productId) => {
    try {
      if (user) {
        await removeCartItem(productId);

        setCartItems(prev =>
            prev.filter(
                item => String(item.productId) !== String(productId)
            )
        );
      } else {
          removeGuestCartItem(productId);
          refreshGuestCart();
      }
    } catch (error) {
      console.error('Lỗi xóa sản phẩm:', error);
      alert('Không thể xóa sản phẩm khỏi giỏ hàng!');
    }
  };

    // Tính tổng tiền
    const itemsSubtotal = cartItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );

    const tax = Number((itemsSubtotal * 0.0632).toFixed(2));
    const finalTotal = Number((itemsSubtotal + tax).toFixed(2));

    const totalQuantity = cartItems.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    const formatPrice = price =>
      new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
      }).format(price);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans">
      
      {/* Main Content với max-width 1600px */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto py-8 px-4 sm:px-6 lg:px-8">

        {/* Page Title */}
        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight mb-8">
          Giỏ Hàng & Thanh Toán
        </h1>

        {/* Grid Layout 2 Cột */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* CỘT TRÁI: Recipient (nếu đã đăng nhập) & Cart Inspection (7 cols) */}
          <div className="lg:col-span-7 space-y-8">

            {/* Box 1: Thông tin người nhận & Địa chỉ giao hàng (Chỉ hiển thị khi ĐÃ ĐĂNG NHẬP) */}
            {user && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                      <Truck className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-extrabold text-slate-900 uppercase tracking-wide">Thông Tin Người Nhận & Địa Chỉ Giao Hàng</h2>
                  </div>
                  <span className="text-xs font-mono font-bold bg-emerald-100 text-emerald-800 px-3 py-1.5 rounded-lg uppercase tracking-wider">
                    VẬN CHUYỂN TIÊU CHUẨN
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide mb-2">Họ và tên</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <User className="w-5 h-5" />
                      </div>
                      <input 
                        type="text" 
                        defaultValue={user.fullName || "Sarah Jenkins"} 
                        className="w-full pl-11 pr-4 py-3.5 text-lg bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide mb-2">Số điện thoại</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Phone className="w-5 h-5" />
                      </div>
                      <input 
                        type="text" 
                        defaultValue={user.phone || "+84 90 123 4567"} 
                        className="w-full pl-11 pr-4 py-3.5 text-lg bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide mb-2">Địa chỉ nhận hàng</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <input 
                      type="text" 
                      defaultValue={user.address || "742 Đường Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh"} 
                      className="w-full pl-11 pr-4 py-3.5 text-lg bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide mb-2">Ghi chú giao hàng (Tùy chọn)</label>
                  <input 
                    type="text" 
                    placeholder="Ví dụ: Gọi điện trước khi giao, giao giờ hành chính..." 
                    className="w-full px-4 py-3.5 text-lg bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
            )}

            {/* Box 2: Kiểm tra sản phẩm trong giỏ */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                <div className="flex items-center space-x-3">
                  <h2 className="text-2xl font-extrabold text-slate-900">Danh Sách Sản Phẩm</h2>
                  <span className="text-sm font-bold bg-blue-100 text-blue-700 px-3 py-1 rounded-lg">
                    {totalQuantity} Sản phẩm
                  </span>
                </div>
                <button 
                  onClick={() => navigate('/catalog')}
                  className="text-base font-bold text-blue-600 hover:text-blue-700 hover:underline flex items-center space-x-1"
                >
                  <span>Tiếp tục mua sắm</span>
                </button>
              </div>

              {/* Danh sách sản phẩm trong giỏ */}
              <div className="space-y-6">
                {cartItems.map(item => (
                  <div
                    key={item.productId}
                    className="flex flex-col sm:flex-row items-center gap-4 p-4 sm:p-5
                              bg-white border border-gray-200 rounded-xl
                              shadow-sm hover:shadow-md transition-shadow"
                  >
                    {/* Ảnh sản phẩm */}
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="w-28 h-28 sm:w-34 sm:h-34 object-cover object-center
                                rounded-lg bg-gray-50 p-2 shrink-0"
                    />

                    {/* Thông tin sản phẩm */}
                    <div className="flex-1 min-w-0 w-full text-center sm:text-left">
                      <h3 className="text-lg sm:text-lg font-semibold text-gray-800
                                    line-clamp-2">
                        {item.productName}
                      </h3>

                      <p className="mt-2 text-lg text-gray-500">
                        Đơn giá
                      </p>

                      <p className="text-lg font-medium text-gray-700">
                        {formatPrice(item.unitPrice)}
                      </p>

                      {/* Điều chỉnh số lượng */}
                      <div className="flex items-center justify-center sm:justify-start gap-3 mt-3">
                        <button
                          onClick={() => handleQuantityChange(item.productId, -1)}
                          disabled={item.quantity <= 1}
                          className="flex items-center justify-center w-8 h-8
                                    rounded-md border border-gray-300
                                    text-gray-600 hover:bg-gray-100
                                    disabled:opacity-40 disabled:cursor-not-allowed
                                    transition-colors"
                          aria-label="Giảm số lượng"
                        >
                          <Minus className="w-4 h-4" />
                        </button>

                        <span className="min-w-6 text-center font-semibold text-gray-800">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => handleQuantityChange(item.productId, 1)}
                          className="flex items-center justify-center w-8 h-8
                                    rounded-md border border-gray-300
                                    text-gray-600 hover:bg-gray-100 transition-colors"
                          aria-label="Tăng số lượng"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Tổng tiền và nút xóa */}
                    <div className="flex flex-row sm:flex-col items-center sm:items-end
                                    justify-between sm:justify-center gap-4 w-full sm:w-auto
                                    sm:min-w-36">
                      <p className="text-lg font-bold text-red-600 whitespace-nowrap mb-10">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </p>

                      <button
                        onClick={() => handleRemoveItem(item.productId)}
                        className="flex items-center gap-1.5 px-3 py-2
                                  rounded-lg text-sm font-medium text-red-600
                                  hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        Xóa
                      </button>
                    </div>
                  </div>
                ))}

                {cartItems.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-lg text-slate-500 mb-4">Giỏ hàng của bạn đang trống.</p>
                    <button 
                      onClick={() => navigate('/catalog')}
                      className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold text-base hover:bg-blue-700 transition-colors"
                    >
                      Khám phá sản phẩm ngay
                    </button>
                  </div>
                )}
              </div>

              {/* 3 Badges phía dưới giỏ hàng */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-100">
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <ShieldCheck className="w-7 h-7 text-blue-600 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">100% Chính Hãng</p>
                    <p className="text-xs text-slate-500">Đã kiểm định chất lượng.</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <RefreshCcw className="w-7 h-7 text-blue-600 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Đổi Trả 30 Ngày</p>
                    <p className="text-xs text-slate-500">Miễn phí đổi kích thước.</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <Package className="w-7 h-7 text-blue-600 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Kiểm Hàng Khi Nhận</p>
                    <p className="text-xs text-slate-500">Xem hàng trước khi thanh toán.</p>
                  </div>
                </div>
              </div>

            </div>

          </div>


          {/* CỘT PHẢI: Order Summary & Payment Method (5 cols) - Đã bỏ coupon/promo */}
          <div className="lg:col-span-5 space-y-8">

            {/* Box Order Summary */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
              <h2 className="text-2xl font-extrabold text-slate-900">Tóm Tắt Đơn Hàng</h2>

              {/* Price Breakdown */}
              <div className="space-y-3 pt-2 border-t border-slate-100 text-base">
                <div className="flex justify-between text-slate-600">
                  <span>Tạm tính ({cartItems.reduce((a, c) => a + c.quantity, 0)} sản phẩm)</span>
                  <span>{formatPrice(itemsSubtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span className="flex items-center space-x-1">
                    <span>Phí vận chuyển ước tính</span>
                    <HelpCircle className="w-4 h-4 text-slate-400" />
                  </span>
                  <span className="font-bold text-emerald-600">MIỄN PHÍ ($0.00)</span>
                </div>
                <div className="w-full bg-emerald-100 text-emerald-800 text-xs font-bold py-1 px-3 rounded-lg flex justify-between items-center">
                  <span>Đã đạt hạn mức vận chuyển miễn phí</span>
                  <span>100%</span>
                </div>
                <div className="flex justify-between text-slate-600 pt-2 border-t border-slate-100">
                  <span>Thuế ước tính (6.32%)</span>
                  <span>{formatPrice(tax)}</span>
                </div>
              </div>

              {/* Final Total Amount */}
              <div className="p-5 bg-blue-50/70 border border-blue-200 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-lg font-extrabold text-slate-900">Tổng Thanh Toán</p>
                  <p className="text-xs text-slate-500 mt-0.5">Đã bao gồm tất cả thuế & phí</p>
                </div>
                <div className="text-right">
                  <span>{formatPrice(finalTotal)}</span>
                </div>
              </div>

              {/* Settlement Method Selection */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <p className="text-sm font-mono font-bold text-slate-400 uppercase tracking-wider">PHƯƠNG THỨC THANH TOÁN</p>
                
                {/* Option 1: COD */}
                <div 
                  onClick={() => setPaymentMethod('COD')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${paymentMethod === 'COD' ? 'border-blue-600 bg-blue-50/30 shadow-xs' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                >
                  <div className="flex items-center space-x-3">
                    <input type="radio" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-base font-bold text-slate-900">Thanh toán khi nhận hàng (COD)</p>
                      <p className="text-xs text-slate-500 mt-0.5">Thanh toán bằng tiền mặt trực tiếp cho nhân viên giao hàng sau khi kiểm tra gói hàng.</p>
                    </div>
                  </div>
                  <span className={`text-xs font-mono font-bold px-3 py-1 rounded-lg ${paymentMethod === 'COD' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    ĐANG CHỌN
                  </span>
                </div>

                {/* Option 2: VNPay */}
                <div 
                  onClick={() => setPaymentMethod('VNPay')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${paymentMethod === 'VNPay' ? 'border-blue-600 bg-blue-50/30 shadow-xs' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                >
                  <div className="flex items-center space-x-3">
                    <input type="radio" checked={paymentMethod === 'VNPay'} onChange={() => setPaymentMethod('VNPay')} className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-base font-bold text-slate-900">Cổng thanh toán VNPay QR / Ví điện tử</p>
                      <p className="text-xs text-slate-500 mt-0.5">Xác thực thanh toán trực tuyến tức thì.</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-lg">Trực tuyến</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-2">
                <button 
                  onClick={handleCheckout}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-2xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35 transition-all flex items-center justify-center space-x-3 text-lg"
                >
                  <Lock className="w-5 h-5" />
                  <span>Xác Nhận Đặt Hàng (${finalTotal.toFixed(2)})</span>
                </button>

                <button 
                  onClick={() => navigate('/catalog')}
                  className="w-full text-slate-600 hover:text-slate-900 font-bold py-3 text-base text-center transition-colors flex items-center justify-center space-x-2"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Quay Lại Cửa Hàng / Sửa Giỏ Hàng</span>
                </button>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 flex items-start space-x-2.5">
                <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Sản phẩm được giữ trong giỏ hàng của bạn trong 15 phút. Sau khi hoàn tất, hệ thống sẽ cập nhật trạng thái đơn hàng theo thời gian thực.
                </p>
              </div>

            </div>

          </div>

        </div>

      </main>

    </div>
  );
}
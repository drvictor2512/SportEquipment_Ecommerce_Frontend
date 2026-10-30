import { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Zap,
  ArrowRight,
  HelpCircle,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useNavigate, NavLink } from 'react-router-dom';

// Import hàm register từ authApi của bạn
import { register } from '../../api/authApi';

export default function RegisterPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // State xử lý API & Loading
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không khớp. Vui lòng kiểm tra lại!');
      return;
    }

    setIsLoading(true);

    try {
      // Bổ sung thêm confirmPassword vào payload gửi lên backend
      const payload = {
        fullName: formData.fullName,
        email: formData.email.trim(),
        phone: formData.phone,
        address: formData.address,
        password: formData.password,
        confirmPassword: formData.confirmPassword // <-- Thêm dòng này vào
      };

      await register(payload);

      localStorage.setItem('pendingEmail', formData.email.trim());
      navigate('/register/verify');

    } catch (error) {
      console.error('Register error details:', error.response?.data);

      const errorData = error?.response?.data;
      let apiErrorMsg = 'Đăng ký không thành công. Vui lòng kiểm tra lại thông tin!';

      if (typeof errorData === 'string') {
        apiErrorMsg = errorData;
      } else if (errorData?.message) {
        apiErrorMsg = errorData.message;
      } else if (errorData?.errors) {
        // Gom các lỗi từ validation backend nếu có
        const fieldErrors = Object.values(errorData.errors).join(', ');
        if (fieldErrors) apiErrorMsg = fieldErrors;
      }

      setErrorMessage(apiErrorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Kiểm tra độ mạnh mật khẩu
  const isMinLength = formData.password.length >= 8;
  const hasDigit = /\d/.test(formData.password);
  const hasUpperAndSymbol = /[A-Z]/.test(formData.password) && /[^A-Za-z0-9]/.test(formData.password);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans">

      <main className="flex-1 flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 p-6 sm:p-10">

          {/* Top Bar Header */}
          <div className="flex flex-wrap items-center justify-between pb-6 border-b border-slate-100 mb-8 gap-2">
            <div className="flex items-center space-x-2.5 text-base font-mono">
              <span className="w-3 h-3 rounded-full bg-blue-600"></span>
              <span className="text-blue-600 font-bold uppercase tracking-wider">TẠO TÀI KHOẢN</span>
              <span className="text-slate-300">/</span>
              <span className="text-slate-500 font-medium">Đăng ký / Bước 1</span>
            </div>
            <div className="text-base font-mono text-slate-400 tracking-wider">
              THÔNG TIN <span className="text-slate-700 font-semibold">ĐĂNG KÝ</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

            {/* Cột trái: Form Đăng ký */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight">
                  Tạo tài khoản ApexSport
                </h1>
                <p className="text-lg text-slate-500 mt-2.5 leading-relaxed">
                  Đăng ký ApexSport để khám phá giày, quần áo và dụng cụ thể thao phù hợp với bạn.
                </p>

                {/* Box Thông Báo Lỗi API */}
                {errorMessage && (
                  <div className="mt-5 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-3 text-base text-red-700 animate-fadeIn">
                    <AlertCircle className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-semibold">Đăng ký thất bại</p>
                      <p className="text-sm text-red-600 mt-0.5">{errorMessage}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                  {/* Row 1: Họ và tên & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Họ và tên */}
                    <div>
                      <label className="block text-base font-bold text-slate-700 uppercase tracking-wide mb-2">
                        Họ và tên <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <User className="w-5 h-5" />
                        </div>
                        <input
                          type="text"
                          name="fullName"
                          required
                          disabled={isLoading}
                          value={formData.fullName}
                          onChange={handleChange}
                          placeholder="Ví dụ: Nguyễn Văn An"
                          className="block w-full pl-11 pr-3.5 py-3.5 text-lg bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60 transition-all"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-base font-bold text-slate-700 uppercase tracking-wide mb-2">
                        Địa chỉ email <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Mail className="w-5 h-5" />
                        </div>
                        <input
                          type="email"
                          name="email"
                          required
                          disabled={isLoading}
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="athlete@domain.com"
                          className="block w-full pl-11 pr-3.5 py-3.5 text-lg bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Số điện thoại */}
                  <div>
                    <label className="block text-base font-bold text-slate-700 uppercase tracking-wide mb-2">
                      Số điện thoại <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Phone className="w-5 h-5" />
                      </div>
                      <input
                        type="tel"
                        name="phone"
                        required
                        disabled={isLoading}
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+84 90 123 4567"
                        className="block w-full pl-11 pr-3.5 py-3.5 text-lg bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60 transition-all"
                      />
                    </div>
                    <p className="text-sm text-slate-400 mt-1.5">Dùng để liên hệ khi giao hàng.</p>
                  </div>

                  {/* Delivery Address */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-base font-bold text-slate-700 uppercase tracking-wide">
                        Địa chỉ giao hàng <span className="text-red-500">*</span>
                      </label>
                      <span className="text-sm font-mono text-slate-400">ĐỊA CHỈ CỦA BẠN</span>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <input
                        type="text"
                        name="address"
                        required
                        disabled={isLoading}
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Số nhà, đường, phường/xã, tỉnh/thành phố..."
                        className="block w-full pl-11 pr-3.5 py-3.5 text-lg bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60 transition-all"
                      />
                    </div>
                  </div>

                  {/* Row 2: Password & Xác nhận mật khẩu */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Password */}
                    <div>
                      <label className="block text-base font-bold text-slate-700 uppercase tracking-wide mb-2">
                        Mật khẩu <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Lock className="w-5 h-5" />
                        </div>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          minLength={8}
                          required
                          disabled={isLoading}
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="Tối thiểu 8 ký tự"
                          className="block w-full pl-11 pr-11 py-3.5 text-lg bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    {/* Xác nhận mật khẩu */}
                    <div>
                      <label className="block text-base font-bold text-slate-700 uppercase tracking-wide mb-2">
                        Xác nhận mật khẩu <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Lock className="w-5 h-5" />
                        </div>
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          name="confirmPassword"
                          required
                          disabled={isLoading}
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          placeholder="Nhập lại mật khẩu"
                          className="block w-full pl-11 pr-11 py-3.5 text-lg bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                        >
                          {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Password Entropy Box */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex justify-between items-center text-base mb-2 font-medium">
                      <span className="font-mono text-slate-500 uppercase tracking-wider">GỢI Ý MẬT KHẨU</span>
                      <span className="font-semibold text-slate-700">Tăng độ an toàn</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                      <span className={`flex items-center ${isMinLength ? 'text-emerald-600 font-semibold' : ''}`}>
                        <span className={`w-2.5 h-2.5 rounded-full mr-2 ${isMinLength ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                        Ít nhất 8 ký tự
                      </span>
                      <span className={`flex items-center ${hasDigit ? 'text-emerald-600 font-semibold' : ''}`}>
                        <span className={`w-2.5 h-2.5 rounded-full mr-2 ${hasDigit ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                        Nên có chữ số
                      </span>
                      <span className={`flex items-center ${hasUpperAndSymbol ? 'text-emerald-600 font-semibold' : ''}`}>
                        <span className={`w-2.5 h-2.5 rounded-full mr-2 ${hasUpperAndSymbol ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                        Nên có chữ hoa và ký tự đặc biệt
                      </span>
                    </div>
                  </div>

                  {/* Terms & Conditions Checkbox */}
                  <div className="flex items-start space-x-3 pt-1">
                    <input
                      type="checkbox"
                      id="agreeTerms"
                      name="agreeTerms"
                      required
                      checked={formData.agreeTerms}
                      onChange={handleChange}
                      className="mt-1 w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 transition cursor-pointer"
                    />
                    <label htmlFor="agreeTerms" className="text-base text-slate-600 leading-normal select-none cursor-pointer">
                      Tôi đồng ý với Điều khoản sử dụng ApexSport và Chính sách bảo mật.
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-4 px-5 rounded-xl shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.99] transition-all duration-150 flex items-center justify-center space-x-2 text-xl"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin" />
                        <span>Đang đăng ký...</span>
                      </>
                    ) : (
                      <>
                        <span>Tiếp tục xác thực OTP</span>
                        <ArrowRight className="w-6 h-6" />
                      </>
                    )}
                  </button>
                </form>

                {/* OTP Passcode Info Box */}
                <div id="registration-help" className="mt-5 scroll-mt-32 p-4.5 bg-blue-50/60 border border-blue-100 rounded-xl text-base text-blue-900 flex items-start space-x-3.5">
                  <Mail className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <span className="font-semibold">Xác thực tài khoản:</span> Nếu yêu cầu hợp lệ, bạn sẽ nhận được mã xác thực gồm 6 chữ số qua email.
                  </p>
                </div>
              </div>

              {/* Already registered */}
              <div className="mt-8 text-center text-base text-slate-500">
                Bạn đã có tài khoản?{' '}
                <NavLink to="/login" className="font-bold text-blue-600 hover:text-blue-700 hover:underline">
                  Đăng nhập ApexSport
                </NavLink>
              </div>
            </div>

            {/* Cột phải: Info Showcase Banner */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 relative overflow-hidden flex flex-col justify-between min-h-[520px]">
                <img
                  src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=1000&auto=format&fit=crop"
                  alt="Vận động viên điền kinh"
                  className="absolute inset-0 w-full h-full object-cover object-center opacity-30 mix-blend-luminosity"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-transparent" />

                <div className="relative z-10 flex items-center justify-between text-sm font-mono text-slate-300">
                  <span className="bg-slate-800/80 backdrop-blur-md px-3.5 py-1.5 rounded border border-slate-700">
                    APEXSPORT
                  </span>
                </div>

                <div className="relative z-10 my-auto py-6">
                  <span className="text-sm font-mono tracking-widest text-slate-400 uppercase">
                    TRANG BỊ THỂ THAO
                  </span>
                  <h2 className="text-4xl font-extrabold text-white mt-2 mb-6 leading-tight">
                    Bứt phá giới hạn của bạn.
                  </h2>

                  <div className="space-y-5">
                    <div className="flex items-start space-x-3.5">
                      <ShieldCheck className="w-7 h-7 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-base font-bold text-white">Trang bị cho mỗi buổi tập</h3>
                        <p className="text-sm text-slate-300 mt-0.5 font-light leading-normal">
                          Khám phá giày, quần áo và dụng cụ phù hợp với môn thể thao yêu thích.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3.5">
                      <Lock className="w-7 h-7 text-blue-400 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-base font-bold text-white">Xác thực tài khoản</h3>
                        <p className="text-sm text-slate-300 mt-0.5 font-light leading-normal">
                          Tài khoản được kích hoạt sau khi xác thực mã OTP gửi qua email.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3.5">
                      <Zap className="w-7 h-7 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-base font-bold text-white">Mua sắm thuận tiện</h3>
                        <p className="text-sm text-slate-300 mt-0.5 font-light leading-normal">
                          Dễ dàng tìm kiếm và lựa chọn sản phẩm theo danh mục.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 pt-5 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-base">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-full border-2 border-emerald-500 flex items-center justify-center">
                      <span className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></span>
                    </div>
                    <div>
                      <p className="text-xs font-mono text-slate-400 uppercase">CÙNG BẠN</p>
                      <p className="font-bold text-white">Mỗi buổi tập</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-mono text-slate-400 uppercase">KHÁM PHÁ</p>
                    <p className="font-bold text-white">Sản phẩm thể thao</p>
                  </div>
                </div>
              </div>

              {/* Support Assistance Box */}
              <div className="p-4.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-3.5">
                  <HelpCircle className="w-6 h-6 text-blue-600 shrink-0" />
                  <div>
                    <h4 className="text-base font-bold text-slate-800">Cần hỗ trợ đăng ký?</h4>
                    <p className="text-sm text-slate-500">Kiểm tra lại thông tin và email xác thực của bạn.</p>
                  </div>
                </div>
                <a href="#registration-help" className="text-base font-bold text-blue-600 hover:text-blue-700 hover:underline shrink-0">
                  Xem hướng dẫn
                </a>
              </div>

            </div>

          </div>

        </div>
      </main>

    </div>
  );
}
import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  Zap, 
  CheckCircle2, 
  X, 
  Loader2,
  AlertCircle
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';

// Import API đăng nhập
import { login } from '../api/authApi';

export default function LoginPage() {
  const navigate = useNavigate();

  // State Form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepVerified, setKeepVerified] = useState(true);
  const [showAlert, setShowAlert] = useState(true);

  // State Xử lý API & Loading
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Xử lý gửi Form Đăng Nhập
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      // Gọi API Login từ authApi (authApi đã tự động lưu token qua setTokens nếu thành công)
      const response = await login({
        email,
        password,
        keepVerified
      });

      console.log('Login successful:', response.data);

      // Đăng nhập thành công -> Chuyển hướng về trang chủ / sản phẩm + reload
      window.location.href = '/'
    } catch (error) {
      console.error('Login error:', error);
      
      // Lấy thông báo lỗi từ response API backend theo cấu trúc chuẩn của Swagger
      const apiErrorMsg = error?.response?.data?.message 
        || error?.response?.data?.error 
        || 'Đăng nhập thất bại. Vui lòng kiểm tra lại Email và Mật khẩu!';
      
      setErrorMessage(apiErrorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans">

      <main className="flex-1 flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl bg-white rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-slate-100">
          
          {/* Cột trái: Hero Section */}
          <div className="lg:col-span-6 relative bg-slate-900 text-white min-h-[500px] lg:min-h-[640px] flex flex-col justify-between p-8 sm:p-10 overflow-hidden">
            <img 
              src="https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=1200&auto=format&fit=crop" 
              alt="Athlete Running" 
              className="absolute inset-0 w-full h-full object-cover object-center opacity-40 mix-blend-luminosity scale-105 transition-transform duration-700 hover:scale-100"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-900/30" />

            <div className="relative z-10 flex items-center justify-between text-xs font-mono tracking-wider text-slate-300">
              <div className="flex items-center space-x-2 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700/50">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>NEURAL BIO-LINK • ACTIVE</span>
              </div>
              <span className="text-slate-400 text-[11px] hidden sm:inline">SYS.VER 4.19 / SECURE GATE</span>
            </div>

            <div className="relative z-10 my-auto py-12">
              <span className="inline-block text-xs font-semibold tracking-widest text-slate-400 uppercase mb-2">
                Performance Matrix ID
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight mb-4">
                Precision starts with single-digit calibration.
              </h1>
              <p className="text-slate-300 text-sm sm:text-base max-w-md font-light leading-relaxed">
                Access real-time telemetry, personalized aerodynamic gear allocations, and rapid-checkout reservations.
              </p>
            </div>

            <div className="relative z-10 grid grid-cols-3 gap-3 pt-6 border-t border-slate-800/80 bg-slate-950/40 backdrop-blur-sm -mx-2 px-4 py-3 rounded-xl">
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Response Latency</p>
                <p className="text-lg font-bold text-white mt-0.5">14<span className="text-xs font-normal text-slate-400 ml-0.5">ms</span></p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Vessel Encr</p>
                <p className="text-lg font-bold text-white mt-0.5">AES-256</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Auth Core</p>
                <p className="text-lg font-bold text-emerald-400 mt-0.5">99.99%</p>
              </div>
            </div>
          </div>

          {/* Cột phải: Form Đăng nhập */}
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between bg-white">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold tracking-wider text-blue-600 uppercase">
                  Athlete Authentication
                </span>
                <div className="flex items-center text-xs text-slate-400 font-mono bg-slate-100 px-2.5 py-1 rounded-md">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-500 mr-1.5" />
                  TLS 1.3 SECURED
                </div>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Sign In to Apex
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                Verify your credentials to synchronise gear caches, training regimens, and active orders.
              </p>

              {/* Box Thông Báo Lỗi API (nếu có) */}
              {errorMessage && (
                <div className="mt-5 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2.5 text-xs text-red-700 animate-fadeIn">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold">Xác thực không thành công</p>
                    <p className="text-[11px] text-red-600 mt-0.5">{errorMessage}</p>
                  </div>
                </div>
              )}

              {/* Alert Status Box */}
              {showAlert && (
                <div className="mt-5 p-3.5 bg-blue-50/70 border border-blue-100 rounded-xl flex items-start justify-between text-xs text-blue-900">
                  <div className="flex items-start space-x-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-slate-800">Intelligent Role Routing Enabled</p>
                      <p className="text-slate-500 text-[11px] mt-0.5 leading-normal">
                        Athletes & Customers are directed to the Performance Storefront; verified System Administrators route automatically to Admin Central Operations.
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowAlert(false)}
                    className="text-slate-400 hover:text-slate-600 p-0.5 rounded transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Form Đăng Nhập */}
              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {/* Email Input */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                      Athlete Workmail / Profile Email
                    </label>
                    <span className="text-[10px] font-bold text-slate-400 tracking-wider">REQUIRED</span>
                  </div>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      required
                      disabled={isLoading}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="athlete@apexsport.io"
                      className="block w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60 transition-all"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                      Security Access Key / Password
                    </label>
                    <a 
                      href="/forgot-password" 
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      Forgot Password?
                    </a>
                  </div>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      disabled={isLoading}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="block w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Checkbox Options */}
                <div className="flex items-center justify-between text-xs py-1">
                  <label className="flex items-center space-x-2.5 cursor-pointer select-none text-slate-600">
                    <input
                      type="checkbox"
                      checked={keepVerified}
                      onChange={(e) => setKeepVerified(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 transition cursor-pointer"
                    />
                    <span className="font-medium">Keep workstation verified for 30 days</span>
                  </label>
                  <span className="inline-flex items-center font-mono font-bold text-[11px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" />
                    2FA ARMED
                  </span>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 rounded-xl shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.99] transition-all duration-150 flex items-center justify-center space-x-2 text-sm"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In / Authenticate</span>
                      <Zap className="w-4 h-4 fill-current" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Link đăng ký */}
            <div className="mt-8 pt-5 border-t border-slate-100 text-center">
              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-center space-x-2 text-xs sm:text-sm">
                <span className="text-slate-500">New to ApexSport?</span>
                <NavLink 
                  to="/register" 
                  className="font-bold text-blue-600 hover:text-blue-700 hover:underline transition-colors"
                >
                  Create an Athlete Account
                </NavLink>
              </div>
            </div>

          </div>

        </div>
      </main>

    </div>
  );
}
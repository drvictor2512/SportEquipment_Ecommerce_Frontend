import React, { useState } from 'react';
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
import { register } from '../api/authApi';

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
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        password: formData.password,
        confirmPassword: formData.confirmPassword // <-- Thêm dòng này vào
      };

      console.log('Sending register payload:', payload);

      const response = await register(payload);
      console.log('Register successful:', response.data);

      localStorage.setItem('pendingEmail', formData.email);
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
            <div className="flex items-center space-x-2 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-blue-600"></span>
              <span className="text-blue-600 font-bold uppercase tracking-wider">PORTAL ONBOARDING</span>
              <span className="text-slate-300">/</span>
              <span className="text-slate-500 font-medium">Athlete Registration / Step 1</span>
            </div>
            <div className="text-xs font-mono text-slate-400 tracking-wider">
              PROTOCOL <span className="text-slate-700 font-semibold">MIL-STD SEC-256</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* Cột trái: Form Đăng ký */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  Create an Athlete Account
                </h1>
                <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                  Join ApexSport to access technical footwear, gear telemetry, and streamlined order fulfillment.
                </p>

                {/* Box Thông Báo Lỗi API */}
                {errorMessage && (
                  <div className="mt-5 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2.5 text-xs text-red-700 animate-fadeIn">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-semibold">Đăng ký thất bại</p>
                      <p className="text-[11px] text-red-600 mt-0.5">{errorMessage}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  {/* Row 1: Full Name & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <User className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          name="fullName"
                          required
                          disabled={isLoading}
                          value={formData.fullName}
                          onChange={handleChange}
                          placeholder="e.g. Alex Vance"
                          className="block w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60 transition-all"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input
                          type="email"
                          name="email"
                          required
                          disabled={isLoading}
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="athlete@domain.com"
                          className="block w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Phone Number */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Phone className="w-4 h-4" />
                      </div>
                      <input
                        type="tel"
                        name="phone"
                        required
                        disabled={isLoading}
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+84 90 123 4567"
                        className="block w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60 transition-all"
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">For delivery notices and logistics SMS telemetry updates.</p>
                  </div>

                  {/* Delivery Address */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                        Delivery Address / Default Hub <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[10px] font-mono text-slate-400">DEFAULT LOGISTICS HUB</span>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        name="address"
                        required
                        disabled={isLoading}
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Street address, building/suite, district, city..."
                        className="block w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60 transition-all"
                      />
                    </div>
                  </div>

                  {/* Row 2: Password & Confirm Password */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Password */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                        Password <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <Lock className="w-4 h-4" />
                        </div>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          required
                          disabled={isLoading}
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="Min. 8 characters"
                          className="block w-full pl-9 pr-9 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                        Confirm Password <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <Lock className="w-4 h-4" />
                        </div>
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          name="confirmPassword"
                          required
                          disabled={isLoading}
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          placeholder="Re-enter password"
                          className="block w-full pl-9 pr-9 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Password Entropy Box */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="flex justify-between items-center text-xs mb-2">
                      <span className="font-mono text-slate-500 uppercase tracking-wider">PASSWORD ENTROPY</span>
                      <span className="font-semibold text-slate-700">Standard</span>
                    </div>
                    <div className="flex items-center space-x-4 text-[11px] text-slate-500">
                      <span className={`flex items-center ${isMinLength ? 'text-emerald-600 font-medium' : ''}`}>
                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${isMinLength ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                        8+ characters
                      </span>
                      <span className={`flex items-center ${hasDigit ? 'text-emerald-600 font-medium' : ''}`}>
                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${hasDigit ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                        Includes digit
                      </span>
                      <span className={`flex items-center ${hasUpperAndSymbol ? 'text-emerald-600 font-medium' : ''}`}>
                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${hasUpperAndSymbol ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                        Upper & Symbol
                      </span>
                    </div>
                  </div>

                  {/* Terms & Conditions Checkbox */}
                  <div className="flex items-start space-x-2.5 pt-1">
                    <input
                      type="checkbox"
                      id="agreeTerms"
                      name="agreeTerms"
                      required
                      checked={formData.agreeTerms}
                      onChange={handleChange}
                      className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 transition cursor-pointer"
                    />
                    <label htmlFor="agreeTerms" className="text-xs text-slate-600 leading-normal select-none cursor-pointer">
                      I agree to the <a href="#terms" className="font-semibold text-blue-600 hover:underline">ApexSport Terms of Service</a>, athlete telemetry conditions, and <a href="#privacy" className="font-semibold text-blue-600 hover:underline">Privacy Policy</a>.
                    </label>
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
                        <span>Processing Registration...</span>
                      </>
                    ) : (
                      <>
                        <span>Proceed to OTP Verification</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                {/* OTP Passcode Info Box */}
                <div className="mt-4 p-3.5 bg-blue-50/60 border border-blue-100 rounded-xl text-xs text-blue-900 flex items-start space-x-2.5">
                  <Mail className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <span className="font-semibold">One-Time Passcode Protocol:</span> A 6-digit verification code will be dispatched to your email immediately upon form submission.
                  </p>
                </div>
              </div>

              {/* Already registered */}
              <div className="mt-8 text-center text-xs text-slate-500">
                Already registered?{' '}
                <NavLink to="/login" className="font-bold text-blue-600 hover:text-blue-700 hover:underline">
                  Sign In to Apex
                </NavLink>
              </div>
            </div>

            {/* Cột phải: Info Showcase Banner */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 relative overflow-hidden flex flex-col justify-between min-h-[480px]">
                <img 
                  src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=1000&auto=format&fit=crop" 
                  alt="Track & Field Athlete" 
                  className="absolute inset-0 w-full h-full object-cover object-center opacity-30 mix-blend-luminosity"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-transparent" />

                <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-slate-300">
                  <span className="bg-slate-800/80 backdrop-blur-md px-2.5 py-1 rounded border border-slate-700">
                    APEX DIVISION 2025
                  </span>
                </div>

                <div className="relative z-10 my-auto py-6">
                  <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">
                    HIGH-PRECISION GEAR
                  </span>
                  <h2 className="text-2xl font-extrabold text-white mt-1 mb-6 leading-tight">
                    Engineered for Peak Human Velocity.
                  </h2>

                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-xs font-bold text-white">100% Certified Gear Warranty</h3>
                        <p className="text-[11px] text-slate-300 mt-0.5 font-light leading-normal">
                          Every technical sneaker, carbon weave top, and hydration kit carries an authenticated 12-month structural guarantee.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <Lock className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-xs font-bold text-white">Encrypted Account Security</h3>
                        <p className="text-[11px] text-slate-300 mt-0.5 font-light leading-normal">
                          End-to-end credential isolation, OTP authorization handshakes, and strict zero third-party telemetry exposure.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <Zap className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-xs font-bold text-white">Instant Order Telemetry</h3>
                        <p className="text-[11px] text-slate-300 mt-0.5 font-light leading-normal">
                          Microsecond dispatch updates from warehouse hubs straight to your athlete profile console.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 pt-4 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 rounded-full border-2 border-emerald-500 flex items-center justify-center">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                    </div>
                    <div>
                      <p className="text-[9px] font-mono text-slate-400 uppercase">FULFILLMENT SLA</p>
                      <p className="font-bold text-white">99.4% On-Schedule</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-[9px] font-mono text-slate-400 uppercase">NETWORK HUBS</p>
                    <p className="font-bold text-white">48 Nationwide</p>
                  </div>
                </div>
              </div>

              {/* Support Assistance Box */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <HelpCircle className="w-5 h-5 text-blue-600 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Need Registration Assistance?</h4>
                    <p className="text-[11px] text-slate-500">Apex Lab Advisors are standing by 24/7</p>
                  </div>
                </div>
                <a href="#help" className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline shrink-0">
                  Get Help
                </a>
              </div>

            </div>

          </div>

        </div>
      </main>

    </div>
  );
}
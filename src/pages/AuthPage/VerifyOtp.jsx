import { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Mail,
  CheckCircle2,
  ArrowRight,
  Clock,
  Edit3,
  MessageSquare,
  AlertCircle,
  KeyRound,
  Loader2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Import các hàm API từ authApi của bạn
import { verifyRegister, resendRegister } from '../../api/authApi';

export default function VerifyOtpPage() {
  const navigate = useNavigate();

  // Lấy email đã lưu tạm từ bước RegisterPage
  const [email] = useState(() => localStorage.getItem('pendingEmail') || '');

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef([]);
  const [countdown, setCountdown] = useState(60);
  const [expiresIn, setExpiresIn] = useState(600); // 10 phút (600s)

  // State xử lý API & thông báo
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!email) navigate('/register', { replace: true });
  }, [email, navigate]);

  // Xử lý đếm ngược gửi lại mã OTP
  useEffect(() => {
    if (countdown > 0) {
      const timer = setInterval(() => setCountdown(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [countdown]);

  // Xử lý đếm ngược thời gian hết hạn mã OTP
  useEffect(() => {
    if (expiresIn > 0) {
      const timer = setInterval(() => setExpiresIn(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [expiresIn]);

  // Định dạng mm:ss
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Xử lý nhập OTP & Tự động focus ô kế tiếp
  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1); // Chỉ lấy ký tự cuối
    setOtp(newOtp);

    // Tự động nhảy sang ô tiếp theo nếu có nhập số
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Xử lý khi nhấn Backspace để quay lại ô trước
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Xử lý dán chuỗi OTP (Paste)
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    if (!/^\d+$/.test(pastedData)) return;

    const digits = pastedData.slice(0, 6).split('');
    const newOtp = ['', '', '', '', '', ''];
    digits.forEach((digit, idx) => {
      newOtp[idx] = digit;
    });
    setOtp(newOtp);

    const nextIndex = Math.min(digits.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  // Xử lý Gửi xác thực OTP lên Backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const fullOtp = otp.join('');
    if (fullOtp.length < 6) {
      setErrorMessage('Vui lòng nhập đầy đủ 6 chữ số mã OTP!');
      return;
    }

    setIsLoading(true);

    try {
      // Dựa vào Swagger, payload xác thực OTP thường yêu cầu { email, otp } hoặc { email, code }
      const payload = {
        email: email,
        otp: fullOtp
      };

      await verifyRegister(payload);

      setSuccessMessage('Xác thực tài khoản thành công! Đang chuyển hướng...');

      // Xóa email tạm trong localStorage
      localStorage.removeItem('pendingEmail');

      navigate('/login', { replace: true, state: { message: 'Xác thực tài khoản thành công. Vui lòng đăng nhập.' } });

    } catch (error) {
      console.error('Verify error details:', error.response?.data);
      const errData = error?.response?.data;
      const apiErrorMsg = errData?.message || errData?.error || 'Mã OTP không hợp lệ hoặc đã hết hạn. Vui lòng thử lại!';
      setErrorMessage(apiErrorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Xử lý Gửi lại mã OTP
  const handleResendOtp = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setIsResending(true);

    try {
      await resendRegister({ email });
      setSuccessMessage('Nếu tài khoản đủ điều kiện, bạn sẽ nhận được email xác thực.');
      setCountdown(60); // Reset thời gian đếm ngược gửi lại
      setExpiresIn(600);
    } catch (error) {
      console.error('Resend error:', error);
      setErrorMessage('Không thể gửi lại mã OTP. Vui lòng thử lại sau ít phút.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans">

      <main className="flex-1 flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 p-6 sm:p-10">

          {/* Top Header Bar */}
          <div className="flex flex-wrap items-center justify-between pb-6 border-b border-slate-100 mb-8 gap-2">
            <div className="flex items-center space-x-2 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-blue-600"></span>
              <span className="text-blue-600 font-bold uppercase tracking-wider">XÁC THỰC TÀI KHOẢN</span>
              <span className="text-slate-300">/</span>
              <span className="text-slate-500 font-medium">Bước 2 / 2</span>
            </div>
            <div className="flex items-center space-x-2 text-xs font-mono bg-slate-100 px-3 py-1 rounded-full text-slate-600">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Đăng ký: <strong className="text-slate-800">#APX-9821-ATH</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

            {/* Cột trái: Thông tin hồ sơ tạm */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-slate-900 text-white rounded-2xl p-6 relative overflow-hidden flex flex-col justify-end min-h-[160px]">
                <img
                  src="https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=800&auto=format&fit=crop"
                  alt="Vận động viên tập luyện"
                  className="absolute inset-0 w-full h-full object-cover object-center opacity-40 mix-blend-luminosity"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

                <div className="relative z-10">
                  <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">
                    CỘNG ĐỒNG APEXSPORT
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5">
                    Đồng hành cùng đam mê thể thao của bạn.
                  </h3>
                </div>
              </div>

              {/* Thẻ Hồ Sơ / Thông tin tài khoản */}
              <div className="p-6 bg-slate-50 border border-slate-200/80 rounded-2xl relative">
                <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 mb-4">
                  <div className="flex items-center space-x-2 text-xs font-bold text-slate-800 uppercase tracking-wide">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>Thông tin tài khoản</span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-blue-600 bg-blue-100/80 px-2 py-0.5 rounded">
                    HOÀN THÀNH BƯỚC 1
                  </span>
                </div>

                <div className="space-y-3.5 text-xs">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase block mb-0.5">Email đăng ký</span>
                    <div className="flex items-center space-x-1.5 font-medium text-slate-700">
                      <span className="truncate">{email}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase block mb-0.5">Mật khẩu</span>
                    <span className="font-mono text-slate-700">••••••••••••</span>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">Thông tin chưa chính xác?</span>
                  <button
                    type="button"
                    onClick={() => navigate('/register')}
                    className="text-blue-600 hover:text-blue-700 font-semibold flex items-center space-x-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Đăng ký lại</span>
                  </button>
                </div>
              </div>

              <div className="p-4 bg-blue-50/70 border border-blue-100 rounded-xl flex items-start space-x-3 text-xs text-blue-900">
                <KeyRound className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-800">Kích hoạt tài khoản</p>
                  <p className="text-slate-500 text-[11px] mt-0.5 leading-normal">
                    Nhập mã OTP để kích hoạt tài khoản ApexSport của bạn.
                  </p>
                </div>
              </div>
            </div>

            {/* Cột phải: Khối nhập & Xác thực OTP */}
            <div className="lg:col-span-7 flex flex-col justify-between">

              <form onSubmit={handleSubmit} className="space-y-6">

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-blue-500/20">
                        <ShieldCheck className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                          Xác thực đăng ký
                        </h2>
                        <p className="text-xs text-slate-500">
                          Kiểm tra hộp thư để lấy mã OTP xác thực tài khoản.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1.5 text-xs font-mono text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      <span>THỜI GIAN THAM KHẢO: <strong className="text-slate-800">{formatTime(expiresIn)}</strong></span>
                    </div>
                  </div>

                  {/* Code sent to email info bar */}
                  <div className="mt-4 p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2 text-slate-600 truncate">
                      <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="truncate">Email nhận mã: <strong className="text-slate-900">{email}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Thông báo lỗi / thành công từ API */}
                {errorMessage && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {successMessage && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{successMessage}</span>
                  </div>
                )}

                {/* OTP Input Section */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                      NHẬP MÃ OTP GỒM 6 CHỮ SỐ
                    </label>
                    <span className="text-[11px] text-slate-400 font-mono">Tự chuyển sang ô tiếp theo</span>
                  </div>

                  {/* 6 OTP Inputs */}
                  <div className="grid grid-cols-6 gap-2 sm:gap-3" onPaste={handlePaste}>
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => (inputRefs.current[idx] = el)}
                        type="text"
                        maxLength={1}
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        aria-label={`Ch? s? OTP ${idx + 1}`}
                        disabled={isLoading}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(idx, e)}
                        className={`w-full h-14 sm:h-16 text-center text-xl sm:text-2xl font-bold rounded-xl border transition-all focus:outline-none disabled:opacity-60 ${
                          digit
                            ? 'bg-white border-blue-600 text-slate-900 shadow-sm ring-2 ring-blue-600/20'
                            : 'bg-slate-50 border-slate-200 text-slate-400 focus:bg-white focus:border-blue-600'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Pattern Status & Resend */}
                  <div className="flex items-center justify-between mt-3 text-xs">
                    <div className="flex items-center space-x-1.5 text-emerald-600 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Nhập mã gồm 6 chữ số</span>
                    </div>

                    <div className="text-slate-500 font-mono">
                      {countdown > 0 ? (
                        <span>Gửi lại mã sau <strong className="text-slate-800">00:{countdown.toString().padStart(2, '0')}</strong></span>
                      ) : (
                        <button
                          type="button"
                          onClick={handleResendOtp}
                          disabled={isResending}
                          className="text-blue-600 hover:underline font-bold disabled:opacity-50"
                        >
                          {isResending ? 'Đang gửi...' : 'Gửi lại OTP'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Submit Action Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3.5 px-4 rounded-xl shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.99] transition-all duration-150 flex items-center justify-center space-x-2 text-sm"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang xác thực...</span>
                    </>
                  ) : (
                    <>
                      <span>Xác thực và kích hoạt tài khoản</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Security Protocol Badges */}
                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                  <div className="flex items-center space-x-1.5 text-slate-700 font-bold">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                    <span>XÁC THỰC TÀI KHOẢN</span>
                  </div>
                  <div>MÃ OTP QUA EMAIL</div>
                </div>

              </form>

              {/* Bottom Support Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8 pt-6 border-t border-slate-100">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/60 flex items-start space-x-3">
                  <AlertCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Chưa nhận được email?</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                      Hãy kiểm tra cả thư mục thư rác hoặc yêu cầu gửi lại mã.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/60 flex items-start space-x-3">
                  <MessageSquare className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Cần hỗ trợ?</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                      Bạn có thể quay lại bước đăng ký để kiểm tra địa chỉ email.
                    </p>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      </main>

    </div>
  );
}

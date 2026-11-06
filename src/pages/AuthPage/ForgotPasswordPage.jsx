import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { forgotPassword, resetPassword } from '../../api/authApi';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [requested, setRequested] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  // Handle quay lại
  const previousPage = location.state?.from;
  const handleBack = () => {
      
      if (previousPage) {
          navigate(previousPage);
      } else {
          navigate('/login');
      }
  };

  const requestCode = async () => {
    const response = await forgotPassword({ email: email.trim() });
    setMessage(response.data?.message || 'Nếu tài khoản đủ điều kiện, bạn sẽ nhận được email đặt lại mật khẩu.');
    setRequested(true);
  };
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      if (!requested) await requestCode();
      else {
        if (newPassword !== confirmPassword) throw new Error('Mật khẩu xác nhận không khớp.');
        await resetPassword({ email: email.trim(), otp, newPassword, confirmPassword });
        navigate('/login', { replace: true, state: { message: 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập.' } });
      }
    } catch (err) { setError(err.response?.data?.message || err.message || 'Không thể xử lý yêu cầu. Vui lòng thử lại.'); }
    finally { setBusy(false); }
  };
  const inputClass = 'w-full rounded-lg border border-slate-300 px-3 py-2';
  return <main className="mx-auto my-12 max-w-lg rounded-2xl border border-slate-200 bg-white p-8">
    <h1 className="mb-3 text-2xl font-bold">Thay đổi mật khẩu</h1><p className="mb-6 text-sm text-slate-500">Nhập email để nhận mã OTP đặt lại mật khẩu.</p>
    <form onSubmit={submit} className="space-y-4">
      <label className="block">Địa chỉ email<input className={inputClass} type="email" required value={email} disabled={busy || requested} onChange={(e) => setEmail(e.target.value)} /></label>
      {requested && <>
        <label className="block">Mã OTP<input className={inputClass} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={otp} disabled={busy} onChange={(e) => setOtp(e.target.value)} /></label>
        <label className="block">Mật khẩu mới<input className={inputClass} type="password" autoComplete="new-password" minLength={8} required value={newPassword} disabled={busy} onChange={(e) => setNewPassword(e.target.value)} /></label>
        <label className="block">Xác nhận mật khẩu<input className={inputClass} type="password" autoComplete="new-password" required value={confirmPassword} disabled={busy} onChange={(e) => setConfirmPassword(e.target.value)} /></label>
      </>}
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button disabled={busy} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white disabled:opacity-50">{busy ? 'Đang xử lý...' : requested ? 'Đặt lại mật khẩu' : 'Gửi mã OTP'}</button>
      {requested && <button type="button" disabled={busy} onClick={() => { setRequested(false); setMessage(''); }} className="text-sm text-blue-600">Đổi email hoặc yêu cầu mã mới</button>}
    </form>
      <button
          type="button"
          onClick={handleBack}
          className="mt-6 block text-blue-600 hover:text-blue-800"
      >
          Quay lại
      </button>
  </main>;
}

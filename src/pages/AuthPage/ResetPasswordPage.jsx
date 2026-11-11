import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, RefreshCw } from 'lucide-react';
import { forgotPassword, resetPassword } from '../../api/authApi';
import { apiError } from '../../utils/apiError';
import { resendDeadline, RESET_CODE_MESSAGE, validatePasswordReset } from '../../utils/passwordRecovery';
import PasswordRecoveryLayout from './PasswordRecoveryLayout';
import useRecoveryCooldown from './useRecoveryCooldown';

const inputClass = 'mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-normal text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50';

export default function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(typeof location.state?.email === 'string' ? location.state.email : '');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState(location.state?.message === RESET_CODE_MESSAGE ? RESET_CODE_MESSAGE : '');
  const [error, setError] = useState('');
  const submitting = useRef(false);
  const request = useRef(null);
  const emailField = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  const initialDeadline = typeof location.state?.resendAt === 'number' && Number.isFinite(location.state.resendAt) ? location.state.resendAt : 0;
  const cooldown = useRecoveryCooldown(initialDeadline);
  const resend = async () => {
    if (submitting.current || cooldown.remaining) return;
    if (!emailField.current?.reportValidity()) return;
    submitting.current = true; setBusy('resend'); setError(''); setMessage('');
    const controller = new AbortController();
    request.current = controller;
    try {
      await forgotPassword({ email: email.trim() }, { signal: controller.signal });
      if (controller.signal.aborted) return;
      setOtp(''); setMessage(RESET_CODE_MESSAGE); cooldown.start(Date.now() + 60000);
    } catch (error) {
      if (controller.signal.aborted) return;
      setError(apiError(error));
      if (error.response?.status === 429) cooldown.start(resendDeadline(error));
    } finally { submitting.current = false; setBusy(''); }
  };
  const submit = async event => {
    event.preventDefault();
    if (submitting.current) return;
    const validation = validatePasswordReset({ email, otp, newPassword, confirmPassword });
    if (validation) { setError(validation); return; }
    submitting.current = true; setBusy('reset'); setError('');
    const controller = new AbortController();
    request.current = controller;
    try {
      await resetPassword({ email: email.trim(), otp: otp.trim(), newPassword, confirmPassword }, { signal: controller.signal });
      if (controller.signal.aborted) return;
      navigate('/login', { replace: true, state: { email: email.trim(), message: 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.' } });
    } catch (error) { if (!controller.signal.aborted) setError(apiError(error)); }
    finally { submitting.current = false; setBusy(''); }
  };
  return <PasswordRecoveryLayout step={2} title="Đặt lại mật khẩu" description="Nhập mã OTP trong email và tạo mật khẩu mới cho tài khoản của bạn.">
    {message && <p role="status" className="mb-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-relaxed text-blue-800">{message}</p>}
    <form onSubmit={submit} className="space-y-5" aria-busy={!!busy}>
      <fieldset disabled={!!busy} className="space-y-5">
        <label htmlFor="reset-email" className="block text-sm font-semibold text-slate-700">Email nhận mã<input ref={emailField} id="reset-email" name="email" type="email" autoComplete="email" maxLength={254} required value={email} onChange={event => { setEmail(event.target.value); setOtp(''); setMessage(''); setError(''); }} className={inputClass} /></label>
        <label htmlFor="reset-otp" className="block text-sm font-semibold text-slate-700">Mã xác thực OTP<input id="reset-otp" name="otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} required value={otp} onChange={event => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Nhập 6 chữ số" className={`${inputClass} tracking-widest`} /></label>
        <div><label htmlFor="reset-new-password" className="text-sm font-semibold text-slate-700">Mật khẩu mới</label><div className="relative"><input id="reset-new-password" name="newPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} maxLength={72} required value={newPassword} onChange={event => setNewPassword(event.target.value)} aria-describedby="reset-password-hint" className={`${inputClass} pr-14`} /><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} aria-pressed={showPassword} className="absolute bottom-0 right-1 flex h-12 w-12 items-center justify-center rounded-lg text-slate-500 hover:text-blue-600">{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}</button></div><p id="reset-password-hint" className="mt-2 text-sm text-slate-500">Dùng ít nhất 8 ký tự cho mật khẩu mới.</p></div>
        <label htmlFor="reset-confirm-password" className="block text-sm font-semibold text-slate-700">Xác nhận mật khẩu mới<input id="reset-confirm-password" name="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} maxLength={72} required value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} className={inputClass} /></label>
      </fieldset>
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
      <button type="submit" disabled={!!busy} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">{busy === 'reset' ? <><Loader2 size={19} className="animate-spin" /> Đang đặt lại mật khẩu...</> : 'Lưu mật khẩu mới'}</button>
    </form>
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm"><button type="button" onClick={resend} disabled={!!busy || cooldown.remaining > 0} className="inline-flex min-h-11 items-center gap-2 font-semibold text-blue-600 disabled:cursor-not-allowed disabled:text-slate-400"><RefreshCw size={16} className={busy === 'resend' ? 'animate-spin' : ''} />{busy === 'resend' ? 'Đang gửi yêu cầu...' : cooldown.remaining ? `Gửi lại mã sau ${cooldown.remaining}s` : 'Gửi lại mã OTP'}</button><Link to="/forgot-password" state={{ email: email.trim() }} className="font-semibold text-slate-600 hover:text-blue-600">Đổi email nhận mã</Link></div>
  </PasswordRecoveryLayout>;
}

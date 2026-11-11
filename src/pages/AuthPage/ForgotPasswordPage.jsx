import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, Mail } from 'lucide-react';
import { forgotPassword } from '../../api/authApi';
import { apiError } from '../../utils/apiError';
import { resendDeadline, RESET_CODE_MESSAGE } from '../../utils/passwordRecovery';
import PasswordRecoveryLayout from './PasswordRecoveryLayout';
import useRecoveryCooldown from './useRecoveryCooldown';

export default function ForgotPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(typeof location.state?.email === 'string' ? location.state.email : '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submitting = useRef(false);
  const request = useRef(null);
  const cooldown = useRecoveryCooldown();
  useEffect(() => () => request.current?.abort(), []);
  const submit = async (event) => {
    event.preventDefault();
    if (submitting.current || cooldown.remaining) return;
    submitting.current = true; setBusy(true); setError('');
    const controller = new AbortController();
    request.current = controller;
    try {
      await forgotPassword({ email: email.trim() }, { signal: controller.signal });
      if (controller.signal.aborted) return;
      navigate('/reset-password', { state: { email: email.trim(), message: RESET_CODE_MESSAGE, resendAt: Date.now() + 60000 } });
    } catch (error) {
      if (controller.signal.aborted) return;
      setError(apiError(error, 'Không thể gửi yêu cầu. Vui lòng thử lại.'));
      if (error.response?.status === 429) cooldown.start(resendDeadline(error));
    } finally { submitting.current = false; setBusy(false); }
  };
  return <PasswordRecoveryLayout step={1} title="Quên mật khẩu?" description="Nhập email đăng ký tài khoản ApexSport để yêu cầu mã xác thực đặt lại mật khẩu.">
    <form onSubmit={submit} className="space-y-5" aria-busy={busy}>
      <label className="block text-sm font-semibold text-slate-700" htmlFor="recovery-email">Địa chỉ email<div className="relative mt-2"><Mail size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input id="recovery-email" name="email" type="email" autoComplete="email" maxLength={254} required disabled={busy} value={email} onChange={event => { setEmail(event.target.value); setError(''); }} placeholder="tenban@example.com" className="min-h-12 w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50" /></div></label>
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
      <button type="submit" disabled={busy || cooldown.remaining > 0} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">{busy ? <><Loader2 size={19} className="animate-spin" /> Đang gửi yêu cầu...</> : cooldown.remaining ? `Thử lại sau ${cooldown.remaining}s` : <>Gửi mã xác thực <ArrowRight size={19} /></>}</button>
    </form>
    <p className="mt-5 text-sm text-slate-500">Đã có mã OTP? <Link to="/reset-password" state={{ email: email.trim() }} className="font-semibold text-blue-600 hover:underline">Đặt lại mật khẩu</Link></p>
  </PasswordRecoveryLayout>;
}

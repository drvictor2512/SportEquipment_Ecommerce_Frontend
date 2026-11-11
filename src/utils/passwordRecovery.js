export const RESET_CODE_MESSAGE = 'Yêu cầu đã được tiếp nhận. Nếu tài khoản đủ điều kiện, bạn sẽ nhận được email chứa mã đặt lại mật khẩu. Hãy kiểm tra cả hộp thư rác.';

export function validatePasswordReset({ email, otp, newPassword, confirmPassword }) {
  if (!email.trim() || email.trim().length > 254) return 'Vui lòng nhập địa chỉ email hợp lệ, tối đa 254 ký tự.';
  if (!/^[0-9]{6}$/.test(otp.trim())) return 'Mã OTP phải gồm đúng 6 chữ số.';
  if (!newPassword.trim() || newPassword.length < 8) return 'Mật khẩu mới phải có ít nhất 8 ký tự.';
  if (new TextEncoder().encode(newPassword).length > 72) return 'Mật khẩu quá dài. Vui lòng dùng mật khẩu ngắn hơn.';
  if (newPassword !== confirmPassword) return 'Mật khẩu xác nhận không khớp.';
  return '';
}

export function resendDeadline(error, now = Date.now()) {
  const value = error?.response?.headers?.['retry-after'];
  if (value != null && String(value).trim() !== '') {
    const seconds = Number(value);
    if (Number.isFinite(seconds) && seconds >= 0) return now + seconds * 1000;
    const date = Date.parse(value);
    if (Number.isFinite(date) && date > now) return date;
  }
  return now + 60000;
}

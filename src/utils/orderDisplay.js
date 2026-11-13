export const orderStatuses = {
  PENDING: 'Chờ xác nhận', CONFIRMED: 'Đã xác nhận', SHIPPING: 'Đang giao hàng',
  COMPLETED: 'Hoàn thành', CANCELLED: 'Đã hủy',
};
export const orderActions = { CONFIRMED: 'Xác nhận đơn', SHIPPING: 'Giao hàng', COMPLETED: 'Hoàn thành đơn', CANCELLED: 'Hủy đơn hàng' };
export const paymentStatuses = { UNPAID: 'Chưa thanh toán', PAID: 'Đã thanh toán', CANCELLED: 'Đã hủy thanh toán' };
export const onlineStates = {
  PENDING: 'Chờ xác nhận thanh toán', SUCCEEDED: 'Thanh toán thành công', FAILED: 'Thanh toán thất bại',
  REQUIRES_RECONCILIATION: 'Thanh toán cần được kiểm tra', REFUND_REQUIRED: 'Cần xử lý hoàn tiền',
};
export const money = value => value == null ? 'Chưa xác định' : new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value));
export const dateTime = value => value ? new Date(/(?:Z|[+-]\d\d:\d\d)$/.test(value) ? value : `${value}Z`).toLocaleString('vi-VN') : '—';
export function nextStatuses(order) {
  if (!order) return [];
  if (order.paymentMethod === 'VNPAY' && order.paymentStatus !== 'PAID') return [];
  const next = { PENDING: ['CONFIRMED'], CONFIRMED: ['SHIPPING'], SHIPPING: ['COMPLETED'] }[order.status] || [];
  return order.paymentMethod === 'COD' && ['PENDING', 'CONFIRMED'].includes(order.status) ? [...next, 'CANCELLED'] : next;
}
// User có thể hủy: COD PENDING, hoặc VNPay PENDING+UNPAID khi link đã hết hạn (backend kiểm tra lại).
export const canCancelOrder = (order, payment) =>
  (order?.paymentMethod === 'COD' && order?.status === 'PENDING') ||
  (order?.paymentMethod === 'VNPAY' && order?.status === 'PENDING' && order?.paymentStatus === 'UNPAID' && payment?.linkExpired === true);

// The current backend's PaymentService.paymentId maps vnp_<64 hex> to VP<64 hex>.
// Keep this mapping here until OrderDTO exposes paymentId directly.
export const paymentIdForOrder = order => order?.paymentMethod === 'VNPAY' && /^vnp_[a-f0-9]{64}$/.test(order.id) ? `VP${order.id.slice(4)}` : null;
export function paymentExplanation(payment) {
  if (!payment) return '';
  if (payment.state === 'PENDING') return payment.linkExpired
    ? 'Liên kết đã hết hạn. Hệ thống sẽ tự hủy đơn chưa thanh toán và hoàn tồn kho. Hãy tải lại trạng thái sau ít phút.'
    : 'Đơn sẽ được xử lý sau khi hệ thống xác nhận đã nhận tiền.';
  if (payment.state === 'REQUIRES_RECONCILIATION') return 'Cửa hàng cần kiểm tra giao dịch này. Vui lòng liên hệ hỗ trợ trước khi thanh toán thêm.';
  if (payment.state === 'REFUND_REQUIRED') return 'Giao dịch cần được cửa hàng xử lý hoàn tiền. Vui lòng liên hệ hỗ trợ.';
  if (payment.state === 'FAILED') return 'Thanh toán đã được xác nhận thất bại. Bạn có thể đặt đơn mới từ giỏ hàng.';
  return 'Hệ thống đã xác nhận thanh toán thành công.';
}
export function safePaymentUrl(value) {
  try { const url = new URL(value); return url.protocol === 'https:' ? url.href : null; } catch { return null; }
}

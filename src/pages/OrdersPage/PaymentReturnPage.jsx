import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CreditCard, RefreshCw, CheckCircle2, CircleAlert } from 'lucide-react';
import { getPayment } from '../../api/orderApi';
import { useAuth } from '../../auth/useAuth';
import { apiError } from '../../utils/apiError';
import { money, dateTime, onlineStates, paymentExplanation, safePaymentUrl } from '../../utils/orderDisplay';
import '../../components/Commerce.css';
import './Orders.css';

export default function PaymentReturnPage() {
  const [params] = useSearchParams();
  const { user } = useAuth();
  let lastPayment;
  try { lastPayment = JSON.parse(sessionStorage.getItem(`checkout-result:${user?.id}`))?.payment?.id; } catch { /* No checkout in this tab. */ }
  const id = params.get('vnp_TxnRef') || params.get('paymentId') || lastPayment || '';
  return <PaymentResult key={id} id={id} />;
}
function PaymentResult({ id }) {
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let timer, polls = 0;
    const load = async () => {
      setError('');
      if (!id) { setError('Không có mã giao dịch. Mở chi tiết đơn mua để xem thanh toán.'); setLoading(false); return; }
      try {
        const response = await getPayment(id, { signal: controller.signal });
        if (controller.signal.aborted) return;
        if (!response.data?.data?.id) throw new Error('Chưa nhận được thông tin thanh toán.');
        const next = response.data.data; setPayment(next);
        // The browser's query string never determines a paid/failed result.
        if (next.state === 'PENDING' && ++polls < 10) timer = setTimeout(load, 3000);
      } catch (error) { if (!controller.signal.aborted) setError(apiError(error)); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    };
    timer = setTimeout(load, 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [id, revision]);
  const Icon = payment?.state === 'SUCCEEDED' ? CheckCircle2 : ['FAILED', 'REFUND_REQUIRED'].includes(payment?.state) ? CircleAlert : CreditCard;
  return <main className="commerce-page"><div className="commerce-card order-payment-result">
    <div className="order-payment-icon"><Icon size={40} /></div><p className="commerce-eyebrow">APEXSPORT / VNPay</p>
    <h1>{loading ? 'Đang kiểm tra thanh toán...' : payment ? onlineStates[payment.state] || payment.state : 'Kiểm tra thanh toán'}</h1>
    {error && <p role="alert" className="commerce-alert error">{error}</p>}
    {payment && <><p role="status">{paymentExplanation(payment)}</p><div className="order-info-line"><span>Số tiền</span><strong>{money(payment.amount)}</strong></div><div className="order-info-line"><span>Mã giao dịch</span><span className="order-wrap-text">{payment.id}</span></div>
      {payment.paidAt && <div className="order-info-line"><span>Thanh toán lúc</span><span>{dateTime(payment.paidAt)}</span></div>}
    </>}
    <p className="commerce-muted" style={{ margin: '24px 0' }}>Trang này hiển thị kết quả được hệ thống xác nhận. Nếu bạn đã thanh toán nhưng trạng thái chưa thay đổi, hãy kiểm tra lại sau.</p>
    <div className="commerce-actions"><button className="commerce-button" disabled={loading} onClick={() => { setLoading(true); setRevision(value => value + 1); }}><RefreshCw size={18} /> Kiểm tra lại</button>
      {payment?.orderId && <Link className="commerce-button primary" to={`/orders/${encodeURIComponent(payment.orderId)}`}>Xem đơn hàng</Link>}
      {payment?.state === 'PENDING' && !payment.linkExpired && safePaymentUrl(payment.paymentUrl) && <a className="commerce-button primary" href={safePaymentUrl(payment.paymentUrl)}>Tiếp tục thanh toán</a>}
      <Link className="commerce-button" to="/orders">Đơn mua của tôi</Link>
    </div>
  </div></main>;
}

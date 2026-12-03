import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { RefreshCw, ArrowLeft, CreditCard } from 'lucide-react';
import { getOrder, getPayment, cancelOrder, updateOrderStatus } from '../../api/orderApi';
import { apiError } from '../../utils/apiError';
import { canCancelOrder, nextStatuses, orderStatuses, orderActions, onlineStates, paymentIdForOrder, paymentExplanation, safePaymentUrl, vnpayCancelWarning } from '../../utils/orderDisplay';
import OrderContents from '../../components/OrderContents';
import '../../components/Commerce.css';
import './Orders.css';

export default function OrderDetailPage({ admin = false }) {
  const { id } = useParams();
  return <OrderDetail key={`${admin}:${id}`} id={id} admin={admin} />;
}
function OrderDetail({ id, admin }) {
  const [order, setOrder] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [notice, setNotice] = useState('');
  const [revision, setRevision] = useState(0);
  const [target, setTarget] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true); setError(''); setPaymentError('');
      try {
        const response = await getOrder(id, { signal: controller.signal });
        if (!response.data?.data?.id) throw new Error('Không nhận được thông tin đơn hàng.');
        if (controller.signal.aborted) return;
        const next = response.data.data; setOrder(next); setPayment(null);
        const paymentId = paymentIdForOrder(next);
        if (paymentId) {
          try { const result = await getPayment(paymentId, { signal: controller.signal }); if (!controller.signal.aborted) setPayment(result.data.data); }
          catch (error) { if (!controller.signal.aborted) setPaymentError(apiError(error)); }
        }
      } catch (error) { if (!controller.signal.aborted) { setOrder(null); setError(apiError(error)); } }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }, 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [id, revision]);
  const submitStatus = async () => {
    if (busy || !target) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = admin ? await updateOrderStatus(id, target) : await cancelOrder(id);
      setOrder(response.data.data); setNotice(target === 'CANCELLED' ? 'Đơn hàng đã được hủy.' : 'Đã cập nhật trạng thái đơn hàng.'); setTarget('');
    } catch (error) {
      setError(apiError(error)); setTarget('');
      // Read after conflicts/timeouts; never automatically repeat a mutation.
      try { setOrder((await getOrder(id)).data.data); } catch { /* Keep the last readable order and surface the mutation error. */ }
    } finally { setBusy(false); }
  };
  const content = <main className="commerce-page"><div className="commerce-wrap">
    <div className="commerce-heading"><div><Link to={admin ? '/admin/orders' : '/orders'} className="order-text-link"><ArrowLeft size={18} /> Danh sách đơn hàng</Link><h1 style={{ marginTop: 16 }}>Chi tiết đơn hàng</h1><p className="order-code order-wrap-text">{order?.orderCode || id}</p></div><button className="commerce-button" disabled={loading || busy} onClick={() => setRevision(value => value + 1)}><RefreshCw size={19} /> Tải lại</button></div>
    {error && <p role="alert" className="commerce-alert error">{error}</p>}{notice && <p role="status" className="commerce-alert success">{notice}</p>}
    {loading ? <p role="status" className="commerce-card commerce-empty">Đang tải chi tiết đơn hàng...</p> : order && <>
      {(admin ? nextStatuses(order).length > 0 : canCancelOrder(order, payment)) && <section className="commerce-card order-management"><div><h2>{admin ? 'Cập nhật xử lý đơn hàng' : 'Bạn muốn hủy đơn này?'}</h2><p className="commerce-muted">{admin ? (order.paymentMethod === 'VNPAY' && order.paymentStatus !== 'PAID' ? 'Đơn chưa được VNPay xác nhận thanh toán nên chưa thể xác nhận hay giao hàng. Bạn có thể hủy đơn để hoàn kho và mã giảm giá.' : 'Chọn bước tiếp theo để tiếp tục xử lý đơn.') : order?.paymentMethod === 'VNPAY' ? 'Link thanh toán đã hết hạn. Hủy đơn để hoàn kho và đặt lại đơn mới.' : 'Bạn có thể hủy đơn COD khi đơn chưa được xác nhận.'}</p></div><div className="commerce-actions">{(admin ? nextStatuses(order) : ['CANCELLED']).map(value => <button className={`commerce-button ${value === 'CANCELLED' ? 'danger' : 'primary'}`} key={value} disabled={busy} onClick={() => setTarget(value)}>{value === 'COMPLETED' && order.paymentMethod === 'COD' ? 'Hoàn thành & xác nhận đã thu tiền' : orderActions[value]}</button>)}</div></section>}
      {order.paymentMethod === 'VNPAY' && <section className="commerce-card order-payment-card"><h2><CreditCard size={23} /> Thanh toán VNPay</h2>{paymentError && <p role="alert" className="commerce-alert error">Chưa tải được giao dịch: {paymentError}</p>}
        {payment ? <><strong>{onlineStates[payment.state] || payment.state}</strong><p>{paymentExplanation(payment)}</p>{!admin && payment.state === 'PENDING' && !payment.linkExpired && safePaymentUrl(payment.paymentUrl) && <a className="commerce-button primary" href={safePaymentUrl(payment.paymentUrl)}>Tiếp tục thanh toán VNPay</a>}</> : <p className="commerce-muted">Trạng thái thanh toán của đơn được cập nhật khi hệ thống xác nhận giao dịch.</p>}
      </section>}
      <OrderContents order={order} admin={admin} />
    </>}
    {target && <div className="commerce-dialog-overlay"><section className="commerce-dialog" role="dialog" aria-modal="true" aria-labelledby="order-confirm-title"><h2 id="order-confirm-title">{target === 'CANCELLED' ? 'Xác nhận hủy đơn hàng?' : `Chuyển sang “${orderStatuses[target]}”?`}</h2><p>{target === 'COMPLETED' && order.paymentMethod === 'COD' ? 'Chỉ xác nhận khi hàng đã giao và bạn đã kiểm tra việc thu đủ tiền COD.' : target === 'CANCELLED' ? 'Sản phẩm và mã giảm giá sẽ được hoàn lại theo quy định của hệ thống. Giỏ hàng không được khôi phục tự động.' : 'Trạng thái mới sẽ được thông báo trong tiến trình đơn hàng.'}</p>{admin && target === 'CANCELLED' && vnpayCancelWarning(order, payment) && <p role="alert" className="commerce-alert error" style={{ marginTop: 16 }}>{vnpayCancelWarning(order, payment)}</p>}<div className="commerce-actions" style={{ marginTop: 24 }}><button className="commerce-button" disabled={busy} onClick={() => setTarget('')}>Quay lại</button><button className={`commerce-button ${target === 'CANCELLED' ? 'danger' : 'primary'}`} disabled={busy} onClick={submitStatus}>{busy ? 'Đang cập nhật...' : 'Xác nhận'}</button></div></section></div>}
  </div></main>;
  return content;
}

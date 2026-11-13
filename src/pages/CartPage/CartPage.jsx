import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Minus, Plus, RefreshCw } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { getGuestCart, updateGuestCartItem, removeGuestCartItem, clearGuestCart, getGuestSyncPending, GUEST_SYNC_KEY } from '../../utils/guestCart';
import { mergeGuestCart } from '../../utils/cartMerge';
import { getCart, updateCartItem, removeCartItem, clearCart } from '../../api/cartApi';
import { checkout, getOrder, getPayment } from '../../api/orderApi';
import apiClient from '../../api/apiClient';
import { apiError } from '../../utils/apiError';
import { refreshCheckoutResult } from '../../utils/checkoutResult';
import { orderStatuses, paymentStatuses, onlineStates, safePaymentUrl } from '../../utils/orderDisplay';
import '../../components/Commerce.css';

const currency = amount => amount == null ? 'Chưa xác định' : new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
const saved = key => { try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; } };
const guestView = () => {
  const cart = getGuestCart();
  return { ...cart, itemsTotal: cart.items.reduce((sum, item) => sum + Number(item.unitPrice) * item.quantity, 0),
    totalQuantity: cart.items.reduce((sum, item) => sum + item.quantity, 0), checkoutReady: false };
};

export default function CartPage() {
  const { user, loading, cartMergeNotice } = useAuth();
  if (loading) return <main className="commerce-page" role="status">Đang kiểm tra phiên đăng nhập...</main>;
  return <CartWorkspace key={user?.id || 'guest'} user={user} mergeNotice={cartMergeNotice} />;
}

function CartWorkspace({ user, mergeNotice }) {
  const navigate = useNavigate();
  const pendingKey = `checkout-pending:${user?.id}`;
  const resultKey = `checkout-result:${user?.id}`;
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loginPrompt, setLoginPrompt] = useState(false);
  const [pending, setPending] = useState(() => user ? saved(pendingKey) : null);
  const [result, setResult] = useState(() => user ? saved(resultKey) : null);
  const [resultVerified, setResultVerified] = useState(false);
  const [checkingResult, setCheckingResult] = useState(() => !!result);
  const [method, setMethod] = useState('COD');
  const [recipient, setRecipient] = useState({ name: user?.fullName || '', phone: user?.phone || '', address: user?.address || '' });
  const [coupon, setCoupon] = useState('');
  const [preview, setPreview] = useState(null);
  const [leftovers, setLeftovers] = useState(() => getGuestCart().items);
  const load = useCallback(async () => {
    setLoading(true);
    try { setCart(user ? (await getCart()).data.data : guestView()); }
    catch (error) { setCart(null); setError(apiError(error)); }
    finally { setLoading(false); }
  }, [user]);
  useEffect(() => {
    const timer = setTimeout(load, 0);
    const changed = () => { if (!user) setCart(guestView()); setLeftovers(getGuestCart().items); };
    window.addEventListener('storage', changed); window.addEventListener('cart:changed', changed);
    return () => { clearTimeout(timer); window.removeEventListener('storage', changed); window.removeEventListener('cart:changed', changed); };
  }, [load, user]);
  const verifyResult = useCallback(async (snapshot, signal) => {
    setCheckingResult(true); setResultVerified(false); setError('');
    try {
      const next = await refreshCheckoutResult(snapshot,
        id => getOrder(id, { signal }), id => getPayment(id, { signal }));
      if (signal?.aborted) return;
      if (next) {
        sessionStorage.setItem(resultKey, JSON.stringify(next));
        setResult(next); setResultVerified(true);
      } else {
        sessionStorage.removeItem(resultKey); setResult(null);
        setNotice('Đơn hàng vừa đặt không còn tồn tại. Đã gỡ thông tin đơn cũ khỏi trình duyệt.');
      }
    } catch (error) {
      if (!signal?.aborted) setError(`Chưa thể kiểm tra đơn vừa đặt: ${apiError(error)}`);
    } finally { if (!signal?.aborted) setCheckingResult(false); }
  }, [resultKey]);
  useEffect(() => {
    if (!user) return;
    const snapshot = saved(resultKey);
    if (!snapshot) return;
    const controller = new AbortController();
    const timer = setTimeout(() => verifyResult(snapshot, controller.signal), 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [user, resultKey, verifyResult]);
  const mutate = async action => {
    if (working || pending) return;
    setWorking(true); setError(''); setPreview(null);
    try { const response = await action(); setCart(user ? response.data.data : guestView()); }
    catch (error) { setError(apiError(error)); if (user) await load(); }
    finally { setWorking(false); }
  };
  const applyCoupon = async () => {
    if (!user) { setLoginPrompt(true); return; }
    setWorking(true); setError(''); setPreview(null);
    try { setPreview((await apiClient.post('/api/coupons/preview', { code: coupon.trim(), orderAmount: cart.itemsTotal })).data.data); }
    catch (error) { setError(apiError(error)); }
    finally { setWorking(false); }
  };
  const placeOrder = async event => {
    event.preventDefault();
    if (!user) { setLoginPrompt(true); return; }
    if (working || checkingResult || (!pending && (!cart?.checkoutReady || cart.cartVersion == null))) return;
    setWorking(true); setError('');
    const attempt = pending || { method, key: crypto.randomUUID(), payload: { cartVersion: cart.cartVersion,
      recipient: { name: recipient.name.trim(), phone: recipient.phone.trim(), address: recipient.address.trim() },
      ...(coupon.trim() ? { couponCode: coupon.trim().toUpperCase() } : {}) } };
    try {
      sessionStorage.setItem(pendingKey, JSON.stringify(attempt)); setPending(attempt);
      const response = await checkout(attempt.method, attempt.payload, attempt.key);
      const data = response.data.data;
      const order = attempt.method === 'VNPAY' ? data.order : data;
      if (!order?.id) throw new Error('Chưa nhận được thông tin đơn hàng. Vui lòng kiểm tra lại.');
      const next = { order, payment: data.payment || null };
      sessionStorage.setItem(resultKey, JSON.stringify(next)); setResult(next); setResultVerified(true);
      sessionStorage.removeItem(pendingKey); setPending(null); setPreview(null);
      const paymentUrl = attempt.method === 'VNPAY' ? safePaymentUrl(next.payment?.paymentUrl) : null;
      if (paymentUrl) {
        window.location.assign(paymentUrl);
      } else {
        sessionStorage.removeItem(resultKey);
        navigate('/orders', { replace: true, state: { checkoutSuccess: true } });
      }
    } catch (error) {
      const status = error.response?.status;
      if (status && status < 500) { sessionStorage.removeItem(pendingKey); setPending(null); await load(); }
      setError(apiError(error));
    } finally { setWorking(false); }
  };
  const checkResult = async () => {
    setWorking(true); setError('');
    try { await verifyResult(result); }
    finally { setWorking(false); }
  };
  const transfer = async () => {
    setWorking(true); setError('');
    try { setNotice(await mergeGuestCart(user.id) || 'Đã chuyển giỏ tạm vào tài khoản.'); setLeftovers(getGuestCart().items); await load(); }
    catch (error) { setError(apiError(error)); }
    finally { setWorking(false); }
  };
  const disabled = working || !!pending || checkingResult;
  return <main className="commerce-page"><div className="commerce-wrap">
    <div className="commerce-heading"><div><p className="commerce-eyebrow">APEXSPORT / Giỏ hàng</p><h1>Giỏ hàng của bạn</h1><p className="commerce-muted">{user ? 'Kiểm tra sản phẩm và hoàn tất đơn hàng.' : 'Giỏ hàng được lưu trên trình duyệt. Đăng nhập để đặt hàng.'}</p></div><Link className="commerce-button" to="/catalog">← Tiếp tục mua sắm</Link></div>
    {error && <div className="commerce-alert error" role="alert">{error}</div>}
    {(notice || mergeNotice) && <div className="commerce-alert" role="status">{notice || mergeNotice}</div>}
    {pending && <div className="commerce-alert">Kết quả lần đặt hàng trước chưa rõ. Hãy bấm “Kiểm tra đơn vừa đặt” để kiểm tra lại yêu cầu đó, tránh tạo đơn trùng.</div>}
    {checkingResult && <div className="commerce-alert" role="status">Đang kiểm tra đơn hàng vừa đặt với máy chủ...</div>}
    {result && !resultVerified && !checkingResult && <button className="commerce-button" style={{ marginBottom: 24 }} disabled={working} onClick={checkResult}><RefreshCw size={18} /> Kiểm tra lại đơn vừa đặt</button>}
    {result && resultVerified && <section className="commerce-card" style={{ marginBottom: 24 }}><h2>Đơn hàng vừa đặt</h2><p>Mã đơn: <strong style={{ overflowWrap: 'anywhere' }}>{result.order.orderCode || result.order.id}</strong></p><p>Trạng thái: {orderStatuses[result.order.status] || result.order.status} · Thanh toán: {paymentStatuses[result.order.paymentStatus] || result.order.paymentStatus}</p><p>Tổng đơn: <strong>{currency(result.order.grandTotal)}</strong>{result.payment && ` · VNPay: ${onlineStates[result.payment.state] || result.payment.state}`}</p><div className="commerce-actions" style={{ marginTop: 16 }}><button className="commerce-button" onClick={checkResult} disabled={working}><RefreshCw size={18} /> Kiểm tra trạng thái</button><Link className="commerce-button" to={`/orders/${encodeURIComponent(result.order.id)}`}>Xem chi tiết đơn</Link>{result.payment && <Link className="commerce-button" to={`/payments/return?paymentId=${encodeURIComponent(result.payment.id)}`}>Xem kết quả thanh toán</Link>}{result.payment?.state === 'PENDING' && !result.payment.linkExpired && safePaymentUrl(result.payment.paymentUrl) && <a className="commerce-button primary" href={safePaymentUrl(result.payment.paymentUrl)}>Tiếp tục thanh toán VNPay</a>}</div></section>}
    {user && leftovers.length > 0 && <section className="commerce-card" style={{ marginBottom: 24 }}><h2>Sản phẩm còn trong giỏ tạm</h2><p className="commerce-muted">Sản phẩm chưa chuyển được vẫn được giữ lại. Nếu kết nối bị ngắt lúc chuyển, hãy kiểm tra giỏ tài khoản trước khi thêm lại.</p>{leftovers.map(item => <div key={item.productId} className="commerce-line"><span>{item.productName} × {item.quantity}{getGuestSyncPending()?.productId === item.productId && ' — cần kiểm tra giỏ tài khoản'}</span><button className="commerce-button" disabled={working} onClick={() => { removeGuestCartItem(item.productId); if (getGuestSyncPending()?.productId === item.productId) localStorage.removeItem(GUEST_SYNC_KEY); setLeftovers(getGuestCart().items); }}>Bỏ khỏi giỏ tạm</button></div>)}<button className="commerce-button" disabled={disabled} onClick={transfer}>Chuyển các sản phẩm còn lại</button></section>}
    <div className="commerce-grid"><div className="commerce-stack"><section className="commerce-card"><div className="commerce-heading"><h2><ShoppingBag style={{ display: 'inline', marginRight: 8 }} />Sản phẩm <span className="commerce-pill">{cart?.totalQuantity || 0}</span></h2><button className="commerce-button" disabled={disabled || !cart?.items?.length} onClick={() => mutate(user ? clearCart : async () => clearGuestCart())}>Làm trống giỏ</button></div>
      {loading ? <p role="status" className="commerce-empty">Đang tải giỏ hàng...</p> : !cart ? <button className="commerce-button" onClick={load}>Tải lại giỏ hàng</button> : !cart.items.length ? <div className="commerce-empty"><ShoppingBag size={48} style={{ margin: '0 auto 16px' }} /><p>Giỏ hàng đang trống.</p><Link to="/catalog" className="commerce-button primary" style={{ marginTop: 16 }}>Khám phá sản phẩm</Link></div> : cart.items.map(item => <article className="commerce-cart-item" key={item.productId}>
        {item.imageUrl ? <img src={item.imageUrl} alt={item.productName || 'Sản phẩm'} /> : <div style={{ textAlign: 'center' }}><ShoppingBag size={42} /></div>}
        <div><h3><Link to={`/product/${item.productId}`}>{item.productName || 'Sản phẩm không còn hiển thị'}</Link></h3><p className="commerce-muted">{currency(item.unitPrice)} / sản phẩm</p>{item.availability !== 'AVAILABLE' && <p role="status" style={{ color: '#be123c' }}>{item.message || 'Sản phẩm không đủ điều kiện đặt hàng. Hãy giảm số lượng hoặc xóa.'}</p>}
          <div className="commerce-quantity"><button aria-label={`Giảm số lượng ${item.productName}`} disabled={disabled || item.quantity <= 1} onClick={() => mutate(user ? () => updateCartItem(item.productId, { quantity: item.quantity - 1 }) : async () => updateGuestCartItem(item.productId, item.quantity - 1))}><Minus size={18} /></button><strong>{item.quantity}</strong><button aria-label={`Tăng số lượng ${item.productName}`} disabled={disabled || item.quantity >= 999 || item.availability !== 'AVAILABLE' || item.quantity >= item.stockQuantity} onClick={() => mutate(user ? () => updateCartItem(item.productId, { quantity: item.quantity + 1 }) : async () => updateGuestCartItem(item.productId, item.quantity + 1))}><Plus size={18} /></button></div></div>
        <div><p className="commerce-price">{currency(item.unitPrice == null ? null : Number(item.unitPrice) * item.quantity)}</p><button className="commerce-button danger" style={{ marginTop: 12 }} disabled={disabled} onClick={() => mutate(user ? () => removeCartItem(item.productId) : async () => removeGuestCartItem(item.productId))}><Trash2 size={18} /> Xóa</button></div>
      </article>)}
    </section></div><form onSubmit={placeOrder} className="commerce-stack">
      {user && <section className="commerce-card"><h2>Thông tin nhận hàng</h2><fieldset disabled={disabled} className="commerce-stack"><label>Họ và tên<input required maxLength={100} value={recipient.name} onChange={event => setRecipient({ ...recipient, name: event.target.value })} autoComplete="name" /></label><label>Số điện thoại<input required type="tel" pattern="(0|\+84)[0-9]{9}" placeholder="0901234567" value={recipient.phone} onChange={event => setRecipient({ ...recipient, phone: event.target.value })} autoComplete="tel" /></label><label>Địa chỉ nhận hàng<textarea required rows={3} maxLength={500} value={recipient.address} onChange={event => setRecipient({ ...recipient, address: event.target.value })} autoComplete="street-address" /></label></fieldset></section>}
      <section className="commerce-card"><h2>Tóm tắt đơn hàng</h2><div className="commerce-line"><span>Tiền sản phẩm</span><strong>{currency(cart?.itemsTotal)}</strong></div>
        {user && <div className="commerce-stack" style={{ margin: '20px 0' }}><label>Mã giảm giá<input disabled={disabled} maxLength={64} value={coupon} onChange={event => { setCoupon(event.target.value); setPreview(null); }} placeholder="Nhập mã nếu có" /></label><button type="button" className="commerce-button" onClick={() => { setCoupon(''); setPreview(null); }} disabled={disabled || !coupon}>Bỏ mã giảm giá</button><button type="button" className="commerce-button" disabled={disabled || !coupon.trim() || !cart?.itemsTotal} onClick={applyCoupon}>Kiểm tra mã</button>{preview && <p className="commerce-alert success">{preview.code}: giảm {currency(preview.discountAmount)}. Tiền hàng sau giảm {currency(preview.payableAmount)}.</p>}</div>}
        {preview && <div className="commerce-line"><span>Tiền hàng sau giảm</span><strong>{currency(preview.payableAmount)}</strong></div>}<p className="commerce-muted">Phí giao hàng và tổng thanh toán sẽ được hệ thống tính khi tạo đơn. Giá và tồn kho được kiểm tra lại trước khi đặt hàng.</p>
        {user && <fieldset disabled={disabled} className="commerce-stack" style={{ margin: '20px 0' }}><legend style={{ fontWeight: 700, marginBottom: 12 }}>Phương thức thanh toán</legend>{[['COD', 'Thanh toán khi nhận hàng'], ['VNPAY', 'VNPay Sandbox']].map(([value, label]) => <label className="commerce-radio" key={value}><input type="radio" name="payment" value={value} checked={method === value} onChange={() => setMethod(value)} />{label}</label>)}</fieldset>}
        {user && <button type="submit" className="commerce-button primary" style={{ width: '100%', marginTop: 20 }} disabled={working || checkingResult || loading || (!pending && !cart?.checkoutReady)}>{working ? 'Đang xử lý...' : pending ? 'Kiểm tra đơn vừa đặt' : method === 'VNPAY' ? 'Đặt hàng và mở VNPay' : 'Đặt hàng COD'}</button>}
        {!user && <button type="button" className="commerce-button primary" style={{ width: '100%', marginTop: 20 }} disabled={!cart?.items?.length} onClick={() => setLoginPrompt(true)}>Đăng nhập để thanh toán</button>}
      </section></form></div>
    {loginPrompt && <div className="commerce-dialog-overlay"><section className="commerce-dialog" role="dialog" aria-modal="true" aria-labelledby="cart-login-title"><h2 id="cart-login-title">Đăng nhập để đặt hàng</h2><p>Giỏ hàng tạm của bạn sẽ được chuyển vào tài khoản khi đăng nhập.</p><div className="commerce-actions" style={{ marginTop: 24 }}><Link to="/login" state={{ from: '/cart' }} className="commerce-button primary">Đăng nhập</Link><button className="commerce-button" onClick={() => setLoginPrompt(false)}>Tiếp tục xem giỏ hàng</button></div></section></div>}
  </div></main>;
}

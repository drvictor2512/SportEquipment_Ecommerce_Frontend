import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Package, RefreshCw, Search, ArrowRight } from 'lucide-react';
import { getMyOrders, getAdminOrders } from '../../api/orderApi';
import { apiError } from '../../utils/apiError';
import { money, dateTime, orderStatuses, paymentStatuses } from '../../utils/orderDisplay';
import '../../components/Commerce.css';
import './Orders.css';

export default function OrdersPage({ admin = false }) {
  const location = useLocation();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true); setError('');
      try {
        const response = await (admin ? getAdminOrders : getMyOrders)({ page, size: 10, ...(status ? { status } : {}) }, { signal: controller.signal });
        if (!Array.isArray(response.data?.data?.content)) throw new Error('Danh sách đơn hàng không hợp lệ.');
        if (!controller.signal.aborted) setData(response.data.data);
      } catch (error) { if (!controller.signal.aborted) { setData(null); setError(apiError(error)); } }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }, 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [admin, status, page, revision]);
  const visible = data?.content.filter(order => `${order.orderCode} ${order.id} ${order.recipient?.name || ''} ${order.recipient?.phone || ''}`.toLowerCase().includes(search.trim().toLowerCase())) || [];
  const base = admin ? '/admin/orders' : '/orders';
  const content = <main className="commerce-page"><div className="commerce-wrap">
    <div className="commerce-heading"><div><p className="commerce-eyebrow">{admin ? 'Quản trị / Vận hành' : 'APEXSPORT / Mua sắm'}</p><h1>{admin ? 'Quản lý đơn hàng' : 'Đơn mua của bạn'}</h1><p className="commerce-muted">{admin ? 'Theo dõi thanh toán, xác nhận và xử lý giao hàng.' : 'Xem chi tiết, theo dõi giao hàng và thanh toán của bạn.'}</p></div>
      <div className="commerce-actions">{!admin && <Link to="/catalog" className="commerce-button">Tiếp tục mua sắm</Link>}<button className="commerce-button" disabled={loading} onClick={() => setRevision(value => value + 1)}><RefreshCw size={19} /> Tải lại</button></div>
    </div>
    {!admin && location.state?.checkoutSuccess && <p role="status" className="commerce-alert success">Đặt hàng thành công. Bạn có thể theo dõi đơn hàng tại đây.</p>}
    <section className="commerce-card order-filters"><label>Trạng thái đơn<select value={status} onChange={event => { setStatus(event.target.value); setPage(0); }}><option value="">Tất cả trạng thái</option>{Object.entries(orderStatuses).map(([key, title]) => <option value={key} key={key}>{title}</option>)}</select></label>
      <label><span><Search size={17} /> Tìm trong trang hiện tại</span><input type="search" placeholder={admin ? 'Mã đơn, người nhận, số điện thoại...' : 'Nhập mã đơn hàng...'} value={search} onChange={event => setSearch(event.target.value)} /></label>
    </section>
    {error && <p role="alert" className="commerce-alert error">{error}</p>}
    {loading ? <p role="status" className="commerce-card commerce-empty">Đang tải đơn hàng...</p> : !error && <>
      <div className="order-cards">{visible.map(order => <article className="commerce-card order-list-card" key={order.id}>
        <div className="commerce-heading"><div><Link to={`${base}/${encodeURIComponent(order.id)}`} className="order-code">{order.orderCode || order.id}</Link><p className="commerce-muted">{dateTime(order.createdAt)}{admin && ` · ${order.recipient?.name || 'Chưa có tên người nhận'}`}</p></div><span className={`order-badge ${order.status.toLowerCase()}`}>{orderStatuses[order.status] || order.status}</span></div>
        <div className="order-list-summary"><div><strong>{order.items?.[0]?.productName || 'Đơn hàng'}</strong>{(order.items?.length || 0) > 1 && <p className="commerce-muted">và {order.items.length - 1} sản phẩm khác</p>}<p>{order.items?.reduce((total, item) => total + item.quantity, 0) || 0} sản phẩm · {order.paymentMethod}</p></div>
          <div><strong className="commerce-price">{money(order.grandTotal)}</strong><p className={order.paymentStatus === 'PAID' ? 'order-paid' : 'commerce-muted'}>{paymentStatuses[order.paymentStatus] || order.paymentStatus}</p></div>
          <Link to={`${base}/${encodeURIComponent(order.id)}`} className="commerce-button primary">{admin ? 'Xử lý đơn' : 'Xem chi tiết'} <ArrowRight size={18} /></Link>
        </div>
      </article>)}</div>
      {!visible.length && <div className="commerce-card commerce-empty"><Package size={46} style={{ margin: '0 auto 16px' }} /><h2>Chưa có đơn hàng phù hợp</h2><p>{search ? 'Thử đổi từ khóa tìm kiếm trong trang này.' : 'Đơn hàng sẽ xuất hiện tại đây khi được tạo.'}</p></div>}
      <div className="commerce-line order-pagination"><span>{data?.totalElements || 0} đơn · Trang {page + 1}/{Math.max(1, data?.totalPages || 0)}</span><div className="commerce-actions"><button className="commerce-button" disabled={page === 0} onClick={() => setPage(page - 1)}>Trước</button><button className="commerce-button" disabled={page + 1 >= (data?.totalPages || 0)} onClick={() => setPage(page + 1)}>Tiếp</button></div></div>
    </>}
  </div></main>;
  return content;
}

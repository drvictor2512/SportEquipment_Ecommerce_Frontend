import { Link } from 'react-router-dom';
import { ShoppingBag, MapPin, TicketPercent } from 'lucide-react';
import { dateTime, money, orderStatuses, paymentStatuses } from '../utils/orderDisplay';

export default function OrderContents({ order, admin = false }) {
  return <div className="commerce-grid order-detail-grid">
    <section className="commerce-card">
      <div className="commerce-heading"><h2><ShoppingBag size={23} /> Sản phẩm trong đơn</h2><span className={`order-badge ${order.status.toLowerCase()}`}>{orderStatuses[order.status] || order.status}</span></div>
      <div className="order-product-list">{order.items?.map(item => <article className="order-product" key={item.productId}>
        {item.imageUrl ? <img src={item.imageUrl} alt={item.productName} /> : <div className="order-product-placeholder"><ShoppingBag size={32} /></div>}
        <div><Link to={`/product/${encodeURIComponent(item.productId)}`} className="order-product-name">{item.productName}</Link><p className="commerce-muted">{money(item.unitPrice)} × {item.quantity}</p>
          {!admin && order.status === 'COMPLETED' && order.paymentStatus === 'PAID' && <Link to={`/product/${encodeURIComponent(item.productId)}#write-review`} className="order-text-link">Đánh giá sản phẩm →</Link>}
        </div><strong>{money(item.subtotal)}</strong>
      </article>)}</div>
      <div className="order-costs"><div><span>Tiền sản phẩm</span><strong>{money(order.itemsTotal)}</strong></div>
        {order.coupon && <p className="order-coupon"><TicketPercent size={19} /> Mã đã áp dụng: <strong>{order.coupon.code}</strong></p>}
        <div><span>Giảm giá</span><strong className="order-discount">−{money(order.discountAmount)}</strong></div>
        <div><span>Phí giao hàng</span><strong>{money(order.shippingFee)}</strong></div>
        <div className="order-grand-total"><span>Tổng thanh toán</span><strong>{money(order.grandTotal)}</strong></div>
      </div>
    </section>
    <div className="commerce-stack"><section className="commerce-card"><h2><MapPin size={23} /> Thông tin nhận hàng</h2>
      <p><strong>{order.recipient?.name}</strong></p><p>{order.recipient?.phone}</p><p className="order-wrap-text">{order.recipient?.address}</p>
      <div className="order-info-line"><span>Phương thức</span><strong>{order.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng' : 'VNPay'}</strong></div>
      <div className="order-info-line"><span>Thanh toán</span><strong>{paymentStatuses[order.paymentStatus] || order.paymentStatus}</strong></div>
      <div className="order-info-line"><span>Ngày đặt</span><span>{dateTime(order.createdAt)}</span></div>
    </section><section className="commerce-card"><h2>Tiến trình đơn hàng</h2><ol className="order-timeline">{order.history?.length ? order.history.map((event, index) => <li key={`${event.at}:${index}`}><strong>{orderStatuses[event.status] || event.status}</strong><time>{dateTime(event.at)}</time></li>) : <li><strong>{orderStatuses[order.status] || order.status}</strong><time>{dateTime(order.updatedAt)}</time></li>}</ol></section></div>
  </div>;
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, FileText, Wallet, RefreshCw, CheckCircle2, Tag } from 'lucide-react';
import { getAdminDashboard } from '../../../api/dashboardApi';
import { apiError } from '../../../utils/apiError';
import { money, dateTime, orderStatuses } from '../../../utils/orderDisplay';
import '../../Commerce.css';

const count = value => new Intl.NumberFormat('vi-VN').format(value);
const statusColors = { COMPLETED: '#10b981', CONFIRMED: '#2563eb', SHIPPING: '#94a3b8', CANCELLED: '#f43f5e', PENDING: '#38bdf8' };

// Match the API's UTC calendar and exclusive end date.
export function dashboardRange(filter, now = new Date()) {
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const from = new Date(today);
  if (filter === 'month') from.setUTCDate(1);
  else from.setUTCDate(from.getUTCDate() - (filter === '30days' ? 29 : 6));
  const to = new Date(today);
  to.setUTCDate(to.getUTCDate() + 1);
  return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) };
}

function validateDashboard(payload) {
  const numeric = value => value != null && value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0;
  const validRevenue = value => value && ['completedOrderCount', 'itemsTotal', 'discountAmount', 'netItemsTotal', 'shippingFee', 'collectedTotal'].every(key => numeric(value[key]));
  if (!payload || payload.currency !== 'VND' || payload.timeZone !== 'UTC'
      || !numeric(payload.createdOrderCount) || !validRevenue(payload.revenue)
      || !payload.createdOrdersByCurrentStatus || !Object.keys(orderStatuses).every(key => numeric(payload.createdOrdersByCurrentStatus[key]))
      || !Array.isArray(payload.daily) || !payload.daily.length
      || !payload.daily.every(day => /^\d{4}-\d{2}-\d{2}$/.test(day.date) && numeric(day.createdOrderCount) && validRevenue(day.revenue))) {
    throw new Error('Dữ liệu thống kê từ máy chủ không hợp lệ. Vui lòng tải lại.');
  }
  return payload;
}

function exportReport(data) {
  const rows = [['Ngày (UTC)', 'Đơn đã tạo', 'Đơn hoàn tất', 'Tiền hàng', 'Giảm giá', 'Tiền hàng sau giảm', 'Phí vận chuyển', 'Tổng thu (VND)'],
    ...data.daily.map(day => [day.date, day.createdOrderCount, day.revenue.completedOrderCount, day.revenue.itemsTotal,
      day.revenue.discountAmount, day.revenue.netItemsTotal, day.revenue.shippingFee, day.revenue.collectedTotal])];
  const url = URL.createObjectURL(new Blob(['\uFEFF', rows.map(row => row.join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `apexsport-orders-${data.from}-${data.toExclusive}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function AdminDashboardPage() {
  const [filter, setFilter] = useState('7days');
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setState({ loading: true, data: null, error: '' });
      try {
        const response = await getAdminDashboard(dashboardRange(filter), { signal: controller.signal });
        const data = validateDashboard(response.data?.data);
        if (!controller.signal.aborted) setState({ loading: false, data, error: '' });
      } catch (error) {
        if (!controller.signal.aborted) setState({ loading: false, data: null, error: apiError(error) });
      }
    }, 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [filter, revision]);
  const { loading, data, error } = state;
  const changeFilter = value => {
    if (value === filter) return;
    setState({ loading: true, data: null, error: '' });
    setFilter(value);
  };
  const reload = () => { setState({ loading: true, data: null, error: '' }); setRevision(value => value + 1); };
  const revenue = data?.revenue;
  const maxRevenue = Math.max(1, ...(data?.daily.map(day => Number(day.revenue.collectedTotal)) || []));
  const peak = data?.daily.reduce((best, day) => Number(day.revenue.collectedTotal) > Number(best.revenue.collectedTotal) ? day : best);
  const metrics = data ? [
    ['Số đơn hàng đã tạo', count(data.createdOrderCount), 'Đơn hàng được tạo trong kỳ', FileText],
    ['Tổng thu', money(revenue.collectedTotal), 'Đơn hoàn tất, đã thu tiền; gồm phí giao hàng', Wallet],
    ['Đơn hàng hoàn tất', count(revenue.completedOrderCount), 'Theo ngày hoàn tất trong kỳ', CheckCircle2],
    ['Doanh thu thuần sản phẩm', money(revenue.netItemsTotal), 'Tiền hàng sau giảm giá, chưa gồm phí giao hàng', Tag],
  ] : [];
  return <main className="commerce-page"><div className="commerce-wrap">
    <div className="commerce-heading"><div><p className="commerce-eyebrow">Điều hành hệ thống · Dữ liệu máy chủ</p><h1>Trung tâm điều hành hiệu suất</h1><p>Thống kê đơn hàng (COD & VNPay) · VND · Ngày theo UTC</p></div>
      <div className="commerce-actions"><div className="dashboard-filters" aria-label="Khoảng thời gian thống kê">
        {[['7days', '7 ngày qua'], ['30days', '30 ngày qua'], ['month', 'Tháng này']].map(([value, label]) => <button key={value} aria-pressed={filter === value} className={filter === value ? 'active' : ''} onClick={() => changeFilter(value)}>{label}</button>)}
      </div><button className="commerce-button" onClick={reload} disabled={loading}><RefreshCw size={17} /> Tải lại</button><button className="commerce-button primary" disabled={loading || !data} onClick={() => exportReport(data)}><Download size={17} /> Xuất báo cáo</button></div>
    </div>
    {loading && <div className="commerce-card commerce-empty" role="status">Đang tải số liệu từ máy chủ...</div>}
    {error && <div className="commerce-alert error" role="alert"><p>Không thể tải thống kê: {error}</p><button className="commerce-button" onClick={reload}>Thử lại</button></div>}
    {data && <>
      <div className="dashboard-metrics">{metrics.map(([label, value, detail, Icon]) => <section className="commerce-card dashboard-metric" key={label}><div><span>{label}</span><Icon size={21} /></div><strong>{value}</strong><small>{detail}</small></section>)}</div>
      <div className="dashboard-columns">
        <section className="commerce-card"><h2>Xu hướng doanh số hàng ngày</h2><p className="dashboard-description">Tổng thu từ đơn hoàn tất theo ngày; số đơn mới hiển thị dưới mỗi cột.</p>
          {Number(revenue.collectedTotal) === 0 && <p className="commerce-alert">Chưa phát sinh doanh thu từ đơn hàng hoàn tất trong kỳ này.</p>}
          <div className="dashboard-chart" role="list" aria-label="Tổng thu và số đơn theo ngày UTC">{data.daily.map(day => <div className="dashboard-day" key={day.date} role="listitem" tabIndex={0} aria-label={`${day.date}: ${money(day.revenue.collectedTotal)}, ${count(day.createdOrderCount)} đơn mới`} title={`${day.date}: ${money(day.revenue.collectedTotal)} · ${count(day.createdOrderCount)} đơn mới`}>
            <div className="dashboard-bar-space"><div className="dashboard-bar" style={{ height: `${Number(day.revenue.collectedTotal) / maxRevenue * 100}%` }} /></div><small>{day.date.slice(8)}/{day.date.slice(5, 7)}</small><span>{count(day.createdOrderCount)} đơn</span>
          </div>)}</div>
          <div className="dashboard-summary"><div><small>Ngày có tổng thu cao nhất</small><strong>{Number(revenue.collectedTotal) > 0 ? money(peak.revenue.collectedTotal) : 'Chưa phát sinh'}</strong><small>{Number(revenue.collectedTotal) > 0 ? peak.date : 'Trong khoảng thời gian đã chọn'}</small></div>
            <div><small>Giá trị trung bình / đơn hoàn tất</small><strong>{revenue.averageOrderValue == null ? 'Chưa phát sinh' : money(revenue.averageOrderValue)}</strong></div>
            <div><small>Giảm giá đã áp dụng</small><strong>{money(revenue.discountAmount)}</strong></div>
          </div>
        </section>
        <section className="commerce-card"><h2>Tiến trình đơn hàng</h2><p className="dashboard-description">Trạng thái hiện tại của {count(data.createdOrderCount)} đơn hàng được tạo trong kỳ.</p>
          <div className="dashboard-status-bar">{Object.keys(statusColors).map(status => <div key={status} title={orderStatuses[status]} style={{ width: `${data.createdOrderCount ? Number(data.createdOrdersByCurrentStatus[status]) / data.createdOrderCount * 100 : 0}%`, background: statusColors[status] }} />)}</div>
          {Object.entries(statusColors).map(([status, color]) => { const total = Number(data.createdOrdersByCurrentStatus[status]); return <div className="dashboard-status-row" key={status}><i style={{ background: color }} /><span>{orderStatuses[status]}</span><div><strong>{count(total)}</strong><small>{data.createdOrderCount ? (total / data.createdOrderCount * 100).toFixed(1) : '0.0'}%</small></div></div>; })}
          {!data.createdOrderCount && <p className="dashboard-description">Chưa có đơn hàng được tạo trong kỳ này.</p>}
          <Link to="/admin/orders" className="dashboard-order-link">Xem chi tiết đơn hàng <ArrowRight size={17} /></Link>
        </section>
      </div>
      <p className="dashboard-footnote">Cập nhật: {dateTime(data.generatedAt)} · Thống kê đơn hàng COD và VNPay (VND). Doanh thu được ghi nhận theo ngày hoàn tất; số đơn mới được tính theo ngày tạo.</p>
    </>}
  </div></main>;
}

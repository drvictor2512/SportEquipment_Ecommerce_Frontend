import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCw, Pencil, Trash2, X, TicketPercent } from 'lucide-react';
import { getCoupons, createCoupon, updateCoupon, deleteCoupon } from '../../../api/couponApi';
import { backendDate, couponPayload, couponValidity, localDateInput } from '../../../utils/couponForm';
import { apiError } from '../../../utils/apiError';
import '../../Commerce.css';

const currency = value => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value || 0));
const emptyForm = () => ({ code: '', discountType: 'PERCENT', discountValue: '', minOrderAmount: '0', maxDiscountAmount: '',
  startDate: localDateInput(new Date()), endDate: localDateInput(new Date(Date.now() + 30 * 86400000)), usageLimit: '100', status: 'ACTIVE' });

export default function AdminCouponManagementPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [type, setType] = useState('ALL');
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getCoupons();
      const list = response.data?.data;
      if (!Array.isArray(list)) throw new Error('Danh sách mã giảm giá trả về không hợp lệ.');
      setCoupons(list);
    } catch (error) { setError(apiError(error)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { const timer = setTimeout(load, 0); return () => clearTimeout(timer); }, [load]);
  useEffect(() => {
    if (!dialog) return;
    const close = event => { if (event.key === 'Escape' && !busy) setDialog(null); };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [dialog, busy]);
  const filtered = useMemo(() => coupons.filter(coupon => coupon.code.toLowerCase().includes(search.trim().toLowerCase())
    && (status === 'ALL' || coupon.status === status) && (type === 'ALL' || coupon.discountType === type)), [coupons, search, status, type]);
  const pages = Math.max(1, Math.ceil(filtered.length / 10));
  const currentPage = Math.min(page, pages);
  const shown = filtered.slice((currentPage - 1) * 10, currentPage * 10);
  const open = coupon => {
    setDialog({ mode: coupon ? 'edit' : 'create', coupon }); setFormError('');
    setForm(coupon ? { ...coupon, startDate: localDateInput(coupon.startDate), endDate: localDateInput(coupon.endDate),
      discountValue: String(coupon.discountValue), minOrderAmount: String(coupon.minOrderAmount ?? 0),
      maxDiscountAmount: coupon.maxDiscountAmount == null ? '' : String(coupon.maxDiscountAmount), usageLimit: String(coupon.usageLimit) } : emptyForm());
  };
  const submit = async event => {
    event.preventDefault(); setFormError('');
    let payload;
    try { payload = couponPayload(form, dialog.coupon); } catch (error) { setFormError(error.message); return; }
    setBusy(true);
    try {
      const response = dialog.mode === 'edit' ? await updateCoupon(dialog.coupon.id, payload) : await createCoupon(payload);
      const saved = response.data?.data;
      if (!saved?.id) throw new Error('Không nhận được mã giảm giá đã lưu. Hãy tải lại danh sách để kiểm tra.');
      setCoupons(current => dialog.mode === 'edit' ? current.map(item => item.id === saved.id ? saved : item) : [saved, ...current]);
      setNotice(`Đã lưu mã ${saved.code}.`); setDialog(null);
    } catch (error) { setFormError(apiError(error)); }
    finally { setBusy(false); }
  };
  const confirmDelete = async () => {
    setBusy(true); setFormError('');
    try {
      await deleteCoupon(dialog.coupon.id);
      setCoupons(current => current.filter(item => item.id !== dialog.coupon.id));
      setNotice(`Đã xóa mã ${dialog.coupon.code}.`); setDialog(null);
    } catch (error) { setFormError(apiError(error)); }
    finally { setBusy(false); }
  };
  const field = (name, value) => setForm(current => ({ ...current, [name]: value }));
  return <div className="admin-page-root">
    <main className="commerce-page"><div className="commerce-wrap">
      <div className="commerce-heading"><div><p className="commerce-eyebrow">Quản trị / Khuyến mãi</p><h1>Quản lý mã giảm giá</h1><p className="commerce-muted">Tạo ưu đãi, theo dõi lượt dùng và quản lý thời gian áp dụng.</p></div>
        <div className="commerce-actions"><button className="commerce-button" onClick={load} disabled={loading}><RefreshCw size={20} /> Tải lại</button><button className="commerce-button primary" onClick={() => open()}><Plus size={20} /> Tạo mã giảm giá</button></div></div>
      {error && <div role="alert" className="commerce-alert error">{error} <button onClick={load}>Thử lại</button></div>}
      {notice && <div role="status" className="commerce-alert success">{notice}</div>}
      <div className="commerce-card" style={{ marginBottom: 24 }}><div className="commerce-form-grid">
        <label>Tìm theo mã<input type="search" placeholder="Ví dụ: SPORT10" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} /></label>
        <div className="commerce-form-grid"><label>Trạng thái<select value={status} onChange={event => { setStatus(event.target.value); setPage(1); }}><option value="ALL">Tất cả</option><option value="ACTIVE">Đang bật</option><option value="INACTIVE">Tạm ngưng</option></select></label>
          <label>Loại giảm<select value={type} onChange={event => { setType(event.target.value); setPage(1); }}><option value="ALL">Tất cả</option><option value="PERCENT">Phần trăm</option><option value="FIXED">Số tiền</option></select></label></div>
      </div></div>
      <section className="commerce-card"><h2><TicketPercent style={{ display: 'inline', marginRight: 8 }} />Danh sách ưu đãi <span className="commerce-pill">{filtered.length} mã</span></h2>
        {loading ? <p role="status" className="commerce-empty">Đang tải mã giảm giá...</p> : <>
          <div className="commerce-table-scroll"><table className="commerce-table"><thead><tr><th>Mã / hiệu lực</th><th>Mức giảm</th><th>Điều kiện</th><th>Đã dùng</th><th>Thời gian</th><th>Thao tác</th></tr></thead><tbody>
            {shown.map(coupon => { const used = coupon.hasBeenUsed || coupon.usedCount > 0; return <tr key={coupon.id}>
              <td><strong>{coupon.code}</strong><div><span className="commerce-pill">{couponValidity(coupon)}</span></div></td>
              <td><strong>{coupon.discountType === 'PERCENT' ? `${coupon.discountValue}%` : currency(coupon.discountValue)}</strong>{coupon.maxDiscountAmount != null && <div className="commerce-muted">Tối đa {currency(coupon.maxDiscountAmount)}</div>}</td>
              <td>Đơn từ {currency(coupon.minOrderAmount)}</td><td>{coupon.usedCount} / {coupon.usageLimit || 'Không giới hạn'}{used && <div className="commerce-muted">Có lịch sử sử dụng</div>}</td>
              <td>{backendDate(coupon.startDate)?.toLocaleString('vi-VN')}<br />→ {backendDate(coupon.endDate)?.toLocaleString('vi-VN')}</td>
              <td><div className="commerce-actions"><button className="commerce-button" aria-label={`Sửa ${coupon.code}`} onClick={() => open(coupon)}><Pencil size={18} /> Sửa</button>
                <button className="commerce-button danger" disabled={used} title={used ? 'Mã đã dùng: chuyển Tạm ngưng để giữ lịch sử' : 'Xóa mã chưa từng sử dụng'} onClick={() => { setDialog({ mode: 'delete', coupon }); setFormError(''); }}><Trash2 size={18} /> Xóa</button></div></td></tr>; })}
          </tbody></table></div>{!filtered.length && <p className="commerce-empty">{error ? 'Chưa tải được dữ liệu từ máy chủ.' : 'Không có mã giảm giá phù hợp.'}</p>}
          <div className="commerce-line"><span>Trang {currentPage} / {pages}</span><div className="commerce-actions"><button className="commerce-button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Trước</button><button className="commerce-button" disabled={currentPage >= pages} onClick={() => setPage(currentPage + 1)}>Tiếp</button></div></div>
        </>}
      </section>
    </div></main>
    {dialog && <div className="commerce-dialog-overlay"><section className="commerce-dialog" role="dialog" aria-modal="true" aria-labelledby="coupon-dialog-title">
      <div className="commerce-heading"><h2 id="coupon-dialog-title">{dialog.mode === 'delete' ? 'Xóa mã giảm giá?' : dialog.mode === 'edit' ? 'Chỉnh sửa mã giảm giá' : 'Tạo mã giảm giá'}</h2><button className="commerce-button" aria-label="Đóng" disabled={busy} onClick={() => setDialog(null)}><X size={20} /></button></div>
      {formError && <p role="alert" className="commerce-alert error">{formError}</p>}
      {dialog.mode === 'delete' ? <><p>Bạn muốn xóa mã <strong>{dialog.coupon.code}</strong>? Chỉ mã chưa từng sử dụng mới được xóa.</p><div className="commerce-actions" style={{ marginTop: 24 }}><button className="commerce-button" disabled={busy} onClick={() => setDialog(null)}>Hủy</button><button className="commerce-button danger" onClick={confirmDelete} disabled={busy}>{busy ? 'Đang xóa...' : 'Xác nhận xóa'}</button></div></> :
        <form onSubmit={submit}><fieldset disabled={busy} className="commerce-stack"><div className="commerce-form-grid">
          <label>Mã giảm giá<input required autoFocus maxLength={64} value={form.code} onChange={event => field('code', event.target.value)} placeholder="SPORT10" /></label>
          <label>Loại giảm<select value={form.discountType} onChange={event => field('discountType', event.target.value)}><option value="PERCENT">Phần trăm (%)</option><option value="FIXED">Số tiền (đ)</option></select></label>
          <label>Giá trị giảm<input required type="number" min="0.0001" step="0.0001" max={form.discountType === 'PERCENT' ? 100 : undefined} value={form.discountValue} onChange={event => field('discountValue', event.target.value)} /></label>
          <label>Giảm tối đa (đ){form.discountType === 'PERCENT' && ' *'}<input required={form.discountType === 'PERCENT'} type="number" min="0.0001" step="0.0001" value={form.maxDiscountAmount} onChange={event => field('maxDiscountAmount', event.target.value)} placeholder="Để trống nếu không giới hạn (giảm tiền)" /></label>
          <label>Đơn tối thiểu (đ)<input type="number" min="0" step="0.0001" value={form.minOrderAmount} onChange={event => field('minOrderAmount', event.target.value)} /></label>
          <label>Giới hạn lượt dùng (0 = không giới hạn)<input type="number" min="0" step="1" value={form.usageLimit} onChange={event => field('usageLimit', event.target.value)} /></label>
          <label>Bắt đầu (giờ trên thiết bị)<input required type="datetime-local" step="1" value={form.startDate} onChange={event => field('startDate', event.target.value)} /></label>
          <label>Kết thúc (giờ trên thiết bị)<input required type="datetime-local" step="1" value={form.endDate} onChange={event => field('endDate', event.target.value)} /></label>
          <label>Trạng thái<select value={form.status} onChange={event => field('status', event.target.value)}><option value="ACTIVE">Đang bật</option><option value="INACTIVE">Tạm ngưng</option></select></label>
        </div><p className="commerce-muted">Coupon giảm tiền hàng, không giảm phí giao hàng. Mã đã từng dùng chỉ có thể tạm ngưng.</p><div className="commerce-actions"><button type="button" className="commerce-button" onClick={() => setDialog(null)}>Hủy</button><button className="commerce-button primary" type="submit">{busy ? 'Đang lưu...' : 'Lưu mã giảm giá'}</button></div></fieldset></form>}
    </section></div>}
  </div>;
}

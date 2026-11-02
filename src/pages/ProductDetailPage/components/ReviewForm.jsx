import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders } from '../../../api/orderApi';
import { createProductReview, getMyReviews, updateMyReview, deleteMyReview } from '../../../api/reviewApi';
import { apiError } from '../../../utils/apiError';
import { useAuth } from '../../../auth/useAuth';
import { reviewAuthorName } from '../../../utils/reviewAuthor';
import '../../../components/Commerce.css';

async function allPages(fetchPage, params, signal) {
  const result = [];
  for (let page = 0; page < 100; page++) {
    const response = await fetchPage({ ...params, page, size: 100 }, { signal });
    const data = response.data?.data;
    if (!Array.isArray(data?.content)) throw new Error('Danh sách từ máy chủ không hợp lệ.');
    result.push(...data.content);
    if (page + 1 >= data.totalPages || data.last === true || !data.content.length) return result;
  }
  throw new Error('Lịch sử quá lớn để tải một lần. Vui lòng liên hệ cửa hàng để kiểm tra đơn hàng.');
}

export default function ReviewForm({ productId, authenticated = false, onReviewChanged }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [mine, setMine] = useState([]);
  const [orderId, setOrderId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  const reload = useCallback(async signal => {
    if (!authenticated) return;
    setLoading(true); setLoadError('');
    try {
      const [allOrders, allMine] = await Promise.all([
        allPages(getMyOrders, { status: 'COMPLETED' }, signal), allPages(getMyReviews, {}, signal),
      ]);
      if (signal?.aborted) return;
      const own = allMine.filter(review => review.productId === productId);
      const reviewed = new Set(own.map(review => review.orderId));
      const eligible = allOrders.filter(order => order.status === 'COMPLETED' && order.paymentStatus === 'PAID'
        && order.items?.some(item => item.productId === productId) && !reviewed.has(order.id));
      setMine(own); setOrders(eligible);
      setOrderId(current => eligible.some(order => order.id === current) ? current : eligible[0]?.id || '');
    } catch (error) { if (!signal?.aborted) setLoadError(apiError(error)); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [authenticated, productId]);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => reload(controller.signal), 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [reload]);
  const submit = async event => {
    event.preventDefault(); if (busy) return;
    setError(''); setSuccess(''); setBusy(true);
    try {
      if (editing) await updateMyReview(editing.id, { rating, comment: comment.trim() || null, version: editing.version });
      else {
        if (!orderId) throw new Error('Bạn cần một đơn hàng của mình đã hoàn tất và thanh toán để đánh giá.');
        await createProductReview(orderId, productId, { rating, comment: comment.trim() || null });
      }
      setSuccess(editing ? 'Đã cập nhật đánh giá.' : 'Đánh giá đã được lưu thành công.');
      setEditing(null); setComment(''); setRating(5);
      await reload(); onReviewChanged?.();
    } catch (error) {
      setError(apiError(error));
      if (error.response?.status === 409) { setEditing(null); await reload(); }
      if (!error.response || error.response.status >= 500) await reload();
    } finally { setBusy(false); }
  };
  const confirmDelete = async () => {
    setBusy(true); setError('');
    try {
      await deleteMyReview(deleting.id, deleting.version);
      setDeleting(null); setEditing(null); setComment('');
      setSuccess('Đã xóa đánh giá. Đơn hàng này không tạo lại đánh giá mới.');
      await reload(); onReviewChanged?.();
    } catch (error) { setError(apiError(error)); if (error.response?.status === 409) { setDeleting(null); await reload(); } }
    finally { setBusy(false); }
  };
  return <section className="review-workspace commerce-card">
    <p className="commerce-eyebrow">Trải nghiệm của bạn</p><h2>Đánh giá sản phẩm</h2>
    <p className="commerce-muted">Chỉ đánh giá sản phẩm trong đơn của chính bạn đã hoàn tất và thanh toán.</p>
    {!authenticated ? <p style={{ marginTop: 18 }}><Link to="/login" state={{ from: `/product/${productId}` }} className="commerce-button primary">Đăng nhập để đánh giá</Link></p> : <>
      {loading && <p role="status" className="commerce-alert">Đang kiểm tra đơn hàng và đánh giá của bạn...</p>}
      {loadError && <p role="alert" className="commerce-alert error">{loadError} <button type="button" onClick={() => reload()}>Tải lại</button></p>}
      {error && <p role="alert" className="commerce-alert error">{error}</p>}
      {success && <p role="status" className="commerce-alert success">{success}</p>}
      {(editing || orders.length > 0) && <form onSubmit={submit} className="commerce-stack" style={{ marginTop: 24 }}><fieldset disabled={busy || loading || !!loadError} className="commerce-stack">
        {editing ? <div className="commerce-line"><strong>Chỉnh sửa đánh giá của bạn</strong><button type="button" className="commerce-button" onClick={() => { setEditing(null); setComment(''); setRating(5); }}>Hủy chỉnh sửa</button></div> : <label>Đơn hàng đủ điều kiện<select id="review-order-id" value={orderId} onChange={event => setOrderId(event.target.value)} required>{orders.map(order => <option key={order.id} value={order.id}>{order.orderCode || order.id}</option>)}</select></label>}
        <div><label>Điểm đánh giá</label><div className="review-stars">{[1, 2, 3, 4, 5].map(star => <button key={star} type="button" aria-label={`${star} sao`} aria-pressed={rating === star} onClick={() => setRating(star)}>{star <= rating ? '★' : '☆'}</button>)}</div></div>
        <label>Nội dung (không bắt buộc)<textarea rows={5} maxLength={2000} value={comment} onChange={event => setComment(event.target.value)} placeholder="Chia sẻ cảm nhận thực tế về sản phẩm..." /></label><p className="commerce-muted">{comment.length}/2000 ký tự</p>
        <button className="commerce-button primary" type="submit">{busy ? 'Đang lưu...' : editing ? 'Lưu đánh giá' : 'Gửi đánh giá'}</button>
      </fieldset></form>}
      {!loading && !loadError && !orders.length && !editing && <p className="commerce-alert" style={{ marginTop: 20 }}>Bạn chưa có đơn hàng đủ điều kiện chưa được đánh giá cho sản phẩm này.</p>}
      {mine.length > 0 && <div style={{ marginTop: 30 }}><h2>Đánh giá của bạn</h2>{mine.map(review => <article className="review-owner-card" key={review.id}>
        <div className="commerce-line"><strong>{'★'.repeat(review.rating)} · {review.rating}/5</strong><span className="commerce-pill">{review.deletedAt ? 'Đã xóa' : review.status === 'HIDDEN' ? 'Đang ẩn' : 'Đang hiển thị'}</span></div>
        <p className="commerce-muted" style={{ overflowWrap: 'anywhere' }}>Người đánh giá: <strong>{reviewAuthorName(review, user)}</strong></p><p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', margin: '12px 0' }}>{review.comment || 'Không có nội dung.'}</p>
        {review.status === 'HIDDEN' && !review.deletedAt && <p className="commerce-muted">Sửa nội dung không tự hiện lại đánh giá đang bị ẩn.</p>}
        {!review.deletedAt && <div className="commerce-actions"><button type="button" className="commerce-button" disabled={busy || review.version == null} onClick={() => { setEditing(review); setRating(review.rating); setComment(review.comment || ''); setError(''); setSuccess(''); }}>Sửa đánh giá</button><button type="button" className="commerce-button danger" disabled={busy || review.version == null} onClick={() => setDeleting(review)}>Xóa đánh giá</button></div>}
      </article>)}</div>}
    </>}
    {deleting && <div className="commerce-dialog-overlay"><div className="commerce-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-review-title"><h2 id="delete-review-title">Xóa đánh giá này?</h2><p>Bạn không thể tạo lại đánh giá cho cùng sản phẩm trong đơn hàng này sau khi xóa.</p>{error && <p role="alert" className="commerce-alert error">{error}</p>}<div className="commerce-actions" style={{ marginTop: 24 }}><button type="button" className="commerce-button" disabled={busy} onClick={() => setDeleting(null)}>Hủy</button><button type="button" className="commerce-button danger" disabled={busy} onClick={confirmDelete}>Xác nhận xóa đánh giá</button></div></div></div>}
  </section>;
}

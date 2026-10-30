import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Archive,
  BadgeCheck,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Database,
  Download,
  Eye,
  EyeOff,
  Flag,
  LockKeyhole,
  MessageSquareText,
  Search,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  UserCircle,
  X,
} from 'lucide-react';
import { getAdminReviews, hideAdminReview, unhideAdminReview } from '../../../api/reviewApi';
import './AdminReviewModerationPage.css';

const PAGE_SIZE = 20;

const menuItems = [
  { label: 'Bảng điều khiển', icon: Activity, id: 'dashboard' },
  { label: 'Sản phẩm', icon: ShoppingBag, id: 'products' },
  { label: 'Danh mục', icon: Archive, id: 'categories' },
  { label: 'Mã giảm giá', icon: BadgeCheck },
  { label: 'Đơn hàng', icon: ShoppingBag },
  { label: 'Đối soát thanh toán', icon: Database },
  { label: 'Kiểm duyệt đánh giá', icon: MessageSquareText, id: 'reviews' },
  { label: 'Nhật ký hệ thống', icon: ShieldCheck },
  { label: 'Dọn dẹp đa phương tiện', icon: Sparkles },
  { label: 'Quyền truy cập', icon: UserCircle },
];

function getPayload(response) {
  return response.data?.data ?? response.data;
}

function getPageData(response) {
  const payload = getPayload(response);
  const content = Array.isArray(payload) ? payload : payload?.content;
  if (!Array.isArray(content)) {
    throw new Error('Dữ liệu danh sách đánh giá từ máy chủ không đúng định dạng.');
  }
  return {
    content,
    totalElements: Number(payload.totalElements ?? content.length),
    totalPages: Number(payload.totalPages ?? 1),
    number: Number(payload.number ?? 0),
  };
}

function getCount(response) {
  return getPageData(response).totalElements;
}

function getErrorMessage(error) {
  return error.response?.data?.message || error.response?.data?.error || error.message || 'Đã xảy ra lỗi không xác định.';
}

function isDeleted(review) {
  return review.deleted === true
    || review.isDeleted === true
    || review.deletedAt != null
    || review.deleted_at != null;
}

function normalizeReview(review) {
  const id = review.id ?? review.reviewId;
  const rating = Number(review.rating);
  const status = String(review.status ?? '').toUpperCase();
  if (id == null || !['VISIBLE', 'HIDDEN'].includes(status) || !Number.isFinite(rating) || rating < 1 || rating > 5) {
    throw new Error('Một đánh giá thiếu mã, trạng thái hoặc số sao hợp lệ.');
  }
  return {
    ...review,
    id: id == null ? '' : String(id),
    productName: review.productName ?? review.product?.name ?? `Sản phẩm ${review.productId ?? ''}`.trim(),
    productId: review.productId ?? review.product?.id ?? '',
    comment: review.comment ?? '',
    rating: Number.isFinite(rating) ? rating : 0,
    status: status === 'HIDDEN' ? 'HIDDEN' : 'VISIBLE',
    deleted: isDeleted(review),
    createdAt: review.createdAt ?? review.created_at ?? '',
    version: review.version,
  };
}

function formatDate(value) {
  if (!value) return 'Không có ngày gửi';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('vi-VN');
}

function formatCount(value) {
  return new Intl.NumberFormat('vi-VN').format(value);
}

function Rating({ value }) {
  return (
    <span className="review-rating" aria-label={`${value} trên 5 sao`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} className={index < value ? 'is-filled' : ''} />
      ))}
      <strong>{value.toFixed(1)}</strong>
    </span>
  );
}

function MetricCard({ label, value, detail, icon: Icon, tone, note }) {
  return (
    <article className="moderation-metric">
      <div className="metric-top">
        <span>{label}</span>
        <span className={`metric-icon ${tone}`}><Icon size={18} /></span>
      </div>
      <div className={`metric-value ${tone}`}>
        {value === null ? '—' : formatCount(value)}
        {note && <small>{note}</small>}
      </div>
      <p>{detail}</p>
    </article>
  );
}

export default function AdminReviewModerationPage({ onNavigate }) {
  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [rating, setRating] = useState('all');
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(0);
  const [pageInfo, setPageInfo] = useState({ totalElements: 0, totalPages: 0 });
  const [statistics, setStatistics] = useState({ total: null, visible: null, hidden: null, deleted: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [reasonDialog, setReasonDialog] = useState(null);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const status = activeTab === 'visible' ? 'VISIBLE' : activeTab === 'hidden' ? 'HIDDEN' : undefined;
        const params = { page, size: PAGE_SIZE, includeDeleted: false };
        if (status) params.status = status;
        if (rating !== 'all') params.rating = Number(rating);

        const [listResponse, allResponse, visibleResponse, hiddenResponse, deletedResponse] = await Promise.all([
          getAdminReviews(params),
          getAdminReviews({ page: 0, size: 1, includeDeleted: false }),
          getAdminReviews({ page: 0, size: 1, status: 'VISIBLE', includeDeleted: false }),
          getAdminReviews({ page: 0, size: 1, status: 'HIDDEN', includeDeleted: false }),
          getAdminReviews({ page: 0, size: 1, includeDeleted: true }),
        ]);
        if (!active) return;

        const result = getPageData(listResponse);
        setReviews(result.content.map(normalizeReview));
        setPageInfo({ totalElements: result.totalElements, totalPages: result.totalPages });
        const total = getCount(allResponse);
        const visible = getCount(visibleResponse);
        const hidden = getCount(hiddenResponse);
        const includingDeleted = getCount(deletedResponse);
        setStatistics({ total, visible, hidden, deleted: Math.max(0, includingDeleted - total) });
        setSelected([]);
        setError((current) => current.startsWith('Không thể tải đánh giá từ máy chủ:') ? '' : current);
      } catch (loadError) {
        if (active) setError(`Không thể tải đánh giá từ máy chủ: ${getErrorMessage(loadError)}`);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [activeTab, page, rating, refreshKey]);

  const filteredReviews = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('vi');
    if (!query) return reviews;
    return reviews.filter((review) => [
      review.productName,
      review.comment,
      review.productId,
      review.id,
    ].some((value) => String(value).toLocaleLowerCase('vi').includes(query)));
  }, [reviews, search]);

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3500);
  };

  const openReasonDialog = (items, nextStatus) => {
    const eligibleItems = items.filter((item) => !item.deleted && item.status !== nextStatus);
    if (!eligibleItems.length) {
      showNotice(items.length
        ? 'Các đánh giá đã chọn đang ở trạng thái này hoặc không thể kiểm duyệt.'
        : 'Vui lòng chọn ít nhất một đánh giá.');
      return;
    }
    setReasonDialog({ items: eligibleItems, nextStatus });
    setReason('');
  };

  const submitModeration = async (event) => {
    event.preventDefault();
    if (!reasonDialog || !reason.trim()) {
      setError('Vui lòng nhập lý do kiểm duyệt.');
      return;
    }
    const missingVersion = reasonDialog.items.find((item) => (
      item.version == null || String(item.version).trim() === '' || !Number.isInteger(Number(item.version))
    ));
    if (missingVersion) {
      setError(`Đánh giá ${missingVersion.id || '(không có mã)'} thiếu phiên bản. Tải lại danh sách trước khi thao tác.`);
      return;
    }

    setSubmitting(true);
    setError('');
    const results = await Promise.allSettled(reasonDialog.items.map((review) => {
      const data = { version: Number(review.version), reason: reason.trim() };
      return reasonDialog.nextStatus === 'HIDDEN'
        ? hideAdminReview(review.id, data)
        : unhideAdminReview(review.id, data);
    }));
    setSubmitting(false);
    setReasonDialog(null);
    setSelected([]);
    setRefreshKey((key) => key + 1);

    const succeeded = results.filter((result) => result.status === 'fulfilled').length;
    const failures = results.filter((result) => result.status === 'rejected');
    if (failures.length) {
      const failureText = failures.map((result) => getErrorMessage(result.reason)).join(' • ');
      setError(`${succeeded} thao tác thành công, ${failures.length} thao tác thất bại: ${failureText}`);
    } else {
      showNotice(`Đã ${reasonDialog.nextStatus === 'HIDDEN' ? 'ẩn' : 'hiện'} ${succeeded} đánh giá và lưu nhật ký trên máy chủ.`);
    }
  };

  const exportCurrentPage = () => {
    const rows = [
      ['Mã đánh giá', 'Mã sản phẩm', 'Tên sản phẩm', 'Số sao', 'Trạng thái', 'Nội dung', 'Ngày gửi'],
      ...filteredReviews.map((review) => [
        review.id,
        review.productId,
        review.productName,
        review.rating,
        review.deleted ? 'Đã xóa' : review.status === 'VISIBLE' ? 'Đang hiển thị' : 'Đã ẩn',
        review.comment,
        review.createdAt,
      ]),
    ];
    const csv = `\uFEFF${rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n')}`;
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'danh-sach-danh-gia-trang-hien-tai.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const checkedReviews = reviews.filter((review) => selected.includes(review.id));
  const filteredTotal = pageInfo.totalElements;

  return (
    <div className="moderation-app">
      <aside className="moderation-sidebar">
        <div className="moderation-brand">
          <span className="brand-mark">A</span>
          <span className="brand-name">ApexSport</span>
          <span className="brand-tag">QUẢN TRỊ<br />VIÊN</span>
        </div>
        <nav className="moderation-nav" aria-label="Điều hướng quản trị">
          {menuItems.map(({ label, icon: Icon, id }) => (
            <button
              className={`moderation-nav-link ${id === 'reviews' ? 'active' : ''}`}
              key={label}
              onClick={() => id && onNavigate?.(id)}
              disabled={!id}
              aria-current={id === 'reviews' ? 'page' : undefined}
              title={id ? undefined : `${label} chưa khả dụng`}
            >
              <Icon size={17} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="moderation-server"><Database size={16} /><span>Cụm máy chủ EU-Central</span><i /></div>
      </aside>

      <main className="moderation-main">
        <header className="moderation-topbar">
          <label className="global-search"><Search size={17} /><input placeholder="Tìm kiếm sản phẩm, đơn hàng, nhật ký..." /></label>
          <div className="system-state"><i /> Hệ thống bình thường</div>
          <button className="icon-button" aria-label="Thông báo"><Bell size={18} /><i /></button>
          <div className="operator"><span>Quản trị viên<small>QUẢN TRỊ</small></span><UserCircle size={29} /></div>
        </header>

        <div className="moderation-content">
          <div className="moderation-breadcrumb">QUẢN TRỊ <span>›</span> NỘI DUNG &amp; CHẤT LƯỢNG <span>›</span> <b>KIỂM DUYỆT ĐÁNH GIÁ</b></div>
          <section className="moderation-title-row">
            <div>
              <h1>Kiểm duyệt đánh giá khách hàng</h1>
              <p>Quản lý trạng thái hiển thị, xem thống kê và kiểm duyệt đánh giá theo dữ liệu máy chủ.</p>
            </div>
            <div className="title-actions">
              <button className="button-secondary" onClick={exportCurrentPage}><Download size={17} /> Xuất CSV trang này</button>
              <button className="button-primary" onClick={() => setRefreshKey((key) => key + 1)} disabled={loading}><ShieldCheck size={17} /> Làm mới dữ liệu</button>
            </div>
          </section>

          {error && <div className="moderation-error" role="alert"><AlertTriangle size={18} /><span>{error}</span><button onClick={() => setError('')} aria-label="Đóng thông báo lỗi"><X size={17} /></button></div>}

          <section className="moderation-metrics" aria-label="Thống kê đánh giá">
            <MetricCard label="TỔNG ĐÁNH GIÁ" value={statistics.total} detail="Đánh giá chưa bị xóa trên máy chủ" icon={MessageSquareText} tone="blue" />
            <MetricCard label="ĐANG HIỂN THỊ" value={statistics.visible} detail="Công khai trên trang sản phẩm" icon={Eye} tone="green" />
            <MetricCard label="ĐÃ ẨN" value={statistics.hidden} detail="Chưa hiển thị công khai" icon={EyeOff} tone="slate" />
            <MetricCard label="ĐÃ XÓA" value={statistics.deleted} detail="Được tính từ danh sách có gồm đánh giá đã xóa" icon={AlertTriangle} tone="red" />
          </section>

          <div className="moderation-columns">
            <section className="review-list-column">
              <div className="review-toolbar">
                <label className="review-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm trong trang đang tải: mã, sản phẩm, nội dung..." /></label>
                <label className="bulk-select">
                  <Check size={16} />
                  <select aria-label="Thao tác hàng loạt" value="" onChange={(event) => {
                    if (event.target.value) openReasonDialog(checkedReviews, event.target.value);
                  }}>
                    <option value="" disabled>Thao tác hàng loạt</option>
                    <option value="VISIBLE">Hiện đánh giá đã chọn</option>
                    <option value="HIDDEN">Ẩn đánh giá đã chọn</option>
                  </select>
                  <ChevronDown size={16} />
                </label>
                <label className="rating-select"><select aria-label="Lọc theo số sao" value={rating} onChange={(event) => { setRating(event.target.value); setPage(0); }}>
                  <option value="all">Tất cả số sao</option>
                  {[5, 4, 3, 2, 1].map((value) => <option value={value} key={value}>{value} sao</option>)}
                </select><ChevronDown size={16} /></label>
                <div className="review-tabs" role="tablist" aria-label="Lọc trạng thái đánh giá">
                  {[
                    ['all', 'Tất cả', statistics.total],
                    ['visible', 'Đang hiển thị', statistics.visible],
                    ['hidden', 'Đã ẩn', statistics.hidden],
                  ].map(([id, label, count]) => (
                    <button key={id} role="tab" aria-selected={activeTab === id} className={activeTab === id ? 'selected' : ''} onClick={() => { setActiveTab(id); setPage(0); }}>
                      {label} <small>{count === null ? '—' : formatCount(count)}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div className="review-cards" aria-live="polite">
                {loading ? <div className="empty-reviews" role="status">Đang tải đánh giá và thống kê...</div>
                  : !error && filteredReviews.length ? filteredReviews.map((review) => (
                    <article className={`review-card ${review.status === 'HIDDEN' ? 'is-hidden' : ''}`} key={review.id}>
                      <header className="review-product">
                        <span className="product-thumb"><ShoppingBag size={22} /></span>
                        <div className="product-name"><small>SẢN PHẨM {review.productId ? `• MÃ: ${review.productId}` : ''}</small><h2>{review.productName}</h2></div>
                        <label className="select-review"><input type="checkbox" checked={selected.includes(review.id)} onChange={(event) => setSelected((current) => event.target.checked ? [...current, review.id] : current.filter((id) => id !== review.id))} aria-label={`Chọn đánh giá ${review.id}`} /></label>
                        <span className="revision-tag">{review.id ? `Mã: ${review.id}` : 'Không có mã'}<br />Phiên bản: {review.version ?? '—'}</span>
                        <span className={`visibility-tag ${review.status.toLowerCase()}`}>
                          {review.status === 'VISIBLE' ? <><Eye size={15} /> ĐANG HIỂN THỊ</> : <><EyeOff size={15} /> ĐÃ ẨN</>}
                        </span>
                      </header>
                      <div className="review-body">
                        <div className="review-author">
                          <span className="author-avatar">{review.verifiedPurchase === true ? <BadgeCheck size={19} /> : 'ĐG'}</span>
                          <div className="author-info">
                            <strong>{review.verifiedPurchase === true ? 'Người mua đã xác thực' : 'Thông tin người mua không được cung cấp'}</strong>
                            {review.verifiedPurchase === true && <span className="verified"><BadgeCheck size={14} /> ĐÃ XÁC THỰC MUA HÀNG</span>}
                            <small>Gửi lúc {formatDate(review.createdAt)}{review.verifiedPurchase !== true ? ' • Không suy diễn trạng thái mua hàng' : ''}</small>
                          </div>
                          <Rating value={review.rating} />
                        </div>
                        <h3>Đánh giá sản phẩm</h3>
                        <p className="review-copy">{review.comment || 'Khách hàng không để lại nội dung.'}</p>
                        {review.deleted && <p className="deleted-note"><AlertTriangle size={15} /> Đánh giá đã bị xóa; không thể khôi phục hoặc kiểm duyệt.</p>}
                        <footer className="review-actions">
                          <span><MessageSquareText size={15} /> Mã đánh giá: <b>{review.id || '—'}</b></span>
                          <i>•</i><span><Flag size={15} /> {review.deleted ? 'Đã xóa' : review.status === 'VISIBLE' ? 'Đang công khai' : 'Đang ẩn'}</span>
                          <div className="review-action-buttons">
                            {!review.deleted && (
                              <>
                                <button
                                  className={`visibility-toggle ${review.status === 'VISIBLE' ? 'on' : ''}`}
                                  role="switch"
                                  aria-checked={review.status === 'VISIBLE'}
                                  aria-label={`${review.status === 'VISIBLE' ? 'Ẩn' : 'Hiện'} đánh giá ${review.id}`}
                                  onClick={() => openReasonDialog([review], review.status === 'VISIBLE' ? 'HIDDEN' : 'VISIBLE')}
                                ><i /></button>
                                <span className="store-label">Hiển thị công khai</span>
                                <button className="moderate-action" onClick={() => openReasonDialog([review], review.status === 'VISIBLE' ? 'HIDDEN' : 'VISIBLE')}>
                                  {review.status === 'VISIBLE' ? <><EyeOff size={15} /> Ẩn đánh giá</> : <><Eye size={15} /> Hiện đánh giá</>}
                                </button>
                              </>
                            )}
                          </div>
                        </footer>
                      </div>
                    </article>
                  )) : !error && <div className="empty-reviews"><CircleHelp size={27} /><strong>Không tìm thấy đánh giá phù hợp</strong><span>Thử đổi từ khóa, bộ lọc hoặc trang.</span></div>}
              </div>
              <div className="moderation-pagination">
                <span>Đang hiển thị {filteredTotal === 0 ? 0 : page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filteredTotal)} / {formatCount(filteredTotal)} đánh giá</span>
                <div>
                  <button aria-label="Trang trước" disabled={page <= 0 || loading} onClick={() => setPage((current) => Math.max(0, current - 1))}><ChevronLeft size={17} /></button>
                  <span>Trang {page + 1} / {Math.max(1, pageInfo.totalPages)}</span>
                  <button aria-label="Trang sau" disabled={loading || page + 1 >= pageInfo.totalPages} onClick={() => setPage((current) => current + 1)}><ChevronRight size={17} /></button>
                </div>
              </div>
            </section>

            <aside className="moderation-rail">
              <section className="rail-card policy-card">
                <div className="rail-heading"><Shield size={21} /><h2>Nguyên tắc kiểm duyệt</h2></div>
                <small className="rail-subtitle">THAO TÁC ĐƯỢC GHI NHẬT KÝ TẠI BACKEND</small>
                <ul className="policy-list">
                  <li><ShieldCheck size={17} /><p><b>Ẩn đánh giá:</b> cần nhập phiên bản và lý do; trạng thái và nhật ký được cập nhật cùng giao dịch.</p></li>
                  <li><LockKeyhole size={17} /><p><b>Hiện đánh giá:</b> chỉ áp dụng cho đánh giá đang ẩn; cần phiên bản và lý do.</p></li>
                  <li className="danger"><AlertTriangle size={17} /><p><b>Đánh giá đã xóa:</b> không thể khôi phục hoặc thay đổi trạng thái từ màn hình này.</p></li>
                  <li><BadgeCheck size={17} /><p><b>Xác thực mua hàng:</b> chỉ hiển thị khi API xác nhận rõ; không suy diễn review cũ là đã xác thực.</p></li>
                </ul>
                <div className="agent-status"><span><b>TRẠNG THÁI DỮ LIỆU</b><small>{loading ? 'Đang đồng bộ với máy chủ' : error ? 'Có lỗi khi đồng bộ' : 'Đã tải từ máy chủ'}</small></span><strong>{loading ? 'ĐANG TẢI' : error ? 'LỖI' : 'ĐÃ ĐỒNG BỘ'}</strong></div>
              </section>
            </aside>
          </div>
        </div>
        <footer className="moderation-footer"><span>ApexSport • Bảng điều khiển quản trị</span><span><LockKeyhole size={15} /> Thao tác kiểm duyệt do máy chủ xác thực</span><span>Quản lý đánh giá sản phẩm</span></footer>
      </main>

      {reasonDialog && <div className="reason-overlay" role="presentation">
        <form className="reason-dialog" onSubmit={submitModeration} role="dialog" aria-modal="true" aria-labelledby="reason-title">
          <button className="reason-close" type="button" aria-label="Đóng" disabled={submitting} onClick={() => setReasonDialog(null)}><X size={19} /></button>
          <h2 id="reason-title">{reasonDialog.nextStatus === 'HIDDEN' ? 'Ẩn đánh giá' : 'Hiện lại đánh giá'}</h2>
          <p>Máy chủ yêu cầu ghi lý do kiểm duyệt. Thao tác này không chỉnh sửa số sao hoặc nội dung đánh giá.</p>
          <label htmlFor="moderation-reason">Lý do <span>*</span></label>
          <textarea id="moderation-reason" value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} required autoFocus placeholder="Nhập lý do (không nhập thông tin nhạy cảm)..." />
          <small>{reason.trim().length}/500 ký tự</small>
          {error && <p className="reason-error" role="alert">{error}</p>}
          <div className="reason-actions">
            <button type="button" onClick={() => setReasonDialog(null)} disabled={submitting}>Hủy</button>
            <button type="submit" disabled={submitting || !reason.trim()}>{submitting ? 'Đang lưu...' : 'Xác nhận'}</button>
          </div>
        </form>
      </div>}
      {notice && <div className="moderation-toast" role="status">{notice}</div>}
    </div>
  );
}

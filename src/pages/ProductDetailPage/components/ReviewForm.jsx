import { useState } from 'react';
import { Link } from 'react-router-dom';

const PURPOSES = ['Thi đấu marathon', 'Chạy biến tốc', 'Chạy thử trên đường chạy'];

export default function ReviewForm({ productId, onReviewSubmitted, authenticated = false, isAdmin = false }) {
    const [rating, setRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [selectedPurpose, setSelectedPurpose] = useState(PURPOSES[0]);
    const [orderId, setOrderId] = useState('');
    const [headline, setHeadline] = useState('');
    const [details, setDetails] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError('');
        setIsSubmitted(false);
        if (!authenticated) {
            setSubmitError('Vui lòng đăng nhập để gửi đánh giá.');
            return;
        }
        if (!orderId.trim() || !headline.trim() || !details.trim()) {
            setSubmitError('Vui lòng nhập mã đơn hàng, tiêu đề và nội dung đánh giá.');
            return;
        }

        setSubmitting(true);
        try {
            await onReviewSubmitted({
                orderId: orderId.trim(),
                productId,
                rating,
                comment: `${headline.trim()}\n\n${details.trim()}\n\nMục đích sử dụng: ${selectedPurpose}`,
                schemaVersion: 1,
            });
            setIsSubmitted(true);
            setOrderId('');
            setHeadline('');
            setDetails('');
        } catch (error) {
            setSubmitError(error.response?.data?.message || error.response?.data?.error || error.message || 'Không thể gửi đánh giá. Vui lòng thử lại.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCancel = () => {
        setHeadline('');
        setDetails('');
        setOrderId('');
        setRating(5);
        setSelectedPurpose(PURPOSES[0]);
        setSubmitError('');
    };

    return (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                    <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 block">
                        CHIA SẺ TỪ CỘNG ĐỒNG
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                        Viết đánh giá sản phẩm
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500">
                        Chia sẻ trải nghiệm sử dụng, độ vừa vặn và nhận xét của bạn về sản phẩm.
                    </p>
                </div>

                <div className="bg-blue-50 text-blue-700 border border-blue-200/80 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto">
                    <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                    Máy chủ xác minh đơn hàng khi gửi
                </div>
            </div>

            {!authenticated && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    {isAdmin
                        ? 'Tài khoản quản trị không thể gửi đánh giá thay cho khách hàng.'
                        : <>Bạn cần <Link to="/login" state={{ from: `/product/${productId}` }} className="font-bold text-blue-700 underline">đăng nhập</Link> để đánh giá sản phẩm.</>}
                </div>
            )}

            {/* Rating & Running Experience Selectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {/* Overall Rating */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-800 block">
                        Đánh giá tổng thể
                    </label>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    disabled={!authenticated || submitting}
                                    aria-label={`${star} sao`}
                                    className="p-1 -m-1 text-blue-600 transition-transform hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <svg
                                        className={`w-6 h-6 ${(hoverRating || rating) >= star ? 'fill-blue-600 text-blue-600' : 'text-slate-200'}`}
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                </button>
                            ))}
                        </div>
                        <span className="text-sm font-black text-slate-900">
                            {(hoverRating || rating).toFixed(1)} / 5.0
                        </span>
                    </div>
                </div>

                {/* Running Experience & Purpose */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-800 block">
                        Trải nghiệm và mục đích sử dụng
                    </label>
                    <div className="flex items-center gap-2 flex-wrap">
                        {PURPOSES.map((purpose) => {
                            const isSelected = selectedPurpose === purpose;
                            return (
                                <button
                                    key={purpose}
                                    type="button"
                                    onClick={() => setSelectedPurpose(purpose)}
                                    disabled={!authenticated || submitting}
                                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                                        isSelected
                                            ? 'bg-blue-600 text-white shadow-sm'
                                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                    }`}
                                >
                                    {purpose}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Input Form Fields */}
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                    <label htmlFor="review-order-id" className="text-xs font-bold text-slate-800 block">
                        Mã đơn hàng
                    </label>
                    <input
                        id="review-order-id"
                        type="text"
                        value={orderId}
                        onChange={(e) => setOrderId(e.target.value)}
                        placeholder="Nhập mã đơn hàng đã mua sản phẩm này"
                        disabled={!authenticated || submitting}
                        required
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all disabled:bg-slate-50"
                    />
                    <p className="text-xs text-slate-500">Backend chỉ nhận đơn hàng của bạn ở trạng thái đủ điều kiện và đúng sản phẩm.</p>
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-800 block">
                        Tiêu đề đánh giá
                    </label>
                    <input
                        type="text"
                        value={headline}
                        onChange={(e) => setHeadline(e.target.value)}
                        maxLength={120}
                        disabled={!authenticated || submitting}
                        required
                        placeholder="Ví dụ: Độ bật tuyệt vời khi chạy bán marathon"
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
                    />
                </div>

                <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-800 block">
                        Nội dung đánh giá
                    </label>
                    <textarea
                        rows={3}
                        value={details}
                        onChange={(e) => setDetails(e.target.value)}
                        maxLength={2000}
                        disabled={!authenticated || submitting}
                        required
                        placeholder="Chia sẻ cảm nhận về độ êm, độ thoáng khí và độ vừa vặn của sản phẩm khi sử dụng..."
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all resize-y"
                    />
                </div>

                {isSubmitted && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2">
                        <span>✓ Đánh giá đã được lưu thành công. Máy chủ đã xác minh đơn hàng của bạn.</span>
                    </div>
                )}
                {submitError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800" role="alert">{submitError}</div>}

                {/* Bottom Actions Bar */}
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                        <svg className="w-4 h-4 text-emerald-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        <span>Đánh giá của bạn sẽ giúp mọi người chọn sản phẩm phù hợp hơn.</span>
                    </div>

                    <div className="flex items-center gap-2.5 self-end sm:self-auto">
                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={submitting}
                            className="px-5 py-2.5 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 active:scale-95 transition-all"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            disabled={!authenticated || submitting}
                            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm shadow-blue-600/25 flex items-center gap-1.5 transition-all"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                            <span>{submitting ? 'Đang gửi...' : 'Gửi đánh giá'}</span>
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}

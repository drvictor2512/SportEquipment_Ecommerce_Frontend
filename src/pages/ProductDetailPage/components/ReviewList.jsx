import { reviewAuthorName, reviewAuthorInitials } from '../../../utils/reviewAuthor';

function getReviewText(review) {
    const comment = review.comment || '';
    const [headline, ...bodyParts] = comment.split(/\r?\n\r?\n/);
    if (bodyParts.length === 0) {
        return { title: 'Đánh giá sản phẩm', content: comment };
    }
    return {
        title: headline.trim() || 'Đánh giá sản phẩm',
        content: bodyParts.join('\n\n').trim() || headline.trim(),
    };
}

export default function ReviewList({
    serverReviews = [],
    loading = false,
    error = '',
    page = 0,
    totalElements = 0,
    totalPages = 0,
    onPageChange,
}) {
    const pageSize = 10;

    return (
        <div className="space-y-4">
            {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
                    {error}
                </div>
            )}
            {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500" role="status">
                    Đang tải đánh giá...
                </div>
            ) : serverReviews.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                    Chưa có đánh giá nào cho sản phẩm này.
                </div>
            ) : serverReviews.map((review) => {
                const id = review.id;
                const authorName = reviewAuthorName(review);
                const { title, content } = getReviewText(review);
                const date = review.createdAt
                    ? new Date(review.createdAt).toLocaleDateString('vi-VN')
                    : 'Gần đây';

                return (
                    <article
                        key={id}
                        className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-shadow hover:shadow-md sm:p-7"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-extrabold text-blue-700">
                                    {reviewAuthorInitials(authorName)}
                                </div>
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-sm font-extrabold text-slate-900" style={{ overflowWrap: 'anywhere' }}>{authorName}</span>
                                        {review.verifiedPurchase === true && (
                                            <span className="flex items-center gap-1 text-sm font-semibold text-emerald-700">
                                                <svg className="h-5 w-5 fill-emerald-600" viewBox="0 0 20 20" aria-hidden="true">
                                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                </svg>
                                                Người mua đã xác thực
                                            </span>
                                        )}
                                    </div>
                                    {review.verifiedPurchase === true && (
                                        <div className="text-sm font-medium text-slate-500">Đã xác thực mua hàng</div>
                                    )}
                                </div>
                            </div>
                            <div className="flex flex-shrink-0 flex-col items-end gap-1">
                                <div className="flex items-center gap-0.5 text-blue-600" aria-label={`${review.rating} trên 5 sao`}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <svg key={star} className={`h-5 w-5 ${star <= review.rating ? 'fill-current' : 'text-slate-200'}`} viewBox="0 0 20 20" aria-hidden="true">
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                    ))}
                                </div>
                                <span className="text-sm font-medium text-slate-400">{date}</span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-base font-extrabold leading-snug text-slate-900">{title}</h3>
                            <p className="whitespace-pre-line text-base leading-relaxed text-slate-600">{content || 'Khách hàng không để lại nội dung.'}</p>
                        </div>

                    </article>
                );
            })}

            <div className="flex flex-col gap-4 pt-4 text-sm font-semibold text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    Đang hiển thị <span className="font-bold text-slate-900">{totalElements === 0 ? 0 : page * pageSize + 1} - {Math.min((page + 1) * pageSize, totalElements)}</span>
                    {' '}/ <span className="font-bold text-slate-900">{totalElements}</span> đánh giá
                </div>
                {totalPages > 1 && (
                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => onPageChange?.(page - 1)}
                            disabled={page <= 0 || loading}
                            className="h-11 rounded-lg bg-slate-100 px-3 font-bold text-slate-700 transition-all hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            ← Trước
                        </button>
                        <span className="px-2">Trang {page + 1} / {totalPages}</span>
                        <button
                            type="button"
                            onClick={() => onPageChange?.(page + 1)}
                            disabled={page + 1 >= totalPages || loading}
                            className="flex h-11 items-center gap-1 rounded-lg bg-slate-100 px-3 font-bold text-slate-700 transition-all hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Tiếp →
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

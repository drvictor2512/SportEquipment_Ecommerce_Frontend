export default function ReviewSummary({ summary, loading = false, error = '' }) {
    const averageRating = summary?.averageRating == null ? null : Number(summary.averageRating);
    const totalCount = Number(summary?.reviewCount ?? summary?.count ?? 0);
    const ratingCounts = summary?.ratingCounts ?? {};
    const breakdown = [5, 4, 3, 2, 1].map((stars) => {
        const count = Number(ratingCounts[stars] ?? ratingCounts[String(stars)] ?? 0);
        return {
            stars,
            count,
            percentage: totalCount > 0 ? Math.round((count / totalCount) * 100) : 0,
        };
    });
    const verifiedCount = summary?.verifiedPurchaseCount == null
        ? null
        : Number(summary.verifiedPurchaseCount);
    const recommendationRate = totalCount > 0
        ? Math.round(((Number(ratingCounts[4] ?? 0) + Number(ratingCounts[5] ?? 0)) / totalCount) * 100)
        : null;

    return (
        <div className="space-y-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-7">
            <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-5xl font-black tracking-tight text-slate-900">
                            {loading ? '—' : averageRating === null ? '—' : averageRating.toFixed(1)}
                        </span>
                        <span className="text-lg font-bold text-slate-400">/ 5.0</span>
                    </div>
                    {recommendationRate !== null && (
                        <div className="flex items-center gap-1.5 rounded-lg border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-xs font-black uppercase tracking-wide text-emerald-700">
                            <span aria-hidden="true">✓</span>{recommendationRate}% đánh giá tốt
                        </div>
                    )}
                </div>

                <div className="space-y-1">
                    <div className="flex items-center gap-1 text-blue-600" aria-label="Thống kê số sao">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <svg key={star} className="h-4 w-4 fill-current" viewBox="0 0 20 20" aria-hidden="true">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        ))}
                    </div>
                    <div className="text-xs font-medium text-slate-500">
                        {loading ? 'Đang tải thống kê...' : `Dựa trên ${totalCount.toLocaleString('vi-VN')} đánh giá`}
                    </div>
                </div>
            </div>

            {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}

            <div className="space-y-2 border-t border-slate-100 pt-4">
                {breakdown.map((item) => (
                    <div key={item.stars} className="flex items-center gap-3 text-xs">
                        <span className="flex w-7 items-center gap-0.5 font-bold text-slate-700">
                            {item.stars} <span className="text-slate-400">☆</span>
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full rounded-full bg-blue-600 transition-all duration-500" style={{ width: `${item.percentage}%` }} />
                        </div>
                        <span className="w-12 text-right font-semibold text-slate-500">{item.count.toLocaleString('vi-VN')} ({item.percentage}%)</span>
                    </div>
                ))}
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs">
                <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-slate-500">Tổng số đánh giá</span>
                    <span className="font-extrabold text-slate-900">{totalCount.toLocaleString('vi-VN')}</span>
                </div>
                {verifiedCount !== null && (
                    <div className="flex items-center justify-between gap-3">
                        <span className="font-medium text-slate-500">Đã xác thực mua hàng</span>
                        <span className="font-extrabold text-slate-900">{verifiedCount.toLocaleString('vi-VN')}</span>
                    </div>
                )}
            </div>
        </div>
    );
}

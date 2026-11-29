import { useEffect, useState } from 'react';
import { getProductReviewSummary, REVIEWS_CHANGED_EVENT } from '../api/reviewApi';

export default function ProductRating({ productId, catalogMode = false }) {
    const [result, setResult] = useState(null);

    useEffect(() => {
        if (!productId) return;
        let active = true;
        let request = 0;
        const reload = async () => {
            const current = ++request;
            try {
                // The public summary only counts reviews visible to customers.
                const response = await getProductReviewSummary(productId);
                const summary = response.data?.data ?? response.data;
                if (active && current === request) setResult({ productId, summary });
            } catch {
                if (active && current === request) setResult(null);
            }
        };
        const onVisible = () => {
            if (document.visibilityState === 'visible') void reload();
        };
        void reload();
        window.addEventListener('focus', reload);
        window.addEventListener(REVIEWS_CHANGED_EVENT, reload);
        document.addEventListener('visibilitychange', onVisible);
        return () => {
            active = false;
            window.removeEventListener('focus', reload);
            window.removeEventListener(REVIEWS_CHANGED_EVENT, reload);
            document.removeEventListener('visibilitychange', onVisible);
        };
    }, [productId]);

    const summary = result?.productId === productId ? result.summary : null;
    const count = Number(summary?.reviewCount ?? summary?.count ?? 0);
    const rating = Number(summary?.averageRating);
    if (!(count > 0) || summary?.averageRating == null || !Number.isFinite(rating)) return null;

    return (
        <div className="flex items-center gap-1 text-amber-400 text-sm" aria-label={`${rating.toFixed(1)} trên 5 sao, ${count} đánh giá`}>
            <span aria-hidden="true">
                {[1, 2, 3, 4, 5].map(star => (
                    <span key={star} className={star <= Math.round(rating) ? 'text-amber-400' : 'text-slate-200'}>★</span>
                ))}
            </span>
            <span className={`text-slate-500 ml-1 ${catalogMode ? 'text-sm' : 'text-xs'} font-medium`}>{rating.toFixed(1)}</span>
            <span className={`text-slate-400 ${catalogMode ? 'text-sm' : 'text-xs'}`}>({count})</span>
        </div>
    );
}

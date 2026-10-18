import React from 'react';

const BREAKDOWN = [
    { stars: 5, percentage: 88 },
    { stars: 4, percentage: 10 },
    { stars: 3, percentage: 2 },
    { stars: 2, percentage: 0 },
    { stars: 1, percentage: 0 },
];

export default function ReviewSummary({ summary }) {
    const avg = summary?.averageRating !== undefined && summary?.averageRating !== null
        ? Number(summary.averageRating).toFixed(1)
        : "4.9";
    const totalCount = summary?.reviewCount !== undefined ? summary.reviewCount : 128;

    const breakdown = summary?.ratingCounts
        ? [5, 4, 3, 2, 1].map((stars) => {
            const count = summary.ratingCounts[stars] || 0;
            const percentage = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
            return { stars, percentage };
        })
        : BREAKDOWN;

    return (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 shadow-sm space-y-6">
            {/* Rating Number & Recommend Badge */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-5xl font-black text-slate-900 tracking-tight">{avg}</span>
                        <span className="text-slate-400 font-bold text-lg">/ 5.0</span>
                    </div>

                    <div className="bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-2.5 py-1 rounded-lg text-xs font-black flex items-center gap-1.5 tracking-wide uppercase">
                        <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                        </svg>
                        98% RECOMMEND
                    </div>
                </div>

                {/* Stars and verified count */}
                <div className="space-y-1">
                    <div className="flex items-center gap-1 text-blue-600">
                        {[...Array(5)].map((_, i) => (
                            <svg key={i} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        ))}
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                        Based on {totalCount} verified ratings
                    </div>
                </div>
            </div>

            {/* Rating Breakdown Bars */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
                {BREAKDOWN.map((item) => (
                    <div key={item.stars} className="flex items-center gap-3 text-xs">
                        <span className="w-5 font-bold text-slate-700 flex items-center gap-0.5">
                            {item.stars} <span className="text-slate-400">☆</span>
                        </span>
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-blue-600 rounded-full transition-all duration-500"
                                style={{ width: `${item.percentage}%` }}
                            ></div>
                        </div>
                        <span className="w-8 text-right font-semibold text-slate-500">
                            {item.percentage}%
                        </span>
                    </div>
                ))}
            </div>

            {/* Technical Performance Specs Box */}
            <div className="bg-slate-50 rounded-xl p-4 space-y-2.5 border border-slate-100 text-xs">
                <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Propulsion Snap</span>
                    <span className="font-extrabold text-slate-900">Explosive (5.0)</span>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">True to Size</span>
                    <span className="font-extrabold text-slate-900">94% Accurate</span>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Durability</span>
                    <span className="font-extrabold text-slate-900">500+ km Rated</span>
                </div>
            </div>
        </div>
    );
}

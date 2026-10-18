import { useState } from 'react';

const INITIAL_REVIEWS = [
    {
        id: 1,
        author: 'Marcus Thorne',
        initials: 'MT',
        badge: 'Paced 42.2K Marathon · Size 9.5 US',
        rating: 5,
        date: 'March 12, 2025',
        title: 'Shattered my PR by 4 minutes on a wet course',
        content: 'The carbon plate geometry on the Apex Nitro is noticeably more aggressive than standard super-shoes. The forefoot rocker forces you into high-cadence toe-off without shredding your calves. Midsole nitrogen foam didn\'t bottom out even past kilometer 35. Traction in light rain was impeccable.',
        helpfulCount: 34,
    },
    {
        id: 2,
        author: 'Elena Vasquez',
        initials: 'EV',
        badge: 'Half Marathon Enthusiast · Size 8.0 US',
        rating: 5,
        date: 'March 8, 2025',
        title: 'Insane energy return with zero heel slippage',
        content: 'Most race-day shoes sacrifice the heel collar padding to shave grams, leading to bad blisters. ApexPro nailed the anatomical lock here. It feels snug right out of the box. You can physically feel the nitrogen chamber compress and catapult you forward on tarmac.',
        helpfulCount: 19,
    },
    {
        id: 3,
        author: 'David Kim',
        initials: 'DK',
        badge: 'Track Coach · Size 10.5 US',
        rating: 4,
        date: 'Feb 28, 2025',
        title: 'Fastest shoe in my rotation, strictly for race day',
        content: 'At 210 grams this is an authentic missile. It\'s definitely stiff at walking speeds, but once you unlock sub-4:00/km splits, the whole chassis awakens. Not meant for slow recovery jogs—save it for time trials and goal races.',
        helpfulCount: 12,
    },
];

export default function ReviewList({ customReviews = [], serverReviews = [] }) {
    const reviews = INITIAL_REVIEWS;
    const [helpfulVotes, setHelpfulVotes] = useState({});
    const [currentPage, setCurrentPage] = useState(1);

    const formattedServerReviews = serverReviews.map((r, i) => ({
        id: r.id || `srv-${i}`,
        author: 'Verified Athlete',
        initials: 'VA',
        badge: r.verifiedPurchase ? 'Verified Purchase' : 'Customer',
        rating: r.rating,
        date: r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-US') : 'Recently',
        title: r.comment ? r.comment.slice(0, 45) + (r.comment.length > 45 ? '...' : '') : 'Product review',
        content: r.comment || '',
        helpfulCount: 0,
    }));

    const allReviews = [...customReviews, ...formattedServerReviews, ...(serverReviews.length > 0 ? [] : reviews)];

    const toggleHelpful = (id) => {
        setHelpfulVotes((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    return (
        <div className="space-y-4">
            {allReviews.map((rev) => {
                const isVoted = helpfulVotes[rev.id];
                const currentHelpful = rev.helpfulCount + (isVoted ? 1 : 0);

                return (
                    <div
                        key={rev.id}
                        className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 shadow-sm space-y-4 transition-shadow hover:shadow-md"
                    >
                        {/* Reviewer Header */}
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                                    {rev.initials || rev.author.slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-extrabold text-slate-900 text-sm">
                                            {rev.author}
                                        </span>
                                        <span className="text-emerald-700 font-semibold text-xs flex items-center gap-1">
                                            <svg className="w-3.5 h-3.5 fill-emerald-600" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                            </svg>
                                            Verified Buyer
                                        </span>
                                    </div>
                                    <div className="text-xs text-slate-500 font-medium">
                                        {rev.badge}
                                    </div>
                                </div>
                            </div>

                            {/* Stars & Date */}
                            <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                <div className="flex items-center gap-0.5 text-blue-600">
                                    {[...Array(5)].map((_, i) => (
                                        <svg
                                            key={i}
                                            className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-current' : 'text-slate-200'}`}
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                    ))}
                                </div>
                                <span className="text-xs text-slate-400 font-medium">
                                    {rev.date}
                                </span>
                            </div>
                        </div>

                        {/* Title & Body */}
                        <div className="space-y-2">
                            <h3 className="font-extrabold text-slate-900 text-base leading-snug">
                                {rev.title}
                            </h3>
                            <p className="text-slate-600 text-sm leading-relaxed">
                                {rev.content}
                            </p>
                        </div>

                        {/* Helpful / Report Actions */}
                        <div className="flex items-center gap-4 pt-2 text-xs text-slate-500 font-semibold border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => toggleHelpful(rev.id)}
                                className={`flex items-center gap-1.5 transition-colors ${
                                    isVoted ? 'text-blue-600 font-bold' : 'hover:text-slate-800'
                                }`}
                            >
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                                </svg>
                                <span>Helpful ({currentHelpful})</span>
                            </button>

                            <button
                                type="button"
                                className="flex items-center gap-1.5 hover:text-rose-600 transition-colors"
                            >
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                                </svg>
                                <span>Report</span>
                            </button>
                        </div>
                    </div>
                );
            })}

            {/* Pagination Row */}
            <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-semibold text-slate-500">
                <div>
                    Showing <span className="text-slate-900 font-bold">1 - 3</span> of <span className="text-slate-900 font-bold">128</span> reviews
                </div>

                <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4].map((page) => (
                        <button
                            key={page}
                            type="button"
                            onClick={() => setCurrentPage(page)}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold transition-all ${
                                currentPage === page
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                        >
                            {page}
                        </button>
                    ))}
                    <span className="px-1 text-slate-400">...</span>
                    <button
                        type="button"
                        onClick={() => setCurrentPage(10)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold transition-all ${
                            currentPage === 10
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                    >
                        10
                    </button>
                    <button
                        type="button"
                        onClick={() => setCurrentPage((p) => Math.min(10, p + 1))}
                        className="px-3 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1 transition-all"
                    >
                        Next →
                    </button>
                </div>
            </div>
        </div>
    );
}

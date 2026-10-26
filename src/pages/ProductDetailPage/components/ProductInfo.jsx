import { useState } from 'react';

const SIZES = ['8.0', '8.5', '9.0', '9.5', '10.0', '10.5', '11.0', '12.0'];

export default function ProductInfo({ product, categoryLabel, reviewSummary, reviewLoading = false }) {
    const [selectedSize, setSelectedSize] = useState('9.0');
    const [quantity, setQuantity] = useState(1);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [addedToast, setAddedToast] = useState(false);

    const price = typeof product?.price === 'number'
        ? product.price
        : (parseFloat(product?.price) || 1699900);
    const originalPrice = price * 1.25;

    const stock = product?.stockQuantity !== undefined ? product.stockQuantity : 42;
    const isOutOfStock = product?.status === 'OUT_OF_STOCK' || product?.status === 'OUT OF STOCK' || stock <= 0;
    const title = product?.name || product?.title || 'Giày chạy bộ Apex Nitro Carbon';
    const brand = product?.brand || 'ApexPro';
    const category = categoryLabel || '';
    const averageRating = reviewSummary?.averageRating == null ? null : Number(reviewSummary.averageRating);
    const reviewCount = Number(reviewSummary?.reviewCount ?? reviewSummary?.count ?? 0);
    const description = product?.description || 'Được thiết kế cho những buổi chạy marathon tốc độ cao. Đế giữa hai lớp bọt siêu tới hạn tăng cường nitơ kết hợp cùng tấm carbon định hình giúp hoàn trả năng lượng hiệu quả.';
    const formatPrice = (amount) =>
        `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(amount)} VNĐ`;

    const handleAddToCart = () => {
        if (isOutOfStock) return;
        setAddedToast(true);
        setTimeout(() => setAddedToast(false), 3000);
    };

    return (
        <div className="space-y-6">
            {/* Category, Lab Badge & Wishlist */}
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-wrap">
                    <span className="bg-blue-100 text-blue-800 text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded">
                        {brand}
                    </span>
                    <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">
                        {category}
                    </span>
                </div>
                <button
                    type="button"
                    onClick={() => setIsWishlisted(!isWishlisted)}
                    aria-label={isWishlisted ? 'Bỏ khỏi danh sách yêu thích' : 'Thêm vào danh sách yêu thích'}
                    className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                        isWishlisted
                            ? 'bg-rose-50 border-rose-200 text-rose-500'
                            : 'bg-white border-slate-200 text-slate-400 hover:text-rose-500 hover:border-slate-300'
                    }`}
                >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                </button>
            </div>

            {/* Product Title */}
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                {title}
            </h1>

            {/* Rating & Review Counts */}
            <div className="flex items-center gap-2 text-sm">
                <div className="flex items-center gap-1 text-blue-600">
                    {[...Array(5)].map((_, i) => (
                        <svg key={i} className={`w-4 h-4 ${averageRating !== null && i < Math.round(averageRating) ? 'fill-current' : 'text-slate-200'}`} viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                    ))}
                </div>
                <span className="font-extrabold text-slate-900">{averageRating === null ? '—' : averageRating.toFixed(1)}</span>
                <span className="text-slate-300">·</span>
                <a href="#reviews" className="text-blue-600 hover:text-blue-700 font-semibold hover:underline">
                    {reviewLoading ? 'Đang tải đánh giá...' : `${reviewCount.toLocaleString('vi-VN')} đánh giá`}
                </a>
            </div>

            {/* Price & Inventory Status Banner */}
            <div className="bg-[#eff6ff] border border-blue-100 rounded-2xl p-4 sm:p-5 flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-baseline gap-3">
                    <span className="text-3xl sm:text-4xl font-black text-slate-900">
                        {formatPrice(price)}
                    </span>
                    <span className="text-base font-semibold text-slate-400 line-through">
                        {formatPrice(originalPrice)}
                    </span>
                </div>

                <div className={`${isOutOfStock ? 'bg-rose-50 text-rose-700 border-rose-200/80' : 'bg-emerald-50 text-emerald-700 border-emerald-200/80'} border px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2`}>
                    <span className={`w-2 h-2 rounded-full ${isOutOfStock ? 'bg-rose-500' : 'bg-emerald-500'}`}></span>
                    {isOutOfStock ? 'Hết hàng' : `Còn ${stock} sản phẩm`}
                </div>
            </div>

            {/* Product Summary Copy */}
            <p className="text-slate-600 text-sm leading-relaxed">
                {description}
            </p>

            {/* Size Selector */}
            <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900 text-sm">Chọn cỡ (nam, hệ US)</span>
                    <button type="button" className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 hover:underline">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                        Hướng dẫn chọn cỡ
                    </button>
                </div>

                <div className="grid grid-cols-4 gap-2.5">
                    {SIZES.map((size) => {
                        const isSelected = selectedSize === size;
                        return (
                            <button
                                key={size}
                                type="button"
                                onClick={() => setSelectedSize(size)}
                                className={`py-3 rounded-xl text-sm font-bold transition-all ${
                                    isSelected
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25 ring-2 ring-blue-600 ring-offset-1'
                                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                                }`}
                            >
                                {size}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Quantity & Add to Cart Controls */}
            <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3">
                    {/* Stepper */}
                    <div className="flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200/80">
                        <button
                            type="button"
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            className="w-9 h-10 flex items-center justify-center font-bold text-slate-600 hover:text-black rounded-lg hover:bg-white transition-colors"
                        >
                            -
                        </button>
                        <span className="w-10 text-center font-black text-sm text-slate-900">
                            {quantity}
                        </span>
                        <button
                            type="button"
                            onClick={() => setQuantity(quantity + 1)}
                            className="w-9 h-10 flex items-center justify-center font-bold text-slate-600 hover:text-black rounded-lg hover:bg-white transition-colors"
                        >
                            +
                        </button>
                    </div>

                    {/* Add to Cart Button */}
                    <button
                        type="button"
                        onClick={handleAddToCart}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold py-3.5 px-6 rounded-xl text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg shadow-blue-600/25 transition-all"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        <span>Thêm vào giỏ · {formatPrice(price * quantity)}</span>
                    </button>
                </div>

                {/* Toast Notification */}
                {addedToast && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-between animate-fadeIn">
                        <span>✓ Đã thêm {quantity} đôi (cỡ {selectedSize}) vào giỏ hàng!</span>
                        <button type="button" aria-label="Đóng thông báo" className="text-emerald-600" onClick={() => setAddedToast(false)}>✕</button>
                    </div>
                )}

                {/* Instant COD / VNPay Checkout Button */}
                <button
                    type="button"
                    className="w-full bg-slate-900 hover:bg-black active:scale-[0.99] text-white font-bold py-3.5 px-6 rounded-xl text-sm flex items-center justify-center gap-2 shadow-md transition-all border border-slate-800"
                >
                    <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                    </svg>
                    <span>Thanh toán nhanh khi nhận hàng / VNPay</span>
                </button>
            </div>

            {/* Trust Assurances Card */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                        </svg>
                    </div>
                    <div>
                        <div className="text-xs font-black uppercase tracking-wide text-slate-900">
                            GIAO HÀNG TIÊU CHUẨN MIỄN PHÍ
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                            Nhận hàng trong 2–4 ngày làm việc
                        </div>
                    </div>
                </div>

                <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                    </div>
                    <div>
                        <div className="text-xs font-black uppercase tracking-wide text-slate-900">
                            DÙNG THỬ TRONG 30 NGÀY
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                            Hoàn tiền nếu không hài lòng
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

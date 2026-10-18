import React, { useState } from 'react';
import { ShoppingBag, Heart } from 'lucide-react';

export default function ProductCard({ product }) {
    const [isLiked, setIsLiked] = useState(false);

    // Lấy ảnh đầu tiên từ mảng imageUrls theo đúng chuẩn API, có ảnh dự phòng nếu mảng rỗng
    const imageUrl = product.imageUrls && product.imageUrls.length > 0
        ? product.imageUrls[0]
        : 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80';

    // Định dạng giá tiền kiểu Việt Nam Đồng (VND) từ kiểu số (price)
    const formattedPrice = new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(product.price || 0);

    return (
        <div className="group bg-white rounded-xl border border-slate-200/80 overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
            <div className="relative aspect-square bg-slate-100 overflow-hidden">
                <img
                    src={imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />

                {/* Status BadgeS */}
                {product.status && (
                    <span className="absolute top-2.5 left-2.5 bg-white/90 text-emerald-600 text-[10px] font-bold font-mono px-2.5 py-1 rounded-full shadow-sm backdrop-blur-sm flex items-center space-x-1.5 border border-emerald-100">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>{product.status}</span>
                    </span>
                )}

                {/* Favorite Button */}
                <button
                    onClick={() => setIsLiked(!isLiked)}
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-slate-600 hover:text-red-500 hover:bg-white transition-all shadow-sm"
                >
                    <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
                </button>
            </div>

            <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
                <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {product.name}
                    </h4>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                        {product.description}
                    </p>

                    <p>
                        &nbsp;
                    </p>

                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    {/* Tồn kho (Unused) */}
                    {/* <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${product.stockQuantity > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
            {product.stockQuantity > 0 ? `Kho: ${product.stockQuantity}` : 'Hết hàng'}
          </span> */}

                    <p className="text-sm font-extrabold text-slate-900 mt-1.5">
                        {formattedPrice}
                    </p>

                    <button className="bg-blue-500 hover:bg-slate-100 hover:text-slate-800 text-white text-xs font-semibold py-3 px-5 rounded-lg transition-all duration-200 flex items-center space-x-1">
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Thêm</span>
                    </button>
                </div>
            </div>
        </div>
    );
} import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ProductCard({ product, viewMode = 'grid' }) {
    const navigate = useNavigate();
    const [imgError, setImgError] = useState(false);

    const isOutOfStock =
        product.status === 'OUT_OF_STOCK' ||
        product.status === 'INACTIVE' ||
        (product.stockQuantity !== undefined && product.stockQuantity <= 0);

    const displayTitle = product.name || product.title || 'Product';
    const displayImage =
        !imgError && product.imageUrls && product.imageUrls.length > 0
            ? product.imageUrls[0]
            : 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=80';

    const displayPrice =
        typeof product.price === 'number' ? product.price : parseFloat(product.price) || 0;
    const displayBrand = product.brand || 'BRAND';
    const displayCategory = product.categoryName || product.subCategoryName || product.category || '';
    const displayRating = product.rating || 4.8;
    const displayReviews = product.reviews ?? product.reviewCount ?? 0;
    const stockQty = product.stockQuantity ?? 0;

    const formatPrice = (p) => {
        if (p >= 1000) return new Intl.NumberFormat('vi-VN').format(p) + ' ₫';
        return '$' + p.toFixed(2);
    };

    // Pass product data through router state for an immediate detail-page render.
    const handleNavigate = (e) => {
        e.preventDefault();
        navigate(`/product/${product.id}`, { state: { product } });
    };

    if (viewMode === 'list') {
        return (
            <div
                onClick={handleNavigate}
                className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex gap-0 cursor-pointer group"
            >
                {/* Image */}
                <div className="w-40 h-36 shrink-0 bg-slate-50 overflow-hidden relative">
                    <img
                        src={displayImage}
                        alt={displayTitle}
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {isOutOfStock && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <span className="text-white text-[10px] font-black bg-red-500 px-2 py-0.5 rounded">OUT OF STOCK</span>
                        </div>
                    )}
                </div>

                {/* Info */}
                <div className="flex-1 p-4 flex flex-col justify-between">
                    <div>
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                    {displayBrand}{displayCategory ? ` · ${displayCategory}` : ''}
                                </div>
                                <h3 className="font-bold text-slate-900 text-sm leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
                                    {displayTitle}
                                </h3>
                            </div>
                            <div className="text-right shrink-0">
                                <div className="text-blue-600 font-black text-lg">{formatPrice(displayPrice)}</div>
                                {!isOutOfStock && (
                                    <div className="text-[10px] text-emerald-600 font-semibold">{stockQty} in stock</div>
                                )}
                            </div>
                        </div>
                        {product.description && (
                            <p className="text-slate-500 text-xs mt-2 line-clamp-2 leading-relaxed">
                                {product.description}
                            </p>
                        )}
                    </div>
                    <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-1 text-amber-400 text-xs">
                            {'★'.repeat(5)}
                            <span className="text-slate-500 ml-1">{displayRating}</span>
                            {displayReviews > 0 && <span className="text-slate-400">({displayReviews})</span>}
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isOutOfStock ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-600'}`}>
                            {product.status || (isOutOfStock ? 'OUT_OF_STOCK' : 'ACTIVE')}
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    // Grid mode
    return (
        <div
            onClick={handleNavigate}
            className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col cursor-pointer group"
        >
            {/* Image */}
            <div className="relative aspect-[3/4] bg-slate-50 overflow-hidden">
                <img
                    src={displayImage}
                    alt={displayTitle}
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-400"
                />
                {/* Status badge */}
                <span className={`absolute top-2.5 left-2.5 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 ${isOutOfStock ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full bg-white/70`} />
                    {isOutOfStock ? 'Out of stock' : 'In stock'}
                </span>
                {/* Wishlist */}
                <button
                    type="button"
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-2.5 right-2.5 w-7 h-7 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 transition-colors shadow-sm"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                </button>
            </div>

            {/* Content */}
            <div className="p-3 flex flex-col flex-1 gap-2">
                <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        {displayBrand}{displayCategory ? ` · ${displayCategory}` : ''}
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm mt-0.5 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">
                        {displayTitle}
                    </h3>
                </div>

                <div className="flex items-center gap-1 text-amber-400 text-xs">
                    {'★★★★★'.split('').map((s, i) => (
                        <span key={i}>{s}</span>
                    ))}
                    <span className="text-slate-500 ml-1 text-[11px] font-medium">{displayRating}</span>
                    {displayReviews > 0 && <span className="text-slate-400 text-[11px]">({displayReviews})</span>}
                </div>

                <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50">
                    <span className="text-blue-600 font-black text-base">
                        {formatPrice(displayPrice)}
                    </span>
                    <button
                        type="button"
                        onClick={handleNavigate}
                        disabled={isOutOfStock}
                        className={`text-[11px] font-bold px-3 py-1.5 rounded-xl transition-all ${isOutOfStock
                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/30 active:scale-95'
                            }`}
                    >
                        {isOutOfStock ? 'Out of stock' : 'View details →'}
                    </button>
                </div>
            </div>
        </div>
    );
}
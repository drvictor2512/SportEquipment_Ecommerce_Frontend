import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addToGuestCart } from '../utils/guestCart'
import { getCategoryLabel, getSubCategoryLabel } from '../utils/categoryLabels';
import { apiError } from '../utils/apiError';
import { addToCart } from '../api/cartApi';

import { useAuth } from '../auth/useAuth';

import { CheckCircle, AlertCircle } from 'lucide-react';

export default function ProductCard({ product, viewMode = 'grid', catalogMode = false }) {
    const navigate = useNavigate();
    const [imgError, setImgError] = useState(false);
    const { user, loading: authLoading } = useAuth();
    const [adding, setAdding] = useState(false);
    const [addError, setAddError] = useState('');
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const isOutOfStock =
        product.status !== 'ACTIVE' || !Number.isFinite(Number(product.price)) || Number(product.price) <= 0 ||
        !Number.isSafeInteger(Number(product.stockQuantity)) || Number(product.stockQuantity) <= 0;

    const displayTitle = product.name || product.title || 'Sản phẩm';
    const displayImage =
        !imgError && product.imageUrls && product.imageUrls.length > 0
            ? product.imageUrls[0]
            : 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=80';

    const displayPrice =
        typeof product.price === 'number' ? product.price : parseFloat(product.price) || 0;
    const displayBrand = product.brand || 'Thể thao';
    const displayCategory = product.subCategoryName
        ? getSubCategoryLabel(product.subCategoryName, product.categoryName)
        : product.categoryName
            ? getCategoryLabel(product.categoryName)
            : product.category
                ? getCategoryLabel(product.category)
                : '';
    const displayRating = product.rating ?? null;
    const displayReviews = product.reviews ?? product.reviewCount ?? 0;
    const stockQty = product.stockQuantity ?? 0;
    const secondaryTextSize = 'text-sm';
    const titleTextSize = catalogMode ? 'text-lg' : 'text-base';

    const formatPrice = (p) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);
    };

    // Pass product data through router state for an immediate detail-page render.
    const handleNavigate = (e) => {
        e.preventDefault();
        navigate(`/product/${product.id}`, { state: { product } });
    };

    const handleAddToCart = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (adding || isOutOfStock || authLoading) return;
        setAdding(true); setAddError('');
        try {
            if (user) {
                await addToCart({
                    productId: String(product.id),
                    quantity: 1,
                });
            } else {
                addToGuestCart(product, 1);
            }

            setShowSuccessModal(true);
        } catch (error) {
            setAddError(apiError(error));
        } finally { setAdding(false); }
    };

    if (showSuccessModal || addError) {
        return (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center
                    bg-black/40 backdrop-blur-sm p-4">
                <div className="w-full max-w-md rounded-2xl bg-white p-6
                                    shadow-xl animate-in fade-in zoom-in duration-200">

                    {/* Kết quả thêm giỏ hàng */}
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center
                                    justify-center rounded-full bg-green-100">
                        {addError ? <AlertCircle className="h-8 w-8 text-red-600" /> : <CheckCircle className="h-8 w-8 text-green-600" />}
                    </div>

                    {/* Nội dung */}
                    <h2 className="text-center text-xl font-semibold text-gray-900">
                        {addError ? 'Chưa thêm được sản phẩm' : 'Thêm vào giỏ hàng thành công!'}
                    </h2>

                    <p className="mt-2 text-center text-base text-gray-500">
                        {addError || 'Sản phẩm đã được thêm vào giỏ hàng của bạn.'}
                    </p>

                    {/* Nút đóng */}
                    <button
                        onClick={() => { setShowSuccessModal(false); setAddError(''); }}
                        className="mt-6 w-full rounded-xl bg-black px-4 py-3
                                text-base font-medium text-white
                                transition hover:bg-gray-800"
                    >
                        Tiếp tục mua sắm
                    </button>
                </div>
            </div>
        )
    }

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
                            <span className="text-white text-[13px] font-black bg-red-500 px-2 py-0.5 rounded">HẾT HÀNG</span>
                        </div>
                    )}
                </div>

                {/* Info */}
                <div className="flex-1 p-4 flex flex-col justify-between overflow-hidden">
                    <div>
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                                <div className="text-[13px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate">
                                    {displayBrand}{displayCategory ? ` · ${displayCategory}` : ''}
                                </div>
                                {/* Đảm bảo ẩn/cắt bớt khi tên quá dài bằng truncate và line-clamp */}
                                <h3 className="font-bold text-slate-900 text-lg leading-snug group-hover:text-blue-600 transition-colors truncate" title={displayTitle}>
                                    {displayTitle}
                                </h3>
                            </div>
                            <div className="text-right shrink-0">
                                <div className={`text-blue-600 font-black ${catalogMode ? 'text-2xl' : 'text-xl'}`}>{formatPrice(displayPrice)}</div>
                                {!isOutOfStock && (
                                    <div className="text-[13px] text-emerald-600 font-semibold">Còn {stockQty} sản phẩm</div>
                                )}
                            </div>
                        </div>
                        {product.description && (
                            <p className={`${catalogMode ? 'text-base' : 'text-sm'} text-slate-500 mt-2 line-clamp-2 leading-relaxed`}>
                                {product.description}
                            </p>
                        )}
                    </div>
                    <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-1 text-amber-400 text-sm">
                            {'★'.repeat(5)}
                            <span className="text-slate-500 ml-1">{displayRating ?? '—'}</span>
                            {displayReviews > 0 && <span className="text-slate-400">({displayReviews})</span>}
                        </div>
                        <button
                            type="button"
                            onClick={handleAddToCart}
                            disabled={isOutOfStock || adding || authLoading}
                            className={`text-[13px] font-bold px-3 py-1.5 rounded-xl transition-all ${isOutOfStock
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/30 active:scale-95'
                                }`}
                        >
                            {isOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}
                        </button>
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
                <span className={`absolute top-2.5 left-2.5 text-[15px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 ${isOutOfStock ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full bg-white/70`} />
                    {isOutOfStock ? 'Hết hàng' : 'Còn hàng'}
                </span>
                {/* Wishlist */}
                <button
                    type="button"
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-2.5 right-2.5 w-12 h-12 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 transition-colors shadow-sm"
                >
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                </button>
            </div>

            {/* Content */}
            <div className="p-3 flex flex-col flex-1 gap-2">
                <div>
                    <div className={`${secondaryTextSize} font-bold text-slate-400 uppercase tracking-wider`}>
                        {displayBrand}{displayCategory ? ` · ${displayCategory}` : ''}
                    </div>
                    <h3 className={`font-bold text-slate-900 ${titleTextSize} mt-0.5 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors`}>
                        {displayTitle}
                    </h3>
                </div>

                <div className="flex items-center gap-1 text-amber-400 text-sm">
                    {'★★★★★'.split('').map((s, i) => (
                        <span key={i}>{s}</span>
                    ))}
                    <span className={`text-slate-500 ml-1 ${catalogMode ? 'text-sm' : 'text-xs'} font-medium`}>{displayRating ?? '—'}</span>
                    {displayReviews > 0 && <span className={`text-slate-400 ${catalogMode ? 'text-sm' : 'text-xs'}`}>({displayReviews})</span>}
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-50 pt-2">
                    <span className="whitespace-nowrap text-lg font-black text-blue-600">
                        {formatPrice(displayPrice)}
                    </span>
                    <button
                        type="button"
                        onClick={handleAddToCart}
                        disabled={isOutOfStock || adding || authLoading}
                        className={`shrink-0 whitespace-nowrap rounded-xl py-1.5 text-xs font-bold transition-all ${catalogMode ? 'px-2.5' : 'px-3'} ${isOutOfStock
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/30 active:scale-95'
                            }`}
                    >
                        {isOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}
                    </button>
                </div>
            </div>
        </div>
    );
}

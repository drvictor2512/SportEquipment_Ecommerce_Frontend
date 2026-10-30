import { useState, useEffect, useLayoutEffect, useCallback } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import ProductGallery from './components/ProductGallery';
import ProductInfo from './components/ProductInfo';
import ReviewForm from './components/ReviewForm';
import ReviewSummary from './components/ReviewSummary';
import ReviewList from './components/ReviewList';
import { getProductById } from '../../api/productApi';
import { getCategories } from '../../api/categoryApi';
import { createProductReview, getProductReviews, getProductReviewSummary } from '../../api/reviewApi';
import { getCategoryLabel, getSubCategoryLabel } from '../../utils/categoryLabels';
import { useAuth } from '../../auth/useAuth';

export default function ProductDetailPage() {
    const { id } = useParams();
    const { user } = useAuth();
    const location = useLocation();
    // Read the product passed from the catalog to render immediately.
    const stateProduct = location.state?.product || null;

    const [product, setProduct] = useState(stateProduct);
    const [loading, setLoading] = useState(!stateProduct);
    const [error, setError] = useState(null);
    const [serverReviews, setServerReviews] = useState([]);
    const [reviewSummary, setReviewSummary] = useState(null);
    const [reviewLoading, setReviewLoading] = useState(true);
    const [reviewError, setReviewError] = useState('');
    const [reviewPage, setReviewPage] = useState(0);
    const [reviewPageInfo, setReviewPageInfo] = useState({ totalElements: 0, totalPages: 0 });
    const [categories, setCategories] = useState([]);

    const loadReviewData = useCallback(async () => {
        if (!id) return;
        setReviewLoading(true);
        const [listResult, summaryResult] = await Promise.allSettled([
            getProductReviews(id, { page: reviewPage, size: 10 }),
            getProductReviewSummary(id),
        ]);

        const errors = [];
        if (listResult.status === 'fulfilled') {
            const payload = listResult.value.data?.data ?? listResult.value.data;
            const list = Array.isArray(payload) ? payload : payload?.content;
            if (Array.isArray(list)) {
                setServerReviews(list);
                setReviewPageInfo({
                    totalElements: Number(payload.totalElements ?? list.length),
                    totalPages: Number(payload.totalPages ?? (list.length ? 1 : 0)),
                });
            } else {
                errors.push('Danh sách đánh giá từ máy chủ không đúng định dạng.');
            }
        } else {
            errors.push(listResult.reason.response?.data?.message || listResult.reason.message || 'Không thể tải danh sách đánh giá.');
            setServerReviews([]);
            setReviewPageInfo({ totalElements: 0, totalPages: 0 });
        }

        if (summaryResult.status === 'fulfilled') {
            const summary = summaryResult.value.data?.data ?? summaryResult.value.data;
            if (summary && typeof summary === 'object') setReviewSummary(summary);
            else errors.push('Thống kê đánh giá từ máy chủ không đúng định dạng.');
        } else {
            errors.push(summaryResult.reason.response?.data?.message || summaryResult.reason.message || 'Không thể tải thống kê đánh giá.');
            setReviewSummary(null);
        }
        setReviewError(errors.join(' '));
        setReviewLoading(false);
    }, [id, reviewPage]);

    useLayoutEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }, [id]);

    useEffect(() => {
        getCategories()
            .then((res) => {
                const list = res.data?.data || res.data || [];
                setCategories(Array.isArray(list) ? list : []);
            })
            .catch((categoryError) => {
                console.warn('Could not load product categories:', categoryError);
            });
    }, []);

    useEffect(() => {
        if (!id) return;

        // Avoid an initial loading state when the catalog already supplied this product.
        getProductById(id)
            .then((res) => {
                const prod = res.data?.data || res.data;
                if (prod && prod.id) {
                    setProduct(prod);
                    setError(null);
                }
            })
            .catch((err) => {
                console.warn(`Could not load product with id ${id}:`, err);
                // Keep the catalog product visible if the detail request fails.
                if (!stateProduct || String(stateProduct.id) !== String(id)) {
                    setError('Không thể kết nối đến hệ thống. Đang hiển thị thông tin sản phẩm hiện có.');
                }
            })
            .finally(() => {
                setLoading(false);
            });

    }, [id, stateProduct]);

    useEffect(() => {
        const timer = window.setTimeout(loadReviewData, 0);
        return () => window.clearTimeout(timer);
    }, [loadReviewData]);

    const handleNewReview = async ({ orderId, productId, rating, comment, schemaVersion }) => {
        await createProductReview(orderId, productId, { rating, comment, schemaVersion });
        setReviewPage(0);
        if (reviewPage === 0) await loadReviewData();
    };
    const productCategory = categories.find((category) =>
        (category.subCategories || []).some((subCategory) => String(subCategory.id) === String(product?.subCategoryId))
    );
    const productSubCategory = productCategory?.subCategories?.find(
        (subCategory) => String(subCategory.id) === String(product?.subCategoryId)
    );

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 antialiased">
            <Header />

            {/* Breadcrumb Section */}
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-5 pb-2 w-full">
                <nav className="flex items-center gap-2 text-xs font-medium text-slate-400">
                    <Link to="/catalog" className="hover:text-blue-600 transition-colors">Trang chủ</Link>
                    <span>›</span>
                    {productCategory ? (
                        <>
                            <Link to={`/catalog?categoryId=${encodeURIComponent(productCategory.id)}`} className="hover:text-blue-600 transition-colors">
                                {getCategoryLabel(productCategory.name)}
                            </Link>
                            {productSubCategory && (
                                <>
                                    <span>›</span>
                                    <span>{getSubCategoryLabel(productSubCategory.name, productCategory.name)}</span>
                                </>
                            )}
                        </>
                    ) : (
                        <Link to="/catalog" className="hover:text-blue-600 transition-colors">Sản phẩm</Link>
                    )}
                    <span>›</span>
                    <span className="text-slate-700 font-semibold truncate">
                        {product?.name || 'Chi tiết sản phẩm'}
                    </span>
                </nav>
            </div>

            {/* Main Product Showcase Area */}
            <main className="max-w-[1400px] mx-auto px-4 sm:px-6 pb-16 flex-1 w-full space-y-10">
                {loading && (
                    <div role="status" className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs font-medium text-blue-700">
                        Đang tải thông tin sản phẩm...
                    </div>
                )}
                {error && (
                    <div className="p-4 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl flex items-center justify-between">
                        <span>ℹ️ {error}</span>
                    </div>
                )}

                {/* 2-Column Hero Product Showcase */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                    {/* Left: Gallery & Technical Specs */}
                    <div className="lg:col-span-7">
                        <ProductGallery
                            key={product?.imageUrls?.join('|') || String(product?.id || 'fallback')}
                            product={product}
                        />
                    </div>

                    {/* Right: Buy Box & Product Info */}
                    <div className="lg:col-span-5">
                        <ProductInfo
                            product={product}
                            reviewSummary={reviewSummary}
                            reviewLoading={reviewLoading}
                            categoryLabel={productSubCategory
                                ? getSubCategoryLabel(productSubCategory.name, productCategory?.name)
                                : productCategory
                                    ? getCategoryLabel(productCategory.name)
                                    : ''}
                        />
                    </div>
                </section>

                {/* Biểu mẫu đánh giá sản phẩm */}
                <section id="write-review">
                    <ReviewForm productId={id} onReviewSubmitted={handleNewReview} authenticated={user?.role === 'USER'} isAdmin={user?.role === 'ADMIN'} />
                </section>

                {/* Phần đánh giá sản phẩm */}
                <section id="reviews" className="space-y-6 pt-4">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div>
                            <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 block">
                                ĐÁNH GIÁ TỪ KHÁCH HÀNG
                            </span>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight mt-1">
                                Đánh giá sản phẩm
                            </h2>
                        </div>

                        <a
                            href="#write-review"
                            className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs px-4 py-2.5 rounded-xl border border-blue-200/60 flex items-center gap-2 self-start sm:self-auto transition-all shadow-xs active:scale-95"
                        >
                            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            <span>Viết đánh giá</span>
                        </a>
                    </div>

                    {/* Reviews 2-Column Layout */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Rating Summary Breakdown (Left) */}
                        <div className="lg:col-span-4">
                            <ReviewSummary summary={reviewSummary} loading={reviewLoading} error={reviewError} />
                        </div>

                        {/* Reviews List (Right) */}
                        <div className="lg:col-span-8">
                            <ReviewList
                                serverReviews={serverReviews}
                                loading={reviewLoading}
                                error={reviewError}
                                page={reviewPage}
                                totalElements={reviewPageInfo.totalElements}
                                totalPages={reviewPageInfo.totalPages}
                                onPageChange={setReviewPage}
                            />
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}

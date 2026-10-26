import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth';
import { AlertTriangle, LoaderCircle, Trash2, X } from 'lucide-react';
import ProductGrid from './components/ProductGrid';
import Pagination from './components/Pagination';
import ProductAdminModal from '../../components/ProductAdminModal';
import Footer from '../../components/Footer';
import Header from '../../components/Header';
import { getCategoryLabel, getSubCategoryLabel } from '../../utils/categoryLabels';
import {
    getProducts,
    searchProducts,
    getProductsByCategory,
    getProductsBySubCategory,
    deleteProduct,
} from '../../api/productApi';
import { getCategories } from '../../api/categoryApi';

const PRICE_SCOPE_MAX = 10000000;

function PriceScope({ filters, onFilterChange }) {
    const minPriceInput = filters.minPrice ?? '';
    const maxPriceInput = filters.maxPrice ?? '';
    const minValue = Math.min(Math.max(Number(minPriceInput) || 0, 0), PRICE_SCOPE_MAX);
    const maxValue = Math.min(
        Math.max(maxPriceInput === '' ? PRICE_SCOPE_MAX : Number(maxPriceInput), minValue),
        PRICE_SCOPE_MAX
    );
    const minPercent = (minValue / PRICE_SCOPE_MAX) * 100;
    const maxPercent = (maxValue / PRICE_SCOPE_MAX) * 100;
    const formatPrice = (price) => new Intl.NumberFormat('en-US').format(price);
    const formatScopePrice = (price) =>
        new Intl.NumberFormat('vi-VN', { notation: 'compact', maximumFractionDigits: 1 }).format(price);

    const updatePrice = (key, value) => {
        onFilterChange({ [key]: value });
    };

    const updateRange = (key, value) => {
        if (key === 'minPrice') {
            const nextValue = Math.min(Number(value), maxValue);
            const nextMin = nextValue > 0 ? String(nextValue) : '';
            onFilterChange({ minPrice: nextMin });
        } else {
            const nextValue = Math.max(Number(value), minValue);
            const nextMax = nextValue < PRICE_SCOPE_MAX ? String(nextValue) : '';
            onFilterChange({ maxPrice: nextMax });
        }
    };

    return (
        <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-black uppercase tracking-wider text-slate-400">Khoảng giá</h3>
                <span className="whitespace-nowrap text-base font-semibold text-blue-700">
                    ₫{formatScopePrice(minValue)} – ₫{formatScopePrice(maxValue)}
                </span>
            </div>
            <div className="relative h-5 px-1">
                <div className="absolute left-1 right-1 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#eff5ff]" />
                <div
                    className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-blue-600"
                    style={{ left: `calc(${minPercent}% + 4px)`, right: `calc(${100 - maxPercent}% + 4px)` }}
                />
                <input
                    aria-label="Giá thấp nhất"
                    className="price-scope-range absolute inset-0 z-10 h-full w-full"
                    type="range"
                    min="0"
                    max={PRICE_SCOPE_MAX}
                    step="10000"
                    value={minValue}
                    onChange={(event) => updateRange('minPrice', event.target.value)}
                />
                <input
                    aria-label="Giá cao nhất"
                    className={`price-scope-range absolute inset-0 h-full w-full ${minPercent === maxPercent ? 'z-20' : 'z-10'}`}
                    type="range"
                    min="0"
                    max={PRICE_SCOPE_MAX}
                    step="10000"
                    value={maxValue}
                    onChange={(event) => updateRange('maxPrice', event.target.value)}
                />
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-base">
                <label className="flex min-w-0 items-center gap-1.5 rounded-xl bg-[#eff5ff] px-3 py-2 text-slate-500">
                    <span>₫</span>
                    <input
                        aria-label="Nhập giá thấp nhất"
                        type="number"
                        min="0"
                        placeholder="0"
                        value={minPriceInput}
                        onChange={(event) => updatePrice('minPrice', event.target.value)}
                        className="w-full min-w-0 bg-transparent text-slate-800 outline-none"
                    />
                </label>
                <span className="text-slate-400">đến</span>
                <label className="flex min-w-0 items-center gap-1.5 rounded-xl bg-[#eff5ff] px-3 py-2 text-slate-500">
                    <span>₫</span>
                    <input
                        aria-label="Nhập giá cao nhất"
                        type="number"
                        min="0"
                        placeholder={formatPrice(PRICE_SCOPE_MAX)}
                        value={maxPriceInput}
                        onChange={(event) => updatePrice('maxPrice', event.target.value)}
                        className="w-full min-w-0 bg-transparent text-slate-800 outline-none"
                    />
                </label>
            </div>
        </div>
    );
}

// Fallback products shown only when the backend is unavailable.
const FALLBACK_PRODUCTS = [
    { id: 'f-1', name: 'Nike Flight Basketball', brand: 'Nike', price: 850000, stockQuantity: 25, status: 'ACTIVE', imageUrls: ['https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&auto=format&fit=crop&q=80'], description: 'Bóng rổ Nike Flight chính hãng, đạt tiêu chuẩn NBA.', rating: 4.9, reviews: 128 },
    { id: 'f-2', name: 'Adidas UCL Champions League Ball', brand: 'Adidas', price: 650000, stockQuantity: 30, status: 'ACTIVE', imageUrls: ['https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=500&auto=format&fit=crop&q=80'], description: 'Bóng thi đấu chính thức của UEFA Champions League.', rating: 4.8, reviews: 95 },
    { id: 'f-3', name: 'Yonex Astrox 99 Badminton Racket', brand: 'Yonex', price: 3200000, stockQuantity: 12, status: 'ACTIVE', imageUrls: ['https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=500&auto=format&fit=crop&q=80'], description: 'Vợt cầu lông Yonex Astrox 99 chuyên nghiệp.', rating: 5.0, reviews: 88 },
    { id: 'f-4', name: 'Wilson Blade 98 Tennis Racket', brand: 'Wilson', price: 4500000, stockQuantity: 8, status: 'ACTIVE', imageUrls: ['https://images.unsplash.com/photo-1617083934555-563d76e73c3f?w=500&auto=format&fit=crop&q=80'], description: 'Vợt tennis Wilson Blade 98 cho khả năng kiểm soát vượt trội.', rating: 4.7, reviews: 64 },
    { id: 'f-5', name: 'Adidas Predator Pro Goalkeeper Gloves', brand: 'Adidas', price: 450000, stockQuantity: 20, status: 'ACTIVE', imageUrls: ['https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=500&auto=format&fit=crop&q=80'], description: 'Găng tay thủ môn Adidas Predator Pro với độ bám chắc chắn.', rating: 4.9, reviews: 110 },
    { id: 'f-6', name: '10kg Rubber Dumbbell', brand: 'ThangSport', price: 400000, stockQuantity: 40, status: 'ACTIVE', imageUrls: ['https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&auto=format&fit=crop&q=80'], description: 'Tạ tay bọc cao su 10 kg bền chắc, phù hợp cho việc tập luyện tại nhà.', rating: 4.6, reviews: 52 },
    { id: 'f-7', name: 'Puma Orbita Serie A Football', brand: 'Puma', price: 680000, stockQuantity: 15, status: 'ACTIVE', imageUrls: ['https://images.unsplash.com/photo-1553778263-73a83bab9b0c?w=500&auto=format&fit=crop&q=80'], description: 'Bóng đá Puma Orbita Serie A dành cho các trận đấu cạnh tranh.', rating: 4.7, reviews: 43 },
    { id: 'f-8', name: 'Molten BG4500 Basketball FIBA', brand: 'Molten', price: 920000, stockQuantity: 0, status: 'OUT_OF_STOCK', imageUrls: ['https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&auto=format&fit=crop&q=80'], description: 'Bóng rổ Molten BG4500 đạt chứng nhận tiêu chuẩn FIBA.', rating: 4.9, reviews: 67 },
];

export default function ProductCatalogPage() {
    const { isAdmin } = useAuth();
    const [searchParams] = useSearchParams();
    const initialSearch = searchParams.get('search') || '';
    const initialCategoryId = searchParams.get('categoryId') || '';
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [categoriesError, setCategoriesError] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Pagination
    const [page, setPage] = useState(0);
    const [size] = useState(8);
    const [totalPages, setTotalPages] = useState(1);
    const [totalElements, setTotalElements] = useState(0);

    // Filters
    const [searchInput, setSearchInput] = useState(initialSearch);
    const [filters, setFilters] = useState({
        name: initialSearch,
        brand: '',
        categoryId: initialCategoryId,
        subCategoryId: '',
        minPrice: '',
        maxPrice: '',
        sortBy: 'createdAt',
        direction: 'desc',
    });

    // Sidebar open on mobile
    const [sidebarOpen, setSidebarOpen] = useState(false);
    // Category expand in sidebar
    const [expandedCats, setExpandedCats] = useState({});
    const productRequestId = useRef(0);

    // Admin modal
    const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [productPendingDelete, setProductPendingDelete] = useState(null);
    const [deletingProduct, setDeletingProduct] = useState(false);

    // Load categories
    useEffect(() => {
        getCategories()
            .then((res) => {
                const list = res.data?.data || res.data || [];
                setCategories(Array.isArray(list) ? list : []);
            })
            .catch((err) => {
                    console.warn('Could not load product categories:', err);
                setCategoriesError('Không thể tải danh mục sản phẩm.');
            });
    }, []);

    // Fetch products
    const fetchProducts = useCallback(async () => {
        setLoading(true);
        setError(null);
        const requestId = ++productRequestId.current;
        try {
            const params = {
                page,
                size,
                sortBy: filters.sortBy || 'createdAt',
                direction: filters.direction || 'desc',
            };
            if (filters.name) params.name = filters.name;
            if (filters.brand) params.brand = filters.brand;
            if (filters.categoryId) params.categoryId = filters.categoryId;
            if (filters.subCategoryId) params.subCategoryId = filters.subCategoryId;
            if (filters.minPrice !== '') params.minPrice = filters.minPrice;
            if (filters.maxPrice !== '') params.maxPrice = filters.maxPrice;
            let response;
            if (filters.name?.trim()) {
                response = await searchProducts(params);
            } else if (filters.subCategoryId) {
                response = await getProductsBySubCategory(filters.subCategoryId, params);
            } else if (filters.categoryId) {
                response = await getProductsByCategory(filters.categoryId, params);
            } else {
                response = await getProducts(params);
            }

            if (requestId !== productRequestId.current) return;
            const pageData = response.data?.data ?? response.data;
            let list = [];
            if (pageData && Array.isArray(pageData.content)) {
                list = pageData.content;
                setTotalPages(pageData.totalPages || 1);
                setTotalElements(pageData.totalElements ?? list.length);
            } else if (Array.isArray(response.data)) {
                list = response.data;
                setTotalPages(1);
            } else {
                throw new Error('Invalid response');
            }
            setProducts(list);
        } catch (err) {
            if (requestId !== productRequestId.current) return;
            console.warn('API error, using fallback:', err);
            setError('Không thể kết nối đến hệ thống.');
            let fallback = [...FALLBACK_PRODUCTS];
            if (filters.name) {
                fallback = fallback.filter((p) =>
                    p.name.toLowerCase().includes(filters.name.toLowerCase())
                );
            }
            if (filters.brand) {
                fallback = fallback.filter((p) =>
                    p.brand.toLowerCase() === filters.brand.toLowerCase()
                );
            }
            if (filters.minPrice) fallback = fallback.filter((p) => p.price >= parseFloat(filters.minPrice));
            if (filters.maxPrice) fallback = fallback.filter((p) => p.price <= parseFloat(filters.maxPrice));
            if (filters.categoryId || filters.subCategoryId) {
                fallback = fallback.filter((product) =>
                    String(product.categoryId || '') === String(filters.categoryId) &&
                    (!filters.subCategoryId || String(product.subCategoryId || '') === String(filters.subCategoryId))
                );
            }
            setProducts(fallback);
            setTotalElements(fallback.length);
            setTotalPages(1);
        } finally {
            if (requestId === productRequestId.current) setLoading(false);
        }
    }, [page, size, filters]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void fetchProducts();
        }, 0);
        return () => window.clearTimeout(timer);
    }, [fetchProducts]);

    const applyFilter = (newFilters) => {
        setFilters((prev) => ({ ...prev, ...newFilters }));
        setPage(0);
    };

    const clearAll = () => {
        setSearchInput('');
        setFilters({ name: '', brand: '', categoryId: '', subCategoryId: '', minPrice: '', maxPrice: '', sortBy: 'createdAt', direction: 'desc' });
        setPage(0);
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        applyFilter({ name: searchInput.trim() });
    };

    const handleDelete = async () => {
        if (!isAdmin) return;
        if (!productPendingDelete || deletingProduct) return;
        setDeletingProduct(true);
        setError(null);
        try {
            await deleteProduct(productPendingDelete.id);
            setProductPendingDelete(null);
            await fetchProducts();
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Không thể xóa sản phẩm. Vui lòng thử lại.');
        } finally {
            setDeletingProduct(false);
        }
    };

    const activeFiltersCount = [
        filters.name, filters.brand, filters.categoryId, filters.subCategoryId,
        filters.minPrice, filters.maxPrice,
    ].filter(Boolean).length;
    const selectedCategory = categories.find((category) => String(category.id) === String(filters.categoryId));
    const selectedSubCategory = selectedCategory?.subCategories?.find(
        (subCategory) => String(subCategory.id) === String(filters.subCategoryId)
    );
    const selectedCategoryLabel = selectedCategory ? getCategoryLabel(selectedCategory.name) : '';
    const selectedSubCategoryLabel = selectedSubCategory
        ? getSubCategoryLabel(selectedSubCategory.name, selectedCategory?.name)
        : '';
    const availableBrands = [...new Set(products.map((product) => product.brand).filter(Boolean))];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header
                searchValue={searchInput}
                onSearchChange={(event) => setSearchInput(event.target.value)}
                onSearchClear={() => { setSearchInput(''); applyFilter({ name: '' }); }}
                onSearchSubmit={handleSearchSubmit}
            />

            <section className="bg-[#eef4ff]">
                <div className="max-w-[1400px] mx-auto w-full px-4 sm:px-6 py-6">
                    <div className="text-base text-slate-500 mb-3">⌂ Trang chủ <span className="mx-2">›</span> Sản phẩm</div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-600 mb-1">Thiết bị thể thao chất lượng cho hiệu suất tối đa</p>
                            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                                {selectedSubCategoryLabel || selectedCategoryLabel || 'Thiết bị thể thao hiệu suất cao'}
                            </h1>
                            <p className="text-lg text-slate-500 mt-1">
                                {filters.name ? `Kết quả tìm kiếm cho "${filters.name}"` : `Hiện có ${totalElements} sản phẩm`}
                            </p>
                        </div>
                        <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full bg-blue-100/80 px-4 py-2 text-base font-semibold text-slate-700">
                            <span className="h-2 w-2 rounded-full bg-emerald-600" />
                            Đang hiển thị <span className="text-blue-700">{products.length}</span> / {totalElements} sản phẩm
                        </div>
                    </div>
                    {activeFiltersCount > 0 && (
                        <div className="mt-4 flex flex-wrap items-center gap-2 text-base">
                            <span className="mr-1 text-sm font-bold uppercase tracking-wider text-slate-400">Bộ lọc đang áp dụng:</span>
                            {filters.name && (
                                <button onClick={() => { setSearchInput(''); applyFilter({ name: '' }); }} className="rounded-full bg-blue-100 px-3 py-1.5 font-semibold text-slate-700">
                                    Tên: {filters.name} <span className="ml-1">×</span>
                                </button>
                            )}
                            {filters.categoryId && (
                                <button onClick={() => applyFilter({ categoryId: '', subCategoryId: '' })} className="rounded-full bg-blue-100 px-3 py-1.5 font-semibold text-slate-700">
                                    Danh mục: {selectedSubCategoryLabel || selectedCategoryLabel} <span className="ml-1">×</span>
                                </button>
                            )}
                            {filters.brand && (
                                <button onClick={() => applyFilter({ brand: '' })} className="rounded-full bg-blue-100 px-3 py-1.5 font-semibold text-slate-700">
                                    Thương hiệu: {filters.brand} <span className="ml-1">×</span>
                                </button>
                            )}
                            {(filters.minPrice || filters.maxPrice) && (
                                <button onClick={() => applyFilter({ minPrice: '', maxPrice: '' })} className="rounded-full bg-blue-100 px-3 py-1.5 font-semibold text-slate-700">
                                    Giá: {filters.minPrice || '0'} – {filters.maxPrice || 'Không giới hạn'} ₫ <span className="ml-1">×</span>
                                </button>
                            )}
                            <button onClick={clearAll} className="ml-1 font-bold text-blue-700 hover:underline">Xóa tất cả</button>
                        </div>
                    )}
                </div>
            </section>

            <div className="max-w-[1400px] mx-auto w-full px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 flex-1">

                {/* ===== SIDEBAR ===== */}
                <aside className={`${sidebarOpen ? 'block' : 'hidden'} w-full shrink-0 lg:block lg:w-[290px] xl:w-[300px]`}>
                    <div className="sticky top-28 max-h-[calc(100vh-8rem)] space-y-5 overflow-y-auto rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

                        {/* Filter header */}
                        <div className="flex items-center justify-between">
                            <h2 className="font-bold text-slate-900 flex items-center gap-2 text-base">
                                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
                                </svg>
                                Bộ lọc
                                {activeFiltersCount > 0 && (
                                    <span className="bg-blue-600 text-white text-sm font-bold px-1.5 py-0.5 rounded-full">{activeFiltersCount}</span>
                                )}
                            </h2>
                            {activeFiltersCount > 0 && (
                                <button onClick={clearAll} className="text-base text-blue-600 hover:underline font-semibold">
                                    Xóa tất cả
                                </button>
                            )}
                        </div>

                        {/* Categories */}
                        <div id="categories" className="space-y-3">
                            <h3 className="text-base font-black uppercase tracking-wider text-slate-400">Danh mục</h3>
                            <div className="space-y-1.5 text-base">
                                <button
                                    onClick={() => applyFilter({ categoryId: '', subCategoryId: '' })}
                                    className={`w-full text-left px-3 py-2 rounded-xl text-base font-semibold transition-colors flex items-center justify-between ${!filters.categoryId ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
                                >
                                    <span>🏆 Tất cả sản phẩm</span>
                                    <span className="text-slate-400 text-sm">{totalElements}</span>
                                </button>
                                {categories.map((cat) => (
                                    <div key={cat.id}>
                                        <button
                                            onClick={() => {
                                                applyFilter({ categoryId: cat.id, subCategoryId: '' });
                                                setExpandedCats((prev) => ({ ...prev, [cat.id]: !prev[cat.id] }));
                                            }}
                                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-base font-semibold transition-colors ${String(filters.categoryId) === String(cat.id) ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'}`}
                                        >
                                            <span>{getCategoryLabel(cat.name)}</span>
                                            <div className="flex items-center gap-1.5">
                                                {cat.subCategories?.length > 0 && (
                                                    <svg className={`w-3 h-3 transition-transform ${expandedCats[cat.id] ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                                                    </svg>
                                                )}
                                            </div>
                                        </button>
                                        {expandedCats[cat.id] && cat.subCategories?.length > 0 && (
                                            <div className="ml-3 mt-1 space-y-0.5 border-l border-slate-100 pl-3">
                                                {cat.subCategories.map((sub) => (
                                                    <button
                                                        key={sub.id}
                                                        onClick={() => applyFilter({ categoryId: cat.id, subCategoryId: sub.id })}
                                                        className={`w-full rounded-lg px-2.5 py-2 text-left text-base transition-colors ${String(filters.subCategoryId) === String(sub.id) ? 'bg-blue-50 font-semibold text-blue-700' : 'font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}
                                                    >
                                                        {getSubCategoryLabel(sub.name, cat.name)}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {categoriesError && <p className="px-3 text-base text-amber-700">{categoriesError}</p>}
                            </div>
                        </div>

                        {availableBrands.length > 0 && (
                            <div className="space-y-3 border-t border-slate-100 pt-4">
                                <h3 className="text-base font-black uppercase tracking-wider text-slate-400">Thương hiệu</h3>
                                <div className="space-y-2">
                                    {availableBrands.map((brand) => (
                                        <button
                                            key={brand}
                                            onClick={() => applyFilter({ brand: filters.brand === brand ? '' : brand })}
                                            className="w-full flex items-center justify-between gap-2 text-left text-base text-slate-700"
                                        >
                                            <span className="flex items-center gap-2">
                                                <span className={`flex h-4 w-4 items-center justify-center rounded border ${filters.brand === brand ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white'}`}>
                                                    {filters.brand === brand && <span className="text-xs">✓</span>}
                                                </span>
                                                {brand}
                                            </span>
                                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-sm text-slate-500">
                                                {products.filter((product) => product.brand === brand).length}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <PriceScope filters={filters} onFilterChange={applyFilter} />
                        <div>
                            {/* Quick price presets */}
                            <div className="flex flex-wrap gap-1.5">
                                {[
                                    { label: 'Dưới 500 nghìn', min: '', max: 500000 },
                                    { label: '500 nghìn – 2 triệu', min: 500000, max: 2000000 },
                                    { label: '2 – 5 triệu', min: 2000000, max: 5000000 },
                                    { label: 'Trên 5 triệu', min: 5000000, max: '' },
                                ].map((p) => (
                                    <button
                                        key={p.label}
                                        onClick={() => applyFilter({ minPrice: p.min, maxPrice: p.max })}
                                        className={`text-sm font-semibold px-2 py-1 rounded-lg border transition-colors ${String(filters.minPrice) === String(p.min) && String(filters.maxPrice) === String(p.max)
                                                ? 'bg-blue-600 text-white border-blue-600'
                                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-blue-300'
                                            }`}
                                    >
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Admin button */}
                        {isAdmin && <button
                            onClick={() => { setEditingProduct(null); setIsAdminModalOpen(true); }}
                            className="flex min-h-12 w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-base font-bold text-white shadow-md shadow-blue-500/20 transition-all hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-500/25 active:scale-[0.98]"
                        >
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15">
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                </svg>
                            </span>
                            <span>Thêm sản phẩm</span>
                        </button>}
                    </div>
                </aside>

                {/* ===== MAIN CONTENT ===== */}
                <main className="flex-1 min-w-0 space-y-5">
                    <div className="flex justify-end">
                        {/* Mobile filter toggle */}
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="lg:hidden flex items-center gap-1.5 bg-white border border-slate-200 text-base font-semibold px-3 py-2 rounded-xl shadow-sm"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
                            </svg>
                            Bộ lọc {activeFiltersCount > 0 && `(${activeFiltersCount})`}
                        </button>
                    </div>

                    {/* Product grid */}
                    <ProductGrid
                        products={products}
                        loading={loading}
                        error={error}
                        sortBy={filters.sortBy}
                        direction={filters.direction}
                        onSortChange={(sortBy, direction) => applyFilter({ sortBy, direction })}
                        onEditProduct={isAdmin ? (p) => { setEditingProduct(p); setIsAdminModalOpen(true); } : undefined}
                        onDeleteProduct={isAdmin ? setProductPendingDelete : undefined}
                        totalCount={totalElements}
                    />

                    {/* Pagination */}
                    <Pagination
                        page={page}
                        totalPages={totalPages}
                        totalElements={totalElements}
                        size={size}
                        onPageChange={(newPage) => setPage(newPage)}
                    />
                </main>
            </div>

            {/* Admin modal */}
            <ProductAdminModal
                isOpen={isAdmin && isAdminModalOpen}
                onClose={() => setIsAdminModalOpen(false)}
                editingProduct={editingProduct}
                onSuccess={fetchProducts}
            />

            {isAdmin && productPendingDelete && (
                <div
                    className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !deletingProduct) setProductPendingDelete(null);
                    }}
                >
                    <section
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delete-product-title"
                        aria-describedby="delete-product-description"
                        className="w-full max-w-md overflow-hidden rounded-3xl border border-white/70 bg-white shadow-2xl shadow-slate-950/25"
                    >
                        <div className="flex items-start justify-between p-6 pb-4">
                            <div className="flex items-center gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
                                    <Trash2 className="h-5 w-5" />
                                </div>
                                <div>
                                    <h2 id="delete-product-title" className="text-lg font-extrabold text-slate-900">
                                        Xóa sản phẩm?
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">Vui lòng xác nhận thao tác này.</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setProductPendingDelete(null)}
                                disabled={deletingProduct}
                                aria-label="Đóng hộp thoại"
                                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <div className="px-6 pb-6">
                            <p id="delete-product-description" className="text-sm leading-6 text-slate-600">
                                Bạn có chắc muốn xóa <span className="font-bold text-slate-900">“{productPendingDelete.name}”</span>? Sản phẩm sẽ không còn hiển thị trong danh sách.
                            </p>
                            <div className="mt-6 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setProductPendingDelete(null)}
                                    disabled={deletingProduct}
                                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    disabled={deletingProduct}
                                    className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-600/20 transition hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
                                >
                                    {deletingProduct ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <AlertTriangle className="h-4 w-4" />}
                                    {deletingProduct ? 'Đang xóa...' : 'Xóa sản phẩm'}
                                </button>
                            </div>
                        </div>
                    </section>
                </div>
            )}

            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 lg:hidden" onClick={() => setSidebarOpen(false)}>
                    <div className="absolute left-0 top-0 h-full w-72 bg-white p-4 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="font-bold text-slate-900 text-lg">Bộ lọc</h2>
                            <button onClick={() => setSidebarOpen(false)} aria-label="Đóng bộ lọc" className="p-1 hover:bg-slate-100 rounded-lg">✕</button>
                        </div>
                        {/* Categories */}
                        <div className="space-y-2">
                            <h3 className="text-base font-black uppercase tracking-wider text-slate-400 mb-2">Danh mục</h3>
                            <button onClick={() => { applyFilter({ categoryId: '', subCategoryId: '' }); setSidebarOpen(false); }}
                                className="w-full text-left px-3 py-2 rounded-xl text-base font-semibold text-slate-700 hover:bg-slate-50">
                                🏆 Tất cả sản phẩm
                            </button>
                            {categories.map((cat) => (
                                <div key={cat.id}>
                                    <button
                                        onClick={() => {
                                            applyFilter({ categoryId: cat.id, subCategoryId: '' });
                                            setExpandedCats((previous) => ({ ...previous, [cat.id]: !previous[cat.id] }));
                                        }}
                                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-base font-semibold transition-colors ${String(filters.categoryId) === String(cat.id) ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'}`}
                                    >
                                        {getCategoryLabel(cat.name)}
                                        {cat.subCategories?.length > 0 && <span aria-hidden="true">{expandedCats[cat.id] ? '⌄' : '›'}</span>}
                                    </button>
                                    {expandedCats[cat.id] && cat.subCategories?.map((sub) => (
                                        <button
                                            key={sub.id}
                                            onClick={() => {
                                                applyFilter({ categoryId: cat.id, subCategoryId: sub.id });
                                                setSidebarOpen(false);
                                            }}
                                            className={`block w-full rounded-lg py-2 pl-7 pr-3 text-left text-base ${String(filters.subCategoryId) === String(sub.id) ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-500 hover:bg-slate-50'}`}
                                        >
                                            {getSubCategoryLabel(sub.name, cat.name)}
                                        </button>
                                    ))}
                                </div>
                            ))}
                        </div>
                        <div className="mt-5">
                            <PriceScope filters={filters} onFilterChange={applyFilter} />
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
}

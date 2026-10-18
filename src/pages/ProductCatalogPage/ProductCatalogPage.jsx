import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth';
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

const isProductInInventoryStatus = (product, inventoryStatus) => {
    if (inventoryStatus === 'ALL') return true;

    const status = String(product.status || '').toUpperCase().replaceAll(' ', '_');
    const isInactive = status === 'INACTIVE';
    const isOutOfStock = status === 'OUT_OF_STOCK' ||
        (product.stockQuantity != null && Number(product.stockQuantity) <= 0);

    if (inventoryStatus === 'ACTIVE') return !isInactive && !isOutOfStock;
    if (inventoryStatus === 'INCLUDE_OUT_OF_STOCK') return !isInactive;
    if (inventoryStatus === 'INACTIVE') return isInactive;
    return true;
};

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
        new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(price);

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
                <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-400">Price scope</h3>
                <span className="whitespace-nowrap text-xs font-semibold text-blue-700">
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
                    aria-label="Minimum price"
                    className="price-scope-range absolute inset-0 z-10 h-full w-full"
                    type="range"
                    min="0"
                    max={PRICE_SCOPE_MAX}
                    step="10000"
                    value={minValue}
                    onChange={(event) => updateRange('minPrice', event.target.value)}
                />
                <input
                    aria-label="Maximum price"
                    className={`price-scope-range absolute inset-0 h-full w-full ${minPercent === maxPercent ? 'z-20' : 'z-10'}`}
                    type="range"
                    min="0"
                    max={PRICE_SCOPE_MAX}
                    step="10000"
                    value={maxValue}
                    onChange={(event) => updateRange('maxPrice', event.target.value)}
                />
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-xs">
                <label className="flex min-w-0 items-center gap-1.5 rounded-xl bg-[#eff5ff] px-3 py-2 text-slate-500">
                    <span>₫</span>
                    <input
                        aria-label="Minimum price amount"
                        type="number"
                        min="0"
                        placeholder="0"
                        value={minPriceInput}
                        onChange={(event) => updatePrice('minPrice', event.target.value)}
                        className="w-full min-w-0 bg-transparent text-slate-800 outline-none"
                    />
                </label>
                <span className="text-slate-400">to</span>
                <label className="flex min-w-0 items-center gap-1.5 rounded-xl bg-[#eff5ff] px-3 py-2 text-slate-500">
                    <span>₫</span>
                    <input
                        aria-label="Maximum price amount"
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
    { id: 'f-1', name: 'Nike Flight Basketball', brand: 'Nike', price: 850000, stockQuantity: 25, status: 'ACTIVE', imageUrls: ['https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&auto=format&fit=crop&q=80'], description: 'Official Nike Flight basketball, built to NBA specifications.', rating: 4.9, reviews: 128 },
    { id: 'f-2', name: 'Adidas UCL Champions League Ball', brand: 'Adidas', price: 650000, stockQuantity: 30, status: 'ACTIVE', imageUrls: ['https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=500&auto=format&fit=crop&q=80'], description: 'Official UEFA Champions League match ball.', rating: 4.8, reviews: 95 },
    { id: 'f-3', name: 'Yonex Astrox 99 Badminton Racket', brand: 'Yonex', price: 3200000, stockQuantity: 12, status: 'ACTIVE', imageUrls: ['https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=500&auto=format&fit=crop&q=80'], description: 'Professional Yonex Astrox 99 badminton racket.', rating: 5.0, reviews: 88 },
    { id: 'f-4', name: 'Wilson Blade 98 Tennis Racket', brand: 'Wilson', price: 4500000, stockQuantity: 8, status: 'ACTIVE', imageUrls: ['https://images.unsplash.com/photo-1617083934555-563d76e73c3f?w=500&auto=format&fit=crop&q=80'], description: 'Wilson Blade 98 tennis racket for exceptional control.', rating: 4.7, reviews: 64 },
    { id: 'f-5', name: 'Adidas Predator Pro Goalkeeper Gloves', brand: 'Adidas', price: 450000, stockQuantity: 20, status: 'ACTIVE', imageUrls: ['https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=500&auto=format&fit=crop&q=80'], description: 'Adidas Predator Pro goalkeeper gloves with enhanced grip.', rating: 4.9, reviews: 110 },
    { id: 'f-6', name: '10kg Rubber Dumbbell', brand: 'ThangSport', price: 400000, stockQuantity: 40, status: 'ACTIVE', imageUrls: ['https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&auto=format&fit=crop&q=80'], description: 'A durable 10kg rubber dumbbell for home workouts.', rating: 4.6, reviews: 52 },
    { id: 'f-7', name: 'Puma Orbita Serie A Football', brand: 'Puma', price: 680000, stockQuantity: 15, status: 'ACTIVE', imageUrls: ['https://images.unsplash.com/photo-1553778263-73a83bab9b0c?w=500&auto=format&fit=crop&q=80'], description: 'Puma Orbita Serie A football built for competitive play.', rating: 4.7, reviews: 43 },
    { id: 'f-8', name: 'Molten BG4500 Basketball FIBA', brand: 'Molten', price: 920000, stockQuantity: 0, status: 'OUT_OF_STOCK', imageUrls: ['https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&auto=format&fit=crop&q=80'], description: 'Molten BG4500 basketball, certified to FIBA standards.', rating: 4.9, reviews: 67 },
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
        inventoryStatus: 'ACTIVE',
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

    // Load categories
    useEffect(() => {
        getCategories()
            .then((res) => {
                const list = res.data?.data || res.data || [];
                setCategories(Array.isArray(list) ? list : []);
            })
            .catch((err) => {
                    console.warn('Could not load product categories:', err);
                setCategoriesError('Unable to load product categories from the backend.');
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
            if (filters.inventoryStatus && filters.inventoryStatus !== 'ALL') {
                params.inventoryStatus = filters.inventoryStatus;
            }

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
            const visibleProducts = list.filter((product) =>
                isProductInInventoryStatus(product, filters.inventoryStatus || 'ALL')
            );
            if (Array.isArray(response.data)) setTotalElements(visibleProducts.length);
            setProducts(visibleProducts);
        } catch (err) {
            if (requestId !== productRequestId.current) return;
            console.warn('API error, using fallback:', err);
            setError('Unable to connect to the backend API.');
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
            fallback = fallback.filter((product) =>
                isProductInInventoryStatus(product, filters.inventoryStatus || 'ALL')
            );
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
        setFilters({ name: '', brand: '', categoryId: '', subCategoryId: '', minPrice: '', maxPrice: '', inventoryStatus: 'ALL', sortBy: 'createdAt', direction: 'desc' });
        setPage(0);
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        applyFilter({ name: searchInput.trim() });
    };

    const handleDelete = async (id) => {
        if (!isAdmin) return;
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await deleteProduct(id);
            fetchProducts();
        } catch (err) {
            alert('Error: ' + (err.response?.data?.message || err.message));
        }
    };

    const activeFiltersCount = [
        filters.name, filters.brand, filters.categoryId, filters.subCategoryId,
        filters.minPrice, filters.maxPrice,
        filters.inventoryStatus && filters.inventoryStatus !== 'ALL' ? filters.inventoryStatus : '',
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
                categories={categories}
                selectedCategoryId={filters.categoryId}
                searchValue={searchInput}
                onSearchChange={(event) => setSearchInput(event.target.value)}
                onSearchClear={() => { setSearchInput(''); applyFilter({ name: '' }); }}
                onSearchSubmit={handleSearchSubmit}
                onCategorySelect={(categoryId) => applyFilter({ categoryId, subCategoryId: '' })}
            />

            <section className="bg-[#eef4ff]">
                <div className="max-w-[1400px] mx-auto w-full px-4 sm:px-6 py-6">
                    <div className="text-xs text-slate-500 mb-3">⌂ Home <span className="mx-2">›</span> Products</div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600 mb-1">Engineered for peak performance</p>
                            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                                {selectedSubCategoryLabel || selectedCategoryLabel || 'High-Performance Sports Gear'}
                            </h1>
                            <p className="text-sm text-slate-500 mt-1">
                                {filters.name ? `Search results for "${filters.name}"` : `${totalElements} products available`}
                            </p>
                        </div>
                        <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full bg-blue-100/80 px-4 py-2 text-xs font-semibold text-slate-700">
                            <span className="h-2 w-2 rounded-full bg-emerald-600" />
                            Showing <span className="text-blue-700">{products.length}</span> of {totalElements} products
                        </div>
                    </div>
                    {activeFiltersCount > 0 && (
                        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                            <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Active filters:</span>
                            {filters.name && (
                                <button onClick={() => { setSearchInput(''); applyFilter({ name: '' }); }} className="rounded-full bg-blue-100 px-3 py-1.5 font-semibold text-slate-700">
                                    Name: {filters.name} <span className="ml-1">×</span>
                                </button>
                            )}
                            {filters.categoryId && (
                                <button onClick={() => applyFilter({ categoryId: '', subCategoryId: '' })} className="rounded-full bg-blue-100 px-3 py-1.5 font-semibold text-slate-700">
                                    Category: {selectedSubCategoryLabel || selectedCategoryLabel} <span className="ml-1">×</span>
                                </button>
                            )}
                            {filters.brand && (
                                <button onClick={() => applyFilter({ brand: '' })} className="rounded-full bg-blue-100 px-3 py-1.5 font-semibold text-slate-700">
                                    Brand: {filters.brand} <span className="ml-1">×</span>
                                </button>
                            )}
                            {(filters.minPrice || filters.maxPrice) && (
                                <button onClick={() => applyFilter({ minPrice: '', maxPrice: '' })} className="rounded-full bg-blue-100 px-3 py-1.5 font-semibold text-slate-700">
                                    Price: {filters.minPrice || '0'} – {filters.maxPrice || 'No limit'} ₫ <span className="ml-1">×</span>
                                </button>
                            )}
                            {filters.inventoryStatus && filters.inventoryStatus !== 'ALL' && (
                                <button onClick={() => applyFilter({ inventoryStatus: 'ALL' })} className="rounded-full bg-blue-100 px-3 py-1.5 font-semibold text-slate-700">
                                    Availability: {filters.inventoryStatus === 'ACTIVE' ? 'Active Stock Only' : filters.inventoryStatus === 'INCLUDE_OUT_OF_STOCK' ? 'Include Out of Stock' : 'Archived / Inactive'} <span className="ml-1">×</span>
                                </button>
                            )}
                            <button onClick={clearAll} className="ml-1 font-bold text-blue-700 hover:underline">Clear all</button>
                        </div>
                    )}
                </div>
            </section>

            <div className="max-w-[1400px] mx-auto w-full px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 flex-1">

                {/* ===== SIDEBAR ===== */}
                <aside className={`${sidebarOpen ? 'block' : 'hidden'} w-full shrink-0 lg:block lg:w-[250px]`}>
                    <div className="sticky top-28 max-h-[calc(100vh-8rem)] space-y-5 overflow-y-auto rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

                        {/* Filter header */}
                        <div className="flex items-center justify-between">
                            <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
                                </svg>
                                Filters
                                {activeFiltersCount > 0 && (
                                    <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{activeFiltersCount}</span>
                                )}
                            </h2>
                            {activeFiltersCount > 0 && (
                                <button onClick={clearAll} className="text-xs text-blue-600 hover:underline font-semibold">
                                    Clear all
                                </button>
                            )}
                        </div>

                        {/* Categories */}
                        <div className="space-y-3">
                            <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-400">Categories</h3>
                            <div className="space-y-1.5">
                                <button
                                    onClick={() => applyFilter({ categoryId: '', subCategoryId: '' })}
                                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-between ${!filters.categoryId ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
                                >
                                    <span>🏆 All products</span>
                                    <span className="text-slate-400 text-[10px]">{totalElements}</span>
                                </button>
                                {categories.map((cat) => (
                                    <div key={cat.id}>
                                        <button
                                            onClick={() => {
                                                applyFilter({ categoryId: cat.id, subCategoryId: '' });
                                                setExpandedCats((prev) => ({ ...prev, [cat.id]: !prev[cat.id] }));
                                            }}
                                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors ${String(filters.categoryId) === String(cat.id) ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'}`}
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
                                                        className={`w-full rounded-lg px-2.5 py-2 text-left text-[11px] transition-colors ${String(filters.subCategoryId) === String(sub.id) ? 'bg-blue-50 font-semibold text-blue-700' : 'font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}
                                                    >
                                                        {getSubCategoryLabel(sub.name, cat.name)}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {categoriesError && <p className="px-3 text-xs text-amber-700">{categoriesError}</p>}
                            </div>
                        </div>

                        {availableBrands.length > 0 && (
                            <div className="space-y-3 border-t border-slate-100 pt-4">
                                <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-400">Brands</h3>
                                <div className="space-y-2">
                                    {availableBrands.map((brand) => (
                                        <button
                                            key={brand}
                                            onClick={() => applyFilter({ brand: filters.brand === brand ? '' : brand })}
                                            className="w-full flex items-center justify-between gap-2 text-left text-xs text-slate-700"
                                        >
                                            <span className="flex items-center gap-2">
                                                <span className={`flex h-4 w-4 items-center justify-center rounded border ${filters.brand === brand ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white'}`}>
                                                    {filters.brand === brand && <span className="text-[10px]">✓</span>}
                                                </span>
                                                {brand}
                                            </span>
                                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500">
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
                                    { label: 'Under 500K', min: '', max: 500000 },
                                    { label: '500K – 2M', min: 500000, max: 2000000 },
                                    { label: '2M – 5M', min: 2000000, max: 5000000 },
                                    { label: 'Over 5M', min: 5000000, max: '' },
                                ].map((p) => (
                                    <button
                                        key={p.label}
                                        onClick={() => applyFilter({ minPrice: p.min, maxPrice: p.max })}
                                        className={`text-[10px] font-semibold px-2 py-1 rounded-lg border transition-colors ${String(filters.minPrice) === String(p.min) && String(filters.maxPrice) === String(p.max)
                                                ? 'bg-blue-600 text-white border-blue-600'
                                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-blue-300'
                                            }`}
                                    >
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <fieldset className="space-y-3 border-t border-slate-100 pt-4">
                            <legend className="text-[11px] font-black uppercase tracking-wider text-slate-400">Inventory Status</legend>
                            <div className="space-y-2.5 text-xs">
                                {[
                                    { value: 'ALL', label: 'All Statuses' },
                                    { value: 'ACTIVE', label: 'Active Stock Only', activeDot: true },
                                    { value: 'INCLUDE_OUT_OF_STOCK', label: 'Include Out of Stock' },
                                    { value: 'INACTIVE', label: 'Archived / Inactive' },
                                ].map((option) => (
                                    <label
                                        key={option.value}
                                        className={`flex cursor-pointer items-center gap-2.5 ${filters.inventoryStatus === option.value ? 'font-semibold text-slate-900' : 'font-medium text-slate-600 hover:text-slate-900'}`}
                                    >
                                        <input
                                            type="radio"
                                            name="inventoryStatus"
                                            value={option.value}
                                            checked={(filters.inventoryStatus || 'ALL') === option.value}
                                            onChange={() => applyFilter({ inventoryStatus: option.value })}
                                            className="h-3.5 w-3.5 shrink-0 accent-blue-600"
                                        />
                                        <span className="flex items-center gap-1.5">
                                            {option.activeDot && <span className="inline-block h-2 w-2 rounded-full bg-emerald-700" />}
                                            {option.label}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>

                        {/* Admin button */}
                        {isAdmin && <button
                            onClick={() => { setEditingProduct(null); setIsAdminModalOpen(true); }}
                            className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            Add Product (Admin)
                        </button>}
                    </div>
                </aside>

                {/* ===== MAIN CONTENT ===== */}
                <main className="flex-1 min-w-0 space-y-5">
                    <div className="flex justify-end">
                        {/* Mobile filter toggle */}
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="lg:hidden flex items-center gap-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold px-3 py-2 rounded-xl shadow-sm"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
                            </svg>
                            Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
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
                        onDeleteProduct={isAdmin ? handleDelete : undefined}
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

            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 lg:hidden" onClick={() => setSidebarOpen(false)}>
                    <div className="absolute left-0 top-0 h-full w-72 bg-white p-4 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="font-bold text-slate-900">Filters</h2>
                            <button onClick={() => setSidebarOpen(false)} className="p-1 hover:bg-slate-100 rounded-lg">✕</button>
                        </div>
                        {/* Categories */}
                        <div className="space-y-2">
                            <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2">Categories</h3>
                            <button onClick={() => { applyFilter({ categoryId: '', subCategoryId: '' }); setSidebarOpen(false); }}
                                className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                🏆 All products
                            </button>
                            {categories.map((cat) => (
                                <div key={cat.id}>
                                    <button
                                        onClick={() => {
                                            applyFilter({ categoryId: cat.id, subCategoryId: '' });
                                            setExpandedCats((previous) => ({ ...previous, [cat.id]: !previous[cat.id] }));
                                        }}
                                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${String(filters.categoryId) === String(cat.id) ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'}`}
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
                                            className={`block w-full rounded-lg py-2 pl-7 pr-3 text-left text-xs ${String(filters.subCategoryId) === String(sub.id) ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-500 hover:bg-slate-50'}`}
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

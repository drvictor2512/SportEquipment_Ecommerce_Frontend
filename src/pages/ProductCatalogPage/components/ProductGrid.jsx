import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import ProductCard from '../../../components/ProductCard';

export default function ProductGrid({
    products = [],
    loading = false,
    error = null,
    sortBy = 'createdAt',
    direction = 'desc',
    onSortChange,
    onEditProduct,
    onDeleteProduct,
    totalCount = 0,
}) {
    const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

    const handleSortSelect = (e) => {
        const val = e.target.value;
        const [field, dir] = val.split(':');
        if (onSortChange) onSortChange(field, dir);
    };

    const currentSortValue = `${sortBy}:${direction}`;

    return (
        <div className="space-y-5">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-sm">
                <div className="flex items-center gap-3 flex-wrap">
                    {/* Sort */}
                    <div className="flex items-center gap-2 text-sm">
                        <span className="text-slate-400 font-semibold uppercase tracking-wider text-sm">Sắp xếp:</span>
                        <select
                            value={currentSortValue}
                            onChange={handleSortSelect}
                            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-base font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
                        >
                            <option value="createdAt:desc">Mới nhất</option>
                            <option value="price:asc">Giá: thấp đến cao</option>
                            <option value="price:desc">Giá: cao đến thấp</option>
                            <option value="name:asc">Tên: A đến Z</option>
                            <option value="name:desc">Tên: Z đến A</option>
                            <option value="stockQuantity:desc">Tồn kho nhiều nhất</option>
                        </select>
                    </div>

                    {/* Result count */}
                    <span className="text-slate-400 text-base font-medium">
                        {loading ? (
                            <span className="flex items-center gap-1.5">
                                <span className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                                Đang tải...
                            </span>
                        ) : (
                            <>{products.length} / {totalCount} sản phẩm</>
                        )}
                    </span>
                </div>

                {/* View toggle */}
                <div className="flex items-center bg-slate-100 rounded-xl p-1 gap-1 self-start">
                    <button
                        type="button"
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
                        title="Dạng lưới"
                        aria-label="Dạng lưới"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                    </button>
                    <button
                        type="button"
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
                        title="Dạng danh sách"
                        aria-label="Dạng danh sách"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Error banner */}
            {error && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-base text-amber-700 flex items-center gap-2">
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{error}{products.length > 0 ? ' — Đang hiển thị sản phẩm mẫu.' : ''}</span>
                </div>
            )}

            {/* Skeleton loading */}
            {loading && products.length === 0 ? (
                <div className={viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'
                    : 'flex flex-col gap-3'
                }>
                    {[...Array(viewMode === 'grid' ? 8 : 5)].map((_, i) => (
                        <div key={i} className={`bg-white rounded-2xl border border-slate-100 animate-pulse ${viewMode === 'list' ? 'flex gap-0 h-36' : ''}`}>
                            <div className={`bg-slate-200 ${viewMode === 'list' ? 'w-40 h-full rounded-l-2xl' : 'aspect-[3/4] rounded-t-2xl'}`} />
                            <div className={`p-4 space-y-3 ${viewMode === 'list' ? 'flex-1' : ''}`}>
                                <div className="h-3 bg-slate-200 rounded w-1/3" />
                                <div className="h-4 bg-slate-200 rounded w-4/5" />
                                <div className="h-3 bg-slate-100 rounded w-1/2" />
                                {viewMode === 'grid' && <div className="h-8 bg-slate-200 rounded mt-3" />}
                            </div>
                        </div>
                    ))}
                </div>
            ) : products.length === 0 ? (
                /* Empty state */
                <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-16 text-center">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center text-2xl mb-4">🏋️</div>
                    <h3 className="font-bold text-slate-800 text-lg">Không tìm thấy sản phẩm</h3>
                    <p className="text-slate-400 text-base mt-1 max-w-xs mx-auto">
                        Hãy thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm.
                    </p>
                </div>
            ) : (
                /* Products */
                <div className={viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'
                    : 'flex flex-col gap-3'
                }>
                    {products.map((p) => (
                        <div key={p.id} className="relative group/card">
                            <ProductCard product={p} viewMode={viewMode} catalogMode />
                            {/* Admin overlay buttons */}
                            {(onEditProduct || onDeleteProduct) && (
                                <div className={`absolute right-3 z-10 flex gap-2 opacity-0 transition-all duration-200 group-hover/card:translate-y-0 group-hover/card:opacity-100 group-hover/card:pointer-events-auto pointer-events-none translate-y-1 ${viewMode === 'grid' ? 'top-12' : 'top-3'}`}>
                                    {onEditProduct && (
                                        <button
                                            type="button"
                                            onClick={(e) => { e.stopPropagation(); onEditProduct(p); }}
                                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/70 bg-white/95 text-slate-600 shadow-lg shadow-slate-900/10 backdrop-blur transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                                            title="Chỉnh sửa sản phẩm"
                                            aria-label="Chỉnh sửa sản phẩm"
                                        ><Pencil className="h-4 w-4" /></button>
                                    )}
                                    {onDeleteProduct && (
                                        <button
                                            type="button"
                                            onClick={(e) => { e.stopPropagation(); onDeleteProduct(p); }}
                                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-100 bg-white/95 text-rose-600 shadow-lg shadow-slate-900/10 backdrop-blur transition-all hover:-translate-y-0.5 hover:border-rose-600 hover:bg-rose-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
                                            title="Xóa sản phẩm"
                                            aria-label="Xóa sản phẩm"
                                        ><Trash2 className="h-4 w-4" /></button>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
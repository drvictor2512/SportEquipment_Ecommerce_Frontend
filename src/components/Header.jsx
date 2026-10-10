import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getCategoryLabel } from '../utils/categoryLabels';

const FALLBACK_CATEGORIES = ['Running', 'Training', 'Basketball', 'Outdoor', 'Footwear', 'Apparel'];

export default function Header({
    categories = [],
    selectedCategoryId = '',
    searchValue = '',
    onSearchChange,
    onSearchClear,
    onSearchSubmit,
    onCategorySelect,
}) {
    const [localSearch, setLocalSearch] = useState(searchValue);
    const navigate = useNavigate();
    const location = useLocation();
    const value = onSearchChange ? searchValue : localSearch;
    const quickCategories = categories.length > 0
        ? categories.slice(0, 8).map((category) => ({
            id: category.id,
            label: getCategoryLabel(category.name),
        }))
        : FALLBACK_CATEGORIES.map((label) => ({ id: null, label }));

    const handleSubmit = (event) => {
        event.preventDefault();
        if (onSearchSubmit) {
            onSearchSubmit(event);
            return;
        }

        const search = value.trim();
        navigate(search ? `/catalog?search=${encodeURIComponent(search)}` : '/catalog');
    };

    const handleCategoryClick = (category) => {
        if (category.id && onCategorySelect) {
            onCategorySelect(category.id);
        } else if (category.id) {
            navigate(`/catalog?categoryId=${encodeURIComponent(category.id)}`);
        } else {
            navigate(`/catalog?search=${encodeURIComponent(category.label)}`);
        }
    };

    return (
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
            <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-4 px-4 sm:px-6">
                <Link to="/catalog" className="flex shrink-0 items-center gap-2" aria-label="ApexSport home">
                    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 text-white">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </span>
                    <span className="text-lg font-black tracking-tight text-slate-900">APEXSPORT</span>
                </Link>

                <form onSubmit={handleSubmit} className="relative hidden min-w-40 max-w-md flex-1 md:block">
                    <svg className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m21 21-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                    </svg>
                    <input
                        type="search"
                        value={value}
                        onChange={(event) => onSearchChange ? onSearchChange(event) : setLocalSearch(event.target.value)}
                        placeholder="Search technical gear, footwear, carbon apparel..."
                        aria-label="Search products"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-9 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    {value && (
                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => onSearchClear ? onSearchClear() : setLocalSearch('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400 hover:text-slate-700"
                        >
                            ×
                        </button>
                    )}
                </form>

                <nav className="ml-auto hidden items-center gap-5 text-xs font-semibold text-slate-600 lg:flex">
                    <Link to="/catalog" className={`whitespace-nowrap ${location.pathname.startsWith('/catalog') ? 'text-blue-600' : 'hover:text-slate-900'}`}>Products</Link>
                    <Link to="/catalog#categories" className="whitespace-nowrap hover:text-slate-900">Categories</Link>
                    <a href="#" className="whitespace-nowrap hover:text-slate-900">My Orders</a>
                    <a href="#reviews" className="whitespace-nowrap hover:text-slate-900">My Reviews</a>
                </nav>

                <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 lg:ml-0">
                    <button type="button" aria-label="Favorites" className="rounded-md p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900">
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                        </svg>
                    </button>
                    <button type="button" aria-label="Shopping bag" className="relative rounded-md p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900">
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M6 8h12l1 13H5L6 8Zm3 0V6a3 3 0 0 1 6 0v2" />
                        </svg>
                        <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-blue-600 px-0.5 text-[9px] font-bold text-white">3</span>
                    </button>
                    <button type="button" aria-label="Account menu" className="flex items-center gap-1 text-slate-500">
                        <img
                            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80"
                            alt="Account"
                            className="h-7 w-7 rounded-full object-cover"
                        />
                        <svg className="hidden h-3 w-3 sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m7 10 5 5 5-5" />
                        </svg>
                    </button>
                </div>
            </div>

            <nav id="categories" aria-label="Product categories" className="border-t border-slate-100">
                <div className="mx-auto flex h-9 max-w-[1400px] items-center gap-7 overflow-x-auto px-4 text-[11px] font-medium text-slate-600 sm:px-6">
                    {quickCategories.map((category) => (
                        <button
                            key={category.id ?? category.label}
                            type="button"
                            onClick={() => handleCategoryClick(category)}
                            className={`shrink-0 whitespace-nowrap transition-colors hover:text-blue-600 ${
                                category.id && String(category.id) === String(selectedCategoryId) ? 'font-bold text-blue-600' : ''
                            }`}
                        >
                            {category.label}
                        </button>
                    ))}
                </div>
            </nav>
        </header>
    );
}

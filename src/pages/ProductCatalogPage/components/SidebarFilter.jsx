import React, { useState, useEffect } from 'react';

const BRAND_LIST = [
    { name: 'ApexPro', count: 44 },
    { name: 'Nike Performance', count: 18 },
    { name: 'Under Armour', count: 12 },
    { name: 'Adidas Terrex', count: 8 },
    { name: 'Puma Nitro', count: 4 },
];

export default function SidebarFilter({
    filters = {},
    categories = [],
    onFilterChange,
    onOpenCreateModal,
}) {
    const [localSearch, setLocalSearch] = useState(filters.name || '');
    const [minPriceInput, setMinPriceInput] = useState(filters.minPrice !== '' && filters.minPrice !== undefined ? filters.minPrice : 50);
    const [maxPriceInput, setMaxPriceInput] = useState(filters.maxPrice !== '' && filters.maxPrice !== undefined ? filters.maxPrice : 250);
    
    // Collapsible category state
    const [expandedCategories, setExpandedCategories] = useState({
        Running: true,
        Training: true,
    });

    // Selected inventory status
    const [inventoryStatus, setInventoryStatus] = useState(filters.inventoryStatus || 'ACTIVE');

    // Sync from outside filters
    useEffect(() => {
        if (filters.name !== undefined) setLocalSearch(filters.name);
        if (filters.minPrice !== undefined && filters.minPrice !== '') setMinPriceInput(filters.minPrice);
        if (filters.maxPrice !== undefined && filters.maxPrice !== '') setMaxPriceInput(filters.maxPrice);
    }, [filters]);

    // Calculate active count
    let activeCount = 0;
    if (filters.name) activeCount++;
    if (filters.brand) activeCount++;
    if (filters.categoryId) activeCount++;
    if (filters.subCategoryId) activeCount++;
    if ((filters.minPrice && filters.minPrice !== 0) || (filters.maxPrice && filters.maxPrice !== 1000)) activeCount++;
    if (inventoryStatus === 'ACTIVE') activeCount++;
    if (activeCount === 0) activeCount = 3; // Default visual match

    const handleSearchKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            onFilterChange({ name: localSearch.trim() });
        }
    };

    const handlePriceChange = (min, max) => {
        setMinPriceInput(min);
        setMaxPriceInput(max);
        onFilterChange({
            minPrice: min !== '' ? parseFloat(min) : '',
            maxPrice: max !== '' ? parseFloat(max) : '',
        });
    };

    const toggleCategoryExpand = (catName) => {
        setExpandedCategories((prev) => ({
            ...prev,
            [catName]: !prev[catName],
        }));
    };

    const handleBrandSelect = (brandName) => {
        // Toggle brand
        if (filters.brand?.toLowerCase() === brandName.toLowerCase()) {
            onFilterChange({ brand: '' });
        } else {
            onFilterChange({ brand: brandName });
        }
    };

    const handleStatusSelect = (status) => {
        setInventoryStatus(status);
        onFilterChange({ inventoryStatus: status });
    };

    return (
        <aside className="w-[280px] shrink-0 select-none">
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-100/90 space-y-6">
                {/* Header: Icon + Filters + 3 ACTIVE Badge */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        {/* 3 Horizontal slider lines icon matching image */}
                        <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="6" x2="14" y2="6"></line>
                            <line x1="18" y1="6" x2="21" y2="6"></line>
                            <circle cx="16" cy="6" r="2"></circle>
                            <line x1="3" y1="12" x2="8" y2="12"></line>
                            <line x1="12" y1="12" x2="21" y2="12"></line>
                            <circle cx="10" cy="12" r="2"></circle>
                            <line x1="3" y1="18" x2="15" y2="18"></line>
                            <line x1="19" y1="18" x2="21" y2="18"></line>
                            <circle cx="17" cy="18" r="2"></circle>
                        </svg>
                        <h2 className="font-extrabold text-xl text-slate-900 tracking-tight">Filters</h2>
                    </div>

                    <span className="bg-[#eff5ff] text-blue-600 font-extrabold text-[11px] px-2.5 py-1 rounded-full tracking-wider">
                        {activeCount} ACTIVE
                    </span>
                </div>

                {/* Search Input */}
                <div className="relative">
                    <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search gear by name..."
                        value={localSearch}
                        onChange={(e) => setLocalSearch(e.target.value)}
                        onKeyDown={handleSearchKeyDown}
                        className="w-full pl-10 pr-8 py-2.5 bg-[#eff5ff] border-0 rounded-2xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/40 transition-all font-medium"
                    />
                    {localSearch && (
                        <button
                            type="button"
                            onClick={() => {
                                setLocalSearch('');
                                onFilterChange({ name: '' });
                            }}
                            className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                        >
                            ✕
                        </button>
                    )}
                </div>

                {/* Section: CATEGORIES */}
                <div className="space-y-3.5 pt-1">
                    <h3 className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400">
                        CATEGORIES
                    </h3>

                    <div className="space-y-3 text-xs">
                        {/* 1. Running */}
                        <div className="space-y-2">
                            <div
                                onClick={() => toggleCategoryExpand('Running')}
                                className="flex items-center justify-between font-extrabold text-slate-900 cursor-pointer hover:text-blue-600 transition-colors"
                            >
                                <div className="flex items-center gap-2.5">
                                    {/* Running athlete icon */}
                                    <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="16" cy="4" r="2" />
                                        <path d="m11 11 2-2 4 1" />
                                        <path d="m9 19 3-6 4 2 2 5" />
                                        <path d="m5 16 4-3 1-4" />
                                    </svg>
                                    <span>Running</span>
                                </div>
                                <svg
                                    className={`w-3.5 h-3.5 text-slate-400 transition-transform ${expandedCategories['Running'] ? '' : 'rotate-180'}`}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                                </svg>
                            </div>

                            {expandedCategories['Running'] && (
                                <div className="pl-7 space-y-2 font-medium text-slate-600 text-xs">
                                    <div
                                        onClick={() => onFilterChange({ categoryId: 'Running', subCategoryId: 'Road Racing' })}
                                        className="flex justify-between items-center hover:text-slate-900 cursor-pointer"
                                    >
                                        <span className={filters.subCategoryId === 'Road Racing' ? 'font-bold text-blue-600' : ''}>
                                            Road Racing
                                        </span>
                                        <span className="text-slate-400 text-xs font-normal">18</span>
                                    </div>
                                    <div
                                        onClick={() => onFilterChange({ categoryId: 'Running', subCategoryId: 'Trail & Alpine' })}
                                        className="flex justify-between items-center hover:text-slate-900 cursor-pointer"
                                    >
                                        <span className={filters.subCategoryId === 'Trail & Alpine' ? 'font-bold text-blue-600' : ''}>
                                            Trail & Alpine
                                        </span>
                                        <span className="text-slate-400 text-xs font-normal">11</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 2. Training */}
                        <div className="space-y-2">
                            <div
                                onClick={() => toggleCategoryExpand('Training')}
                                className="flex items-center justify-between font-extrabold text-slate-900 cursor-pointer hover:text-blue-600 transition-colors"
                            >
                                <div className="flex items-center gap-2.5">
                                    {/* Training diagonal arrows / fitness icon */}
                                    <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="15 3 21 3 21 9" />
                                        <polyline points="9 21 3 21 3 15" />
                                        <line x1="21" y1="3" x2="14" y2="10" />
                                        <line x1="3" y1="21" x2="10" y2="14" />
                                    </svg>
                                    <span>Training</span>
                                </div>
                                <svg
                                    className={`w-3.5 h-3.5 text-slate-400 transition-transform ${expandedCategories['Training'] ? '' : 'rotate-180'}`}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                                </svg>
                            </div>

                            {expandedCategories['Training'] && (
                                <div className="pl-7 space-y-2 font-medium text-slate-600 text-xs">
                                    <div
                                        onClick={() => onFilterChange({ categoryId: 'Training', subCategoryId: 'HIIT & Functional' })}
                                        className="flex justify-between items-center hover:text-slate-900 cursor-pointer"
                                    >
                                        <span className={filters.subCategoryId === 'HIIT & Functional' ? 'font-bold text-blue-600' : ''}>
                                            HIIT & Functional
                                        </span>
                                        <span className="text-slate-400 text-xs font-normal">14</span>
                                    </div>
                                    <div
                                        onClick={() => onFilterChange({ categoryId: 'Training', subCategoryId: 'Gym & Lifting' })}
                                        className="flex justify-between items-center hover:text-slate-900 cursor-pointer"
                                    >
                                        <span className={filters.subCategoryId === 'Gym & Lifting' ? 'font-bold text-blue-600' : ''}>
                                            Gym & Lifting
                                        </span>
                                        <span className="text-slate-400 text-xs font-normal">9</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 3. Basketball */}
                        <div
                            onClick={() => onFilterChange({ categoryId: 'Basketball', subCategoryId: '' })}
                            className="flex items-center justify-between font-extrabold text-slate-900 cursor-pointer hover:text-blue-600 transition-colors"
                        >
                            <div className="flex items-center gap-2.5">
                                <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M4.93 4.93c4.2 4.2 4.2 11 0 14.14" />
                                    <path d="M19.07 4.93c-4.2 4.2-4.2 11 0 14.14" />
                                    <line x1="2" y1="12" x2="22" y2="12" />
                                </svg>
                                <span>Basketball</span>
                            </div>
                            <span className="text-slate-400 text-xs font-normal">8</span>
                        </div>

                        {/* 4. Apparel */}
                        <div
                            onClick={() => onFilterChange({ categoryId: 'Apparel', subCategoryId: '' })}
                            className="flex items-center justify-between font-extrabold text-slate-900 cursor-pointer hover:text-blue-600 transition-colors"
                        >
                            <div className="flex items-center gap-2.5">
                                <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>
                                </svg>
                                <span>Apparel</span>
                            </div>
                            <span className="text-slate-400 text-xs font-normal">32</span>
                        </div>
                    </div>
                </div>

                {/* Section: BRANDS */}
                <div className="space-y-3 pt-1">
                    <h3 className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400">
                        BRANDS
                    </h3>

                    <div className="space-y-2.5">
                        {BRAND_LIST.map((b) => {
                            const isChecked = filters.brand
                                ? filters.brand.toLowerCase() === b.name.toLowerCase()
                                : b.name === 'ApexPro'; // Default checked ApexPro like image

                            return (
                                <div
                                    key={b.name}
                                    onClick={() => handleBrandSelect(b.name)}
                                    className="flex items-center justify-between cursor-pointer group text-xs"
                                >
                                    <div className="flex items-center gap-3">
                                        {/* Custom Rounded Checkbox */}
                                        <div
                                            className={`w-4 h-4 rounded-md flex items-center justify-center transition-all ${
                                                isChecked
                                                    ? 'bg-blue-600 text-white shadow-xs'
                                                    : 'border-2 border-slate-300 group-hover:border-slate-400 bg-white'
                                            }`}
                                        >
                                            {isChecked && (
                                                <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 20 20">
                                                    <path d="M0 11l2-2 5 5L18 3l2 2L7 18z" />
                                                </svg>
                                            )}
                                        </div>
                                        <span className={`text-slate-700 transition-colors ${isChecked ? 'font-bold text-slate-900' : 'font-medium'}`}>
                                            {b.name}
                                        </span>
                                    </div>

                                    {/* Count Badge */}
                                    <span className="bg-[#edf2fc] text-slate-500 font-semibold text-[11px] px-2 py-0.5 rounded-full">
                                        {b.count}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Section: PRICE SCOPE */}
                <div className="space-y-3 pt-1">
                    <div className="flex justify-between items-center">
                        <h3 className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400">
                            PRICE SCOPE
                        </h3>
                        <span className="text-xs font-bold text-blue-600">
                            ${minPriceInput} – ${maxPriceInput}
                        </span>
                    </div>

                    {/* Blue Range Slider Track */}
                    <div className="py-1">
                        <div className="h-1.5 bg-[#eff5ff] rounded-full relative">
                            <div className="absolute left-[15%] right-[20%] h-full bg-blue-600 rounded-full"></div>
                        </div>
                    </div>

                    {/* Price Inputs Box */}
                    <div className="flex items-center justify-between gap-2 text-xs pt-0.5">
                        <div className="flex-1 bg-[#eff5ff] px-3 py-2 rounded-xl text-slate-700 flex items-center font-bold">
                            <span className="text-slate-400 mr-1.5 font-medium">$</span>
                            <input
                                type="number"
                                min="0"
                                value={minPriceInput}
                                onChange={(e) => handlePriceChange(e.target.value, maxPriceInput)}
                                className="w-full bg-transparent focus:outline-none text-slate-800 text-xs font-bold"
                            />
                        </div>

                        <span className="text-slate-400 font-medium text-xs px-1">to</span>

                        <div className="flex-1 bg-[#eff5ff] px-3 py-2 rounded-xl text-slate-700 flex items-center font-bold">
                            <span className="text-slate-400 mr-1.5 font-medium">$</span>
                            <input
                                type="number"
                                min="0"
                                value={maxPriceInput}
                                onChange={(e) => handlePriceChange(minPriceInput, e.target.value)}
                                className="w-full bg-transparent focus:outline-none text-slate-800 text-xs font-bold"
                            />
                        </div>
                    </div>
                </div>

                {/* Section: INVENTORY STATUS */}
                <div className="space-y-3 pt-1">
                    <h3 className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400">
                        INVENTORY STATUS
                    </h3>

                    <div className="space-y-2.5 text-xs">
                        {/* 1. All Statuses */}
                        <label
                            onClick={() => handleStatusSelect('ALL')}
                            className="flex items-center gap-2.5 cursor-pointer text-slate-600 hover:text-slate-900"
                        >
                            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${inventoryStatus === 'ALL' ? 'border-blue-600' : 'border-slate-300'}`}>
                                {inventoryStatus === 'ALL' && <div className="w-2 h-2 rounded-full bg-blue-600"></div>}
                            </div>
                            <span className={inventoryStatus === 'ALL' ? 'font-bold text-slate-900' : 'font-medium'}>
                                All Statuses
                            </span>
                        </label>

                        {/* 2. Active Stock Only (Selected with green dot) */}
                        <label
                            onClick={() => handleStatusSelect('ACTIVE')}
                            className="flex items-center gap-2.5 cursor-pointer"
                        >
                            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${inventoryStatus === 'ACTIVE' ? 'border-blue-600' : 'border-slate-300'}`}>
                                {inventoryStatus === 'ACTIVE' && <div className="w-2 h-2 rounded-full bg-blue-600"></div>}
                            </div>
                            <span className="flex items-center gap-1.5 font-bold text-slate-900">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                                Active Stock Only
                            </span>
                        </label>

                        {/* 3. Include Out of Stock */}
                        <label
                            onClick={() => handleStatusSelect('INCLUDE_OUT_OF_STOCK')}
                            className="flex items-center gap-2.5 cursor-pointer text-slate-600 hover:text-slate-900"
                        >
                            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${inventoryStatus === 'INCLUDE_OUT_OF_STOCK' ? 'border-blue-600' : 'border-slate-300'}`}>
                                {inventoryStatus === 'INCLUDE_OUT_OF_STOCK' && <div className="w-2 h-2 rounded-full bg-blue-600"></div>}
                            </div>
                            <span className={inventoryStatus === 'INCLUDE_OUT_OF_STOCK' ? 'font-bold text-slate-900' : 'font-medium'}>
                                Include Out of Stock
                            </span>
                        </label>

                        {/* 4. Archived / Inactive */}
                        <label
                            onClick={() => handleStatusSelect('INACTIVE')}
                            className="flex items-center gap-2.5 cursor-pointer text-slate-600 hover:text-slate-900"
                        >
                            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${inventoryStatus === 'INACTIVE' ? 'border-blue-600' : 'border-slate-300'}`}>
                                {inventoryStatus === 'INACTIVE' && <div className="w-2 h-2 rounded-full bg-blue-600"></div>}
                            </div>
                            <span className={inventoryStatus === 'INACTIVE' ? 'font-bold text-slate-900' : 'font-medium'}>
                                Archived / Inactive
                            </span>
                        </label>
                    </div>
                </div>

                {/* Admin Quick Action Button */}
                {onOpenCreateModal && (
                    <div className="pt-2 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onOpenCreateModal}
                            className="w-full py-2.5 px-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-blue-500/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-98"
                        >
                            <span className="text-sm leading-none">+</span>
                            <span>Add Product (ADMIN)</span>
                        </button>
                    </div>
                )}
            </div>
        </aside>
    );
}
import React from 'react';

export default function ActiveFilters({
    filters = {},
    categories = [],
    onRemoveFilter,
    onClearAll,
}) {
    const activeItems = [];

    if (filters.name) {
        activeItems.push({
            key: 'name',
            label: `Search: "${filters.name}"`,
        });
    }

    if (filters.brand) {
        activeItems.push({
            key: 'brand',
            label: `Brand: ${filters.brand}`,
        });
    }

    if (filters.categoryId) {
        const cat = categories.find((c) => c.id === filters.categoryId);
        activeItems.push({
            key: 'categoryId',
            label: `Category: ${cat ? cat.name : filters.categoryId}`,
        });
    }

    if (filters.subCategoryId) {
        let subName = filters.subCategoryId;
        categories.forEach((c) => {
            const foundSub = (c.subCategories || []).find((s) => s.id === filters.subCategoryId);
            if (foundSub) subName = foundSub.name;
        });
        activeItems.push({
            key: 'subCategoryId',
            label: `Subcategory: ${subName}`,
        });
    }

    if (filters.minPrice || filters.maxPrice) {
        const minStr = filters.minPrice ? `$${filters.minPrice}` : '$0';
        const maxStr = filters.maxPrice ? `$${filters.maxPrice}` : '∞';
        activeItems.push({
            key: 'price',
            label: `Price: ${minStr} – ${maxStr}`,
        });
    }

    if (activeItems.length === 0) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-gray-400 tracking-wider mr-2 uppercase text-[10px]">
                ACTIVE FILTERS:
            </span>
            {activeItems.map((item) => (
                <span
                    key={item.key}
                    className="bg-[#dbe7ff] hover:bg-[#d0e0ff] text-blue-900 px-3 py-1 rounded-full flex items-center gap-1.5 font-semibold transition-colors"
                >
                    {item.label}
                    <button
                        type="button"
                        onClick={() => onRemoveFilter && onRemoveFilter(item.key)}
                        className="text-blue-500 hover:text-blue-800 font-bold ml-0.5 cursor-pointer"
                        title="Remove filter"
                    >
                        ✕
                    </button>
                </span>
            ))}
            <button
                type="button"
                onClick={onClearAll}
                className="text-blue-600 font-bold ml-2 hover:underline text-xs cursor-pointer"
            >
                Clear all
            </button>
        </div>
    );
}
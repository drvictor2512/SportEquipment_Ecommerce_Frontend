import React from 'react';

export default function Pagination({
    page = 0,
    totalPages = 1,
    totalElements = 0,
    size = 20,
    onPageChange,
}) {
    if (totalPages <= 1 && totalElements <= size) {
        return null;
    }

    const startItem = totalElements === 0 ? 0 : page * size + 1;
    const endItem = Math.min((page + 1) * size, totalElements);

    const getPageNumbers = () => {
        const pages = [];
        const maxShown = 5;
        let start = Math.max(0, page - 2);
        let end = Math.min(totalPages - 1, start + maxShown - 1);

        if (end - start < maxShown - 1) {
            start = Math.max(0, end - maxShown + 1);
        }

        for (let i = start; i <= end; i++) {
            pages.push(i);
        }
        return pages;
    };

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-gray-200 text-xs text-gray-600">
            <div>
                Showing <span className="font-bold text-gray-900">{startItem} - {endItem}</span> of{" "}
                <span className="font-bold text-gray-900">{totalElements}</span> products
            </div>
            <div className="flex items-center gap-1 font-semibold">
                <button
                    disabled={page <= 0}
                    onClick={() => onPageChange && onPageChange(page - 1)}
                    className="px-3 py-1.5 text-gray-600 hover:text-black disabled:text-gray-300 disabled:cursor-not-allowed cursor-pointer"
                >
                    &lt; Previous
                </button>

                {getPageNumbers().map((pNum) => (
                    <button
                        key={pNum}
                        onClick={() => onPageChange && onPageChange(pNum)}
                        className={`w-8 h-8 rounded font-bold flex items-center justify-center transition-colors cursor-pointer ${
                            pNum === page
                                ? "bg-blue-600 text-white shadow-xs"
                                : "hover:bg-gray-200 text-gray-700"
                        }`}
                    >
                        {pNum + 1}
                    </button>
                ))}

                <button
                    disabled={page >= totalPages - 1}
                    onClick={() => onPageChange && onPageChange(page + 1)}
                    className="px-3 py-1.5 text-gray-700 hover:text-black disabled:text-gray-300 disabled:cursor-not-allowed cursor-pointer"
                >
                    Next &gt;
                </button>
            </div>
        </div>
    );
}
import React from 'react';

export default function Button({ children, variant = 'primary', className = '', ...props }) {
    const baseStyle = 'px-3 py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-sm';
    const variants = {
        primary: 'bg-blue-600 hover:bg-blue-700 text-white',
        disabled: 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none',
        secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
    };

    return (
        <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
            {children}
        </button>
    );
}
import React from 'react';

export default function Badge({ children, variant = 'emerald' }) {
    const styles = {
        emerald: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        red: 'bg-red-100 text-red-600 border-red-200',
        blue: 'bg-blue-100 text-blue-700 border-blue-200',
    };

    return (
        <span className={`px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide rounded border ${styles[variant]}`}>
            {children}
        </span>
    );
}
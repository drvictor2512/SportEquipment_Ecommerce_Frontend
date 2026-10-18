import React from 'react';

export default function Checkbox({ label, count, defaultChecked, ...props }) {
    return (
        <label className="flex items-center justify-between cursor-pointer group text-xs py-0.5">
            <div className="flex items-center gap-2.5">
                <input
                    type="checkbox"
                    defaultChecked={defaultChecked}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    {...props}
                />
                <span className={`text-gray-700 group-hover:text-black ${defaultChecked ? 'font-semibold text-gray-900' : 'font-medium'}`}>
                    {label}
                </span>
            </div>
            {count && (
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${defaultChecked ? 'bg-blue-100 text-blue-700 font-bold' : 'bg-gray-100 text-gray-500'}`}>
                    {count}
                </span>
            )}
        </label>
    );
}
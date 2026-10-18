import React from 'react';

export default function Checkbox({ checked, onChange, label, className = '', id, ...props }) {
  const inputId = id || (label ? `cb-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);

  return (
    <label htmlFor={inputId} className={`inline-flex items-center gap-2 cursor-pointer select-none text-xs text-slate-700 ${className}`}>
      <input
        id={inputId}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer accent-blue-600"
        {...props}
      />
      {label && <span>{label}</span>}
    </label>
  );
}

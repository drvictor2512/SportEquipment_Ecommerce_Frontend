
import { useState } from 'react';

export default function DefaultUserAvatar({ name, src, size = 'md' }) {
    const [failedSrc, setFailedSrc] = useState(null);
    const getInitials = (fullName) => {
        if (!fullName?.trim()) return 'U';

        const words = fullName.trim().split(/\s+/);

        if (words.length === 1) {
            return words[0].charAt(0).toUpperCase();
        }

        return (
            words[0].charAt(0) +
            words[words.length - 1].charAt(0)
        ).toUpperCase();
    };

    const colors = [
        'bg-blue-600',
        'bg-purple-600',
        'bg-pink-600',
        'bg-emerald-600',
        'bg-orange-500',
        'bg-red-600',
        'bg-indigo-600',
        'bg-teal-600',
        'bg-cyan-600',
        'bg-rose-600'
    ];

    const getColor = (fullName) => {
        if (!fullName) return colors[0];

        const hash = [...fullName].reduce(
            (acc, char) => acc + char.charCodeAt(0),
            0
        );

        return colors[hash % colors.length];
    };

    const sizes = {
        sm: 'w-8 h-8 text-xs',
        md: 'w-10 h-10 text-sm',
        lg: 'w-16 h-16 text-xl',
        xl: 'w-24 h-24 text-3xl'
    };

    if (src && src !== failedSrc) {
        return <img src={src} alt={name ? `Ảnh đại diện của ${name}` : 'Ảnh đại diện'}
            className={`${sizes[size]} shrink-0 rounded-full object-cover`}
            onError={() => setFailedSrc(src)} />;
    }

    return (
        <div
            className={`${sizes[size]} ${getColor(name)}
            rounded-full text-white flex items-center
            justify-center font-semibold select-none`}
        >
            {getInitials(name)}
        </div>
    );
}

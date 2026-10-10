import React, { useState } from 'react';

const IMAGES = [
    {
        id: 'side',
        label: 'SIDE',
        url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000&auto=format&fit=crop&q=80',
        alt: 'Apex Nitro Carbon Side Profile',
    },
    {
        id: 'sole',
        label: 'SOLE PLATE',
        url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=1000&auto=format&fit=crop&q=80',
        alt: '3D Carbon Spoon Sole Plate',
    },
    {
        id: 'mesh',
        label: 'UPPER MESH',
        url: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=1000&auto=format&fit=crop&q=80',
        alt: 'Engineered Monomesh Upper',
    },
    {
        id: 'heel',
        label: 'HEEL LOCK',
        url: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=1000&auto=format&fit=crop&q=80',
        alt: 'Anatomical Heel Pod Lock',
    },
];

export default function ProductGallery({ product }) {
    const galleryImages = (product?.imageUrls && product.imageUrls.length > 0)
        ? product.imageUrls.map((url, i) => ({
            id: `img-${i}`,
            label: i === 0 ? 'MAIN' : `VIEW ${i + 1}`,
            url,
            alt: `${product.name || 'Product'} image ${i + 1}`,
        }))
        : IMAGES;

    const [selectedImage, setSelectedImage] = useState(galleryImages[0]);
    const [is360Active, setIs360Active] = useState(false);

    // Sync selectedImage if product changes
    React.useEffect(() => {
        if (galleryImages.length > 0) {
            setSelectedImage(galleryImages[0]);
        }
    }, [product]);

    const currentImg = selectedImage || galleryImages[0];

    return (
        <div className="space-y-6">
            {/* Main Image Stage */}
            <div className="relative aspect-[4/3] sm:aspect-[16/11] bg-gradient-to-b from-slate-100 via-slate-50 to-slate-100 rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm flex items-center justify-center group">
                <img
                    src={currentImg?.url}
                    alt={currentImg?.alt}
                    className="w-full h-full object-contain p-6 sm:p-10 transition-transform duration-500 group-hover:scale-105"
                />

                {/* Performance Pill Badge */}
                <div className="absolute top-4 left-4 bg-slate-900/90 text-white text-[11px] font-extrabold px-3 py-1.5 rounded-full flex items-center gap-2 shadow-md backdrop-blur-md tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    ENGINEERED FOR SUB-3H MARATHON
                </div>

                {/* 360 View Button */}
                <button
                    type="button"
                    onClick={() => setIs360Active(!is360Active)}
                    className="absolute bottom-4 right-4 bg-white/95 hover:bg-white text-slate-800 text-xs font-bold px-3.5 py-2 rounded-xl shadow-md border border-slate-200/80 flex items-center gap-1.5 backdrop-blur-sm transition-all hover:scale-105 active:scale-95"
                >
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>360° CARBON COMPOSITE</span>
                </button>
            </div>

            {/* Thumbnails Row */}
            <div className="grid grid-cols-4 gap-3 sm:gap-4">
                {galleryImages.map((img) => {
                    const isSelected = (currentImg?.id || currentImg?.url) === (img.id || img.url);
                    return (
                        <button
                            key={img.id || img.url}
                            type="button"
                            onClick={() => setSelectedImage(img)}
                            className={`relative aspect-square rounded-xl overflow-hidden border-2 bg-slate-100 transition-all ${
                                isSelected
                                    ? 'border-blue-600 shadow-md ring-2 ring-blue-500/20'
                                    : 'border-slate-200/90 hover:border-slate-400 opacity-80 hover:opacity-100'
                            }`}
                        >
                            <img
                                src={img.url}
                                alt={img.alt}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-slate-900/70 backdrop-blur-[2px] py-1 text-center">
                                <span className="text-[10px] font-black uppercase tracking-wider text-white">
                                    {img.label}
                                </span>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Technical Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm">
                <div className="space-y-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                        SHOE WEIGHT
                    </span>
                    <div className="text-xl font-black text-slate-900 tracking-tight">210g</div>
                    <div className="text-[11px] text-slate-500 font-medium">Men's US 9.0 sample</div>
                </div>

                <div className="space-y-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                        HEEL-TOE DROP
                    </span>
                    <div className="text-xl font-black text-slate-900 tracking-tight">8 mm</div>
                    <div className="text-[11px] text-slate-500 font-medium">39mm heel / 31mm forefoot</div>
                </div>

                <div className="space-y-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                        CUSHIONING
                    </span>
                    <div className="text-xl font-black text-emerald-600 tracking-tight">Max Nitro</div>
                    <div className="text-[11px] text-slate-500 font-medium">Supercritical PEBAX</div>
                </div>

                <div className="space-y-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                        TERRAIN
                    </span>
                    <div className="text-xl font-black text-slate-900 tracking-tight">Road Racing</div>
                    <div className="text-[11px] text-slate-500 font-medium">Track & Certified Road</div>
                </div>
            </div>
        </div>
    );
}

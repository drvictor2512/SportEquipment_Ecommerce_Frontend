import React, { useState } from 'react';
import { ShoppingBag, Heart } from 'lucide-react';

export default function ProductCard({ product }) {
  const [isLiked, setIsLiked] = useState(false);

  // Lấy ảnh đầu tiên từ mảng imageUrls theo đúng chuẩn API, có ảnh dự phòng nếu mảng rỗng
  const imageUrl = product.imageUrls && product.imageUrls.length > 0 
    ? product.imageUrls[0] 
    : 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80';

  // Định dạng giá tiền kiểu Việt Nam Đồng (VND) từ kiểu số (price)
  const formattedPrice = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(product.price || 0);

  return (
    <div className="group bg-white rounded-xl border border-slate-200/80 overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
      <div className="relative aspect-square bg-slate-100 overflow-hidden">
        <img 
          src={imageUrl} 
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Status BadgeS */}
        {product.status && (
          <span className="absolute top-2.5 left-2.5 bg-white/90 text-emerald-600 text-[10px] font-bold font-mono px-2.5 py-1 rounded-full shadow-sm backdrop-blur-sm flex items-center space-x-1.5 border border-emerald-100">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>{product.status}</span>
          </span>
        )}

        {/* Favorite Button */}
        <button 
          onClick={() => setIsLiked(!isLiked)}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-slate-600 hover:text-red-500 hover:bg-white transition-all shadow-sm"
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
        </button>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
        <div>
          <h4 className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-blue-600 transition-colors">
            {product.name}
          </h4>
          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
            {product.description}
          </p>

          <p>
                &nbsp;
          </p>
          
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          {/* Tồn kho (Unused) */}
          {/* <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${product.stockQuantity > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
            {product.stockQuantity > 0 ? `Kho: ${product.stockQuantity}` : 'Hết hàng'}
          </span> */}

          <p className="text-sm font-extrabold text-slate-900 mt-1.5">
            {formattedPrice}
          </p>

          <button className="bg-blue-500 hover:bg-slate-100 hover:text-slate-800 text-white text-xs font-semibold py-3 px-5 rounded-lg transition-all duration-200 flex items-center space-x-1">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Thêm</span>
          </button>
        </div>
      </div>
    </div>
  );
}
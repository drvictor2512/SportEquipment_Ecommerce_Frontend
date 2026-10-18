import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  ArrowRight,
  SlidersHorizontal,
  ChevronDown,
  ShieldCheck,
  Truck,
  RotateCcw,
  Loader2,
  AlertCircle
} from 'lucide-react';

import ProductCard from '../components/ProductCard'; // Điều chỉnh lại đường dẫn import cho phù hợp
import { getCategories } from '../api/categoryApi';
import { getProductsByCategory } from '../api/productApi';

export default function HomePage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [categoryProducts, setCategoryProducts] = useState({});
  const [activeCategory, setActiveCategory] = useState('All');

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Gọi API lấy danh mục và sản phẩm theo danh mục khi load trang
  useEffect(() => {
    const fetchHomeData = async () => {
      setIsLoading(true);
      setErrorMessage('');
      try {
        // 1. Lấy danh sách danh mục công khai từ /api/categories
        const catResponse = await getCategories();
        const catList = catResponse.data?.data || [];
        setCategories(catList);

        // 2. Lấy sản phẩm cho từng danh mục từ /api/products/category/{categoryId}
        const productsMap = {};
        for (const cat of catList) {
          try {
            const prodResponse = await getProductsByCategory(cat.id, { size: 8 });
            const prodData = prodResponse.data?.data;
            const prods = Array.isArray(prodData) ? prodData : (prodData?.content || []);

            // Cắt thêm .slice(0, 8) để đảm bảo tuyệt đối không quá 8 item
            productsMap[cat.id] = prods.slice(0, 8);
          } catch (err) {
            console.error(`Lỗi tải sản phẩm cho danh mục ID ${cat.id}:`, err);
            productsMap[cat.id] = [];
          }
        }
        setCategoryProducts(productsMap);

      } catch (error) {
        console.error('Lỗi khi tải dữ liệu trang chủ:', error);
        setErrorMessage('Không thể kết nối tới máy chủ.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-200 text-slate-800 font-sans">

      <main className="flex-1">

        {/* 1. Hero Showcase Section */}
        <section className="bg-slate-900 text-white py-12 lg:py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden border-b border-slate-800">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

            <div className="lg:col-span-7 space-y-5 z-10">
              <span className="inline-block text-xs font-mono font-bold tracking-widest text-blue-400 uppercase bg-blue-950/80 border border-blue-800/60 px-3 py-1 rounded-full">
                TRANG BỊ THỂ THAO THẾ HỆ MỚI
              </span>
              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                SẴN SÀNG CHO <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">
                  MỌI BỨT PHÁ.
                </span>
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm max-w-xl leading-relaxed font-light">
                Khám phá quần áo, giày và dụng cụ thể thao để tự tin tập luyện và chinh phục mục tiêu của bạn.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <button onClick={() => navigate('/catalog')} className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold py-3 px-6 rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center space-x-2">
                  <span>Khám phá sản phẩm</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button onClick={() => navigate('/catalog')} className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold py-3 px-6 rounded-xl border border-slate-700 transition-all">
                  Xem danh mục
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 relative z-10">
              <div className="bg-slate-800/90 rounded-2xl p-4 border border-slate-700/80 shadow-2xl relative overflow-hidden group">
                <img
                  src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80"
                  alt="Giày chạy bộ thể thao"
                  className="w-full h-64 object-cover rounded-xl group-hover:scale-105 transition-transform duration-500"
                />
                <div className="mt-3 flex items-center justify-between text-xs">
                  <div>
                    <h3 className="font-bold text-white">Apex Carbon Runner X1</h3>
                    <p className="text-slate-400 text-[11px]">Dành cho người yêu chạy bộ</p>
                  </div>
                  <span className="font-mono font-bold text-blue-400 text-sm">$229.00</span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* 2. Sticky Category Filter Bar động theo API */}
        <section className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between overflow-x-auto no-scrollbar">
            <div className="flex items-center space-x-2 sm:space-x-4 text-xs font-semibold whitespace-nowrap">
              <button
                onClick={() => setActiveCategory('All')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  activeCategory === 'All'
                    ? 'bg-blue-600 text-white font-bold shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Tất cả
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    activeCategory === cat.id
                      ? 'bg-blue-600 text-white font-bold shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="hidden md:flex items-center space-x-3 text-xs text-slate-500 font-mono pl-4 border-l border-slate-200">
              <button onClick={() => navigate('/catalog')} className="flex items-center space-x-1.5 hover:text-slate-800 bg-slate-100 px-3 py-1.5 rounded-lg">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Bộ lọc</span>
              </button>
              <button onClick={() => navigate('/catalog')} className="flex items-center space-x-1 hover:text-slate-800 bg-slate-100 px-3 py-1.5 rounded-lg">
                <span>Sắp xếp sản phẩm</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Trạng thái Loading hoặc Lỗi */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-24 text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-2" />
            <p className="text-sm">Đang tải danh mục và sản phẩm từ hệ thống...</p>
          </div>
        )}

        {errorMessage && !isLoading && (
          <div className="max-w-7xl mx-auto px-4 mt-8">
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-3 text-red-700 text-sm">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          </div>
        )}

        {/* 3. Main Products Grid Sections theo từng Danh mục động */}
        {!isLoading && !errorMessage && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">

            {categories
              .filter(cat => activeCategory === 'All' || activeCategory === cat.id)
              .map((cat, index) => {
                const products = categoryProducts[cat.id] || [];
                return (
                  <section key={cat.id} id={`category-${cat.id}`} className="space-y-6 bg-slate-50 p-8 rounded-lg">
                    <div className="flex items-end justify-between border-b border-slate-200 pb-3">
                      <div>
                        <span className="text-xs font-mono font-bold text-blue-600 uppercase">
                          DANH MỤC 0{index + 1}
                        </span>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight">{cat.name}</h2>
                        <p className="text-xs text-slate-500 mt-0.5">{cat.description}</p>
                      </div>
                      <span className="text-xs font-mono text-slate-400">{products.length} sản phẩm</span>
                    </div>

                    {products.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                        {products.map((product) => (
                          <ProductCard key={product.id || product._id} product={product} />
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic py-4">Chưa có sản phẩm nào trong danh mục này.</p>
                    )}

                    {/* Nút Xem thêm*/}
                    <div className="text-center pt-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/catalog?categoryId=${encodeURIComponent(cat.id)}`)}
                        className="inline-flex items-center gap-1.5 text-s font-bold bg-slate-800 text-white hover:bg-slate-300 hover:text-slate-700 px-6 py-3 transition-all rounded-lg"
                      >
                        <span>Xem thêm</span>
                        <span>&rarr;</span>
                      </button>
                    </div>
                  </section>
                );
              })}

          </div>
        )}

        {/* 4. Bottom Features Info Bar */}
        <section className="bg-white border-t border-slate-200 py-10 px-4 sm:px-6 lg:px-8 mt-16">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-start space-x-3">
              <Truck className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase">GIAO HÀNG NHANH</h4>
                <p className="text-[11px] text-slate-500 mt-1">Tiện lợi từ lúc lựa chọn đến khi nhận hàng.</p>
              </div>
            </div>

            <div className="p-5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-start space-x-3">
              <ShieldCheck className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase">AN TÂM MUA SẮM</h4>
                <p className="text-[11px] text-slate-500 mt-1">Xem thông tin sản phẩm trước khi lựa chọn.</p>
              </div>
            </div>

            <div className="p-5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-start space-x-3">
              <RotateCcw className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase">LỰA CHỌN PHÙ HỢP</h4>
                <p className="text-[11px] text-slate-500 mt-1">Khám phá sản phẩm theo nhu cầu tập luyện của bạn.</p>
              </div>
            </div>
          </div>
        </section>

      </main>

    </div>
  );
}

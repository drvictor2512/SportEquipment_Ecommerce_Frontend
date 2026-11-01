import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Plus, Minus, CheckCircle } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { addToCart } from '../../../api/cartApi';
import { addToGuestCart } from '../../../utils/guestCart';
import { apiError } from '../../../utils/apiError';
import '../../../components/Commerce.css';

export default function ProductInfo({ product, categoryLabel, reviewSummary, reviewLoading = false }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);
  if (!product) return <div className="commerce-card" role="status">Đang tải thông tin sản phẩm...</div>;
  const stock = Number(product.stockQuantity || 0);
  const unavailable = product.status !== 'ACTIVE' || stock <= 0 || !Number.isFinite(Number(product.price)) || Number(product.price) <= 0;
  const add = async (buyNow = false) => {
    if (unavailable || busy || loading) return;
    setBusy(true); setError(''); setAdded(false);
    try {
      if (user) await addToCart({ productId: String(product.id), quantity });
      else addToGuestCart(product, quantity);
      window.dispatchEvent(new Event('cart:changed'));
      setAdded(true);
      if (buyNow) navigate('/cart');
    } catch (error) { setError(apiError(error)); }
    finally { setBusy(false); }
  };
  return <div className="commerce-stack">
    <div><p className="commerce-eyebrow">{product.brand || 'APEXSPORT'}{categoryLabel && ` / ${categoryLabel}`}</p><h1 className="text-3xl sm:text-4xl font-extrabold leading-tight text-slate-900">{product.name}</h1></div>
    <a href="#reviews" className="text-base text-blue-700">{reviewLoading ? 'Đang tải đánh giá...' : reviewSummary?.averageRating == null ? 'Chưa có đánh giá' : `★ ${Number(reviewSummary.averageRating).toFixed(1)} / 5 · ${reviewSummary.reviewCount} đánh giá`}</a>
    <div className="commerce-card" style={{ background: '#eff6ff' }}><p className="text-3xl sm:text-4xl font-extrabold text-blue-700">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(product.price))}</p><p className="mt-3 text-base text-slate-600">{unavailable ? 'Sản phẩm hiện không thể đặt mua' : `Còn ${stock} sản phẩm`}</p></div>
    <p className="text-base leading-7 whitespace-pre-line text-slate-600">{product.description || 'Sản phẩm chưa có mô tả chi tiết.'}</p>
    {error && <p className="commerce-alert error" role="alert">{error}</p>}
    {added && <p className="commerce-alert success" role="status"><CheckCircle size={20} style={{ display: 'inline', marginRight: 6 }} />Đã thêm {quantity} sản phẩm vào giỏ. <Link to="/cart" className="font-bold underline">Xem giỏ hàng</Link></p>}
    <div><p className="font-semibold text-base">Số lượng</p><div className="commerce-quantity"><button type="button" disabled={busy || quantity <= 1} aria-label="Giảm số lượng" onClick={() => setQuantity(quantity - 1)}><Minus size={20} /></button><strong>{quantity}</strong><button type="button" disabled={busy || quantity >= Math.min(999, stock)} aria-label="Tăng số lượng" onClick={() => setQuantity(quantity + 1)}><Plus size={20} /></button></div></div>
    <button type="button" className="commerce-button primary" disabled={unavailable || busy || loading} onClick={() => add()}><ShoppingBag size={22} />{busy ? 'Đang thêm...' : unavailable ? 'Không thể đặt mua' : 'Thêm vào giỏ hàng'}</button>
    <button type="button" className="commerce-button" disabled={unavailable || busy || loading} onClick={() => add(true)}>Mua ngay</button>
    <p className="text-base text-slate-500">Kiểm tra giỏ và thông tin giao hàng trước khi chọn COD hoặc VNPay.</p>
  </div>;
}

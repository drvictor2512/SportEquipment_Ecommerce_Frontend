const CART_KEY = 'guest_cart';
export const GUEST_SYNC_KEY = 'guest_cart_sync_pending';
const emptyCart = () => ({ items: [], cartVersion: 0 });

export function getGuestCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(CART_KEY));
    if (!Array.isArray(stored?.items)) return emptyCart();
    return { ...stored, items: stored.items.filter(item => item && typeof item.productId === 'string'
      && Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 999) };
  } catch { return emptyCart(); }
}

function save(cart) {
  const next = { ...cart, cartVersion: (Number(cart.cartVersion) || 0) + 1 };
  localStorage.setItem(CART_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event('cart:changed'));
  return next;
}

function requireQuantity(quantity) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999)
    throw new Error('Số lượng phải là số nguyên từ 1 đến 999.');
}

export function addToGuestCart(product, quantity = 1) {
  requireQuantity(quantity);
  if (!product?.id || product.status !== 'ACTIVE' || !Number.isFinite(Number(product.price)) || Number(product.price) <= 0)
    throw new Error('Sản phẩm hiện không thể thêm vào giỏ.');
  const cart = getGuestCart();
  const productId = String(product.id);
  const index = cart.items.findIndex(item => item.productId === productId);
  const total = quantity + (index < 0 ? 0 : cart.items[index].quantity);
  requireQuantity(total);
  if (!Number.isSafeInteger(Number(product.stockQuantity)) || total > Number(product.stockQuantity)) throw new Error('Số lượng vượt quá tồn kho hiện tại.');
  if (index < 0 && cart.items.length >= 100) throw new Error('Giỏ hàng tối đa 100 sản phẩm khác nhau.');
  const item = { productId, quantity: total, productName: product.name, imageUrl: product.imageUrls?.[0] || '',
    unitPrice: Number(product.price), stockQuantity: Number(product.stockQuantity), availability: 'AVAILABLE' };
  if (index < 0) cart.items.push(item); else cart.items[index] = item;
  return save(cart);
}

export function updateGuestCartItem(productId, quantity) {
  requireQuantity(quantity);
  const cart = getGuestCart();
  const item = cart.items.find(item => item.productId === String(productId));
  if (!item) throw new Error('Sản phẩm không còn trong giỏ.');
  // Reductions/removals are allowed even when current stock is lower than the saved quantity.
  if (quantity > item.quantity && (item.availability !== 'AVAILABLE' || quantity > Number(item.stockQuantity)))
    throw new Error('Sản phẩm không đủ tồn kho để tăng số lượng.');
  return save({ ...cart, items: cart.items.map(entry => entry.productId === String(productId) ? { ...entry, quantity } : entry) });
}

export function removeGuestCartItem(productId) {
  if (getGuestSyncPending()?.productId === String(productId)) localStorage.removeItem(GUEST_SYNC_KEY);
  const cart = getGuestCart();
  return save({ ...cart, items: cart.items.filter(item => item.productId !== String(productId)) });
}

export function clearGuestCart() {
  localStorage.removeItem(CART_KEY);
  localStorage.removeItem(GUEST_SYNC_KEY);
  window.dispatchEvent(new Event('cart:changed'));
}

export function getGuestSyncPending() {
  try { return JSON.parse(localStorage.getItem(GUEST_SYNC_KEY)) || null; } catch { return null; }
}

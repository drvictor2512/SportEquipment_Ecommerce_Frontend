
const CART_KEY = 'guest_cart';

export function getGuestCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY));
    return cart && Array.isArray(cart.items)
      ? cart
      : { items: [], cartVersion: 0 };
  } catch {
    return { items: [], cartVersion: 0 };
  }
}

export function addToGuestCart(product, quantity = 1) {
  const cart = getGuestCart();
  const productId = String(product.id);

  const existing = cart.items.find(
    item => item.productId === productId
  );

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.items.push({
      productId,
      quantity,
      productName: product.name || product.title || 'Sản phẩm',
      imageUrl: product.imageUrls?.[0] || '',
      unitPrice: Number(product.price) || 0,
      stockQuantity: product.stockQuantity ?? 0,
      availability: product.status === 'INACTIVE' ||
        product.status === 'OUT_OF_STOCK'
        ? 'UNAVAILABLE'
        : 'AVAILABLE'
    });
  }

  cart.cartVersion = (cart.cartVersion || 0) + 1;
  localStorage.setItem(CART_KEY, JSON.stringify(cart));

  return cart;
}

export function updateGuestCartItem(productId, quantity) {
  const cart = getGuestCart();

  cart.items = cart.items.map(item =>
    item.productId === String(productId)
      ? { ...item, quantity }
      : item
  );

  cart.cartVersion = (cart.cartVersion || 0) + 1;
  localStorage.setItem(CART_KEY, JSON.stringify(cart));

  return cart;
}

export function removeGuestCartItem(productId) {
  const cart = getGuestCart();

  cart.items = cart.items.filter(
    item => item.productId !== String(productId)
  );

  cart.cartVersion = (cart.cartVersion || 0) + 1;
  localStorage.setItem(CART_KEY, JSON.stringify(cart));

  return cart;
}

export function clearGuestCart() {
  localStorage.removeItem(CART_KEY);
}

import { addToCart } from '../api/cartApi';
import { getGuestCart, getGuestSyncPending, removeGuestCartItem, GUEST_SYNC_KEY } from './guestCart';

let merging;
async function transfer(userId) {
  let remaining = 0;
  const pending = getGuestSyncPending();
  if (pending) return "Giỏ tạm có lần chuyển chưa xác định kết quả. Kiểm tra giỏ tài khoản rồi bỏ sản phẩm tương ứng khỏi giỏ tạm trước khi chuyển tiếp.";
  for (const item of getGuestCart().items) {
    // A timed-out POST may already have added this item. Never automatically add it again.
    localStorage.setItem(GUEST_SYNC_KEY, JSON.stringify({ userId, productId: item.productId, quantity: item.quantity }));
    try {
      await addToCart({ productId: item.productId, quantity: item.quantity });
      removeGuestCartItem(item.productId);
      localStorage.removeItem(GUEST_SYNC_KEY);
    } catch (error) {
      remaining++;
      const status = error.response?.status;
      if (!status || status >= 500) break;
      localStorage.removeItem(GUEST_SYNC_KEY);
      if (status === 401 || status === 403) break;
    }
  }
  const count = getGuestCart().items.length;
  return count || remaining
    ? 'Một số sản phẩm trong giỏ tạm chưa chuyển được. Mở giỏ hàng để kiểm tra; các sản phẩm đã chuyển thành công không bị cộng lại.' : '';
}

export function mergeGuestCart(userId) {
  if (merging) return merging;
  const work = () => transfer(userId);
  merging = (navigator.locks ? navigator.locks.request('apex-guest-cart-merge', work) : work())
    .finally(() => { merging = null; });
  return merging;
}

import { useEffect, useState } from 'react';
import { getCart } from '../api/cartApi';
import { getGuestCart } from '../utils/guestCart';

export default function useCartQuantity(userId, authLoading) {
  const owner = userId || 'guest';
  const [snapshot, setSnapshot] = useState(null);
  useEffect(() => {
    if (authLoading) return;
    let active = true, timer, request;
    const load = async () => {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      try {
        const cart = userId ? (await getCart({ signal: controller.signal })).data?.data : getGuestCart();
        if (!Array.isArray(cart?.items)) throw new Error('Invalid cart');
        const quantity = cart.items.reduce((sum, item) => sum + (Number.isInteger(item.quantity) && item.quantity > 0 ? item.quantity : 0), 0);
        if (active && !controller.signal.aborted) setSnapshot({ owner, quantity });
      } catch {
        if (active && !controller.signal.aborted) setSnapshot(null);
      }
    };
    const schedule = () => { clearTimeout(timer); request?.abort(); timer = setTimeout(load, 0); };
    const storageChanged = event => { if (event.key === 'guest_cart' || event.key === null) schedule(); };
    window.addEventListener('cart:changed', schedule);
    window.addEventListener('storage', storageChanged);
    window.addEventListener('focus', schedule);
    schedule();
    return () => {
      active = false; clearTimeout(timer); request?.abort();
      window.removeEventListener('cart:changed', schedule);
      window.removeEventListener('storage', storageChanged);
      window.removeEventListener('focus', schedule);
    };
  }, [userId, owner, authLoading]);
  return !authLoading && snapshot?.owner === owner ? snapshot.quantity : 0;
}

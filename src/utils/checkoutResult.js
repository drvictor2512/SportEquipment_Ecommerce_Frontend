// Only an order lookup returning 404 proves that the saved order is gone.
// A network/server error must preserve the snapshot for a later retry.
export async function refreshCheckoutResult(snapshot, loadOrder, loadPayment) {
  if (!snapshot?.order?.id) return null;
  let order;
  try {
    order = (await loadOrder(snapshot.order.id)).data?.data;
  } catch (error) {
    if (error.response?.status === 404) return null;
    throw error;
  }
  if (!order?.id) throw new Error('Không nhận được thông tin đơn hàng hợp lệ.');
  let payment = null;
  if (snapshot.payment?.id) {
    try {
      payment = (await loadPayment(snapshot.payment.id)).data?.data;
      if (!payment?.id) throw new Error('Không nhận được thông tin thanh toán hợp lệ.');
    } catch (error) {
      if (error.response?.status !== 404) throw error;
      // A missing payment does not mean the order has been deleted.
    }
  }
  return { order, payment };
}

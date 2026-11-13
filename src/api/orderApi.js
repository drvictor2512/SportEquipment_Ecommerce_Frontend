import apiClient from './apiClient';

export const getMyOrders = (params = {}, config = {}) => apiClient.get('/api/orders', { ...config, params });
export const getOrder = (id, config = {}) => apiClient.get(`/api/orders/${encodeURIComponent(id)}`, config);
export const getPayment = (id, config = {}) => apiClient.get(`/api/payments/${encodeURIComponent(id)}`, config);
export const cancelOrder = id => apiClient.post(`/api/orders/${encodeURIComponent(id)}/cancel`);
export const getAdminOrders = (params = {}, config = {}) => apiClient.get('/api/admin/orders', { ...config, params });
export const updateOrderStatus = (id, status) => apiClient.put(`/api/admin/orders/${encodeURIComponent(id)}/status`, { status });
export const checkout = async (method, body, key) => {
  const response = await apiClient.post(
  method === 'VNPAY' ? '/api/orders/checkout/vnpay' : '/api/orders/checkout', body,
  { headers: { 'Idempotency-Key': key } },
);
  window.dispatchEvent(new Event('cart:changed'));
  return response;
};

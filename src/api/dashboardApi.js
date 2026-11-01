import apiClient from './apiClient';

export const getAdminDashboard = (params, config = {}) => apiClient.get('/api/admin/dashboard', { ...config, params });

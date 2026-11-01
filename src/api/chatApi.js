import apiClient from './apiClient';

export const sendChatMessage = (body, config = {}) => apiClient.post('/api/chatbot/messages', body, { timeout: 90000, ...config });
export const getChatHistory = (params = {}, config = {}) => apiClient.get('/api/chatbot/history', { ...config, params });

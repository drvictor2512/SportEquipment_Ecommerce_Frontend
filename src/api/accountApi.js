import apiClient from './apiClient';

export const getMe = async () => {
  const response = await apiClient.get('/api/users/me');
  return response.data?.data || [];
};

export const updateProfile = (data) => {
    return apiClient.put('/api/users/profile', data);
};

export const updatePassword = (data) => {
  return apiClient.put(`/api/users/password`, data)
};
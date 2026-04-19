import api from './axiosConfig';

export const recordMovement = async (data) => {
  const response = await api.post('/inventory/movement', data);
  return response.data;
};

export const fetchRecentActivity = async () => {
  const response = await api.get('/inventory/recent-activity');
  return response.data;
};

export const fetchProductHistory = async (productId, params) => {
    const response = await api.get(`/inventory/product/${productId}/history`, { params });
    return response.data;
};

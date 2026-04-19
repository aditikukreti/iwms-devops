import api from './axiosConfig';

export const fetchWarehouses = async () => {
  const response = await api.get('/warehouses');
  return response.data;
};

export const createWarehouse = async (data) => {
  const response = await api.post('/warehouses', data);
  return response.data;
};

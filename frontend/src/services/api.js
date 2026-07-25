import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});


api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);


export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  listUsers: () => api.get('/users'),
  getUser: (id) => api.get(`/users/${id}`),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  deleteUser: (id) => api.delete(`/users/${id}`),
  changePassword: (id, data) => api.patch(`/users/${id}/password`, data),
};


export const productAPI = {
  list: (active = true) => api.get(`/products?active=${active}`),
  get: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  lowStock: () => api.get('/products/low-stock'),
};


export const serviceAPI = {
  list: (active = true) => api.get(`/services?active=${active}`),
  get: (id) => api.get(`/services/${id}`),
  create: (data) => api.post('/services', data),
  update: (id, data) => api.put(`/services/${id}`, data),
  delete: (id) => api.delete(`/services/${id}`),
};


export const saleAPI = {
  list: (params) => api.get('/sales', { params }),
  get: (id) => api.get(`/sales/${id}`),
  getBySaleId: (saleId) => api.get(`/sales/sale-id/${saleId}`),
  create: (data) => api.post('/sales', data),
  cancel: (id) => api.post(`/sales/${id}/cancel`),
  dashboard: () => api.get('/sales/dashboard'),
};


export const vehicleAPI = {
  list: (search) => api.get('/vehicles', { params: { search } }),
  get: (id) => api.get(`/vehicles/${id}`),
  create: (data) => api.post('/vehicles', data),
  update: (id, data) => api.put(`/vehicles/${id}`, data),
  delete: (id) => api.delete(`/vehicles/${id}`),
  getMovements: (id) => api.get(`/vehicles/${id}/movements`),
  addMovement: (id, data) => api.post(`/vehicles/${id}/movements`, data),
  getHistory: (id) => api.get(`/vehicles/${id}/history`),

  listServices: (id) => api.get(`/vehicles/${id}/services`),
  addService: (id, data) => api.post(`/vehicles/${id}/services`, data),
  updateService: (id, serviceId, data) => api.put(`/vehicles/${id}/services/${serviceId}`, data),
  deleteService: (id, serviceId) => api.delete(`/vehicles/${id}/services/${serviceId}`),
  finalizeServices: (id, data) => api.post(`/vehicles/${id}/finalize-services`, data),
};


export const settingsAPI = {
  getAll: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
};


export const reportAPI = {
  exportDB: () => api.get('/reports/export-db', { responseType: 'blob' }),
  exportJSON: () => api.get('/reports/export-json'),
};

export default api;
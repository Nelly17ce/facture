import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002';

const api = axios.create({
  baseURL: `${API_URL}/api`,
});

// Ajouter le token aux requêtes
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Service d'authentification
export const authService = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  getProfile: () => api.get('/auth/profile'),
};

// Service des clients
export const clientService = {
  getAll: () => api.get('/clients'),
  getById: (id) => api.get(`/clients/${id}`),
  create: (data) => api.post('/clients', data),
  update: (id, data) => api.put(`/clients/${id}`, data),
  delete: (id) => api.delete(`/clients/${id}`),
};

// Service des factures
export const invoiceService = {
  getAll: () => api.get('/invoices'),
  getById: (id) => api.get(`/invoices/${id}`),
  create: (data) => api.post('/invoices', data),
  update: (id, data) => api.put(`/invoices/${id}`, data),
  delete: (id) => api.delete(`/invoices/${id}`),
  updateStatus: (id, status) => api.patch(`/invoices/${id}/status`, { status }),
};

// Service des devis
export const quoteService = {
  getAll: () => api.get('/quotes'),
  getById: (id) => api.get(`/quotes/${id}`),
  create: (data) => api.post('/quotes', data),
  update: (id, data) => api.put(`/quotes/${id}`, data),
  delete: (id) => api.delete(`/quotes/${id}`),
  updateStatus: (id, status) => api.patch(`/quotes/${id}/status`, { status }),
};

// Service des proformas
export const proformaService = {
  getAll: () => api.get('/proformas'),
  getById: (id) => api.get(`/proformas/${id}`),
  create: (data) => api.post('/proformas', data),
  update: (id, data) => api.put(`/proformas/${id}`, data),
  delete: (id) => api.delete(`/proformas/${id}`),
  updateStatus: (id, status) => api.patch(`/proformas/${id}/status`, { status }),
};

// Service des bordereaux de livraison
export const deliveryNoteService = {
  getAll: () => api.get('/delivery-notes'),
  getById: (id) => api.get(`/delivery-notes/${id}`),
  create: (data) => api.post('/delivery-notes', data),
  update: (id, data) => api.put(`/delivery-notes/${id}`, data),
  delete: (id) => api.delete(`/delivery-notes/${id}`),
  updateStatus: (id, status) => api.patch(`/delivery-notes/${id}/status`, { status }),
};

export default api;

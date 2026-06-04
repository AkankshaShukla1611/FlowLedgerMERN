import apiClient from './axios';

export const api = {
  getHealth: () => apiClient.get('/health').then((res) => res.data),

  register: (payload) => apiClient.post('/auth/register', payload).then((res) => res.data),

  login: (payload) => apiClient.post('/auth/login', payload).then((res) => res.data),

  getMe: () => apiClient.get('/auth/me').then((res) => res.data),

  getCategories: () => apiClient.get('/transactions/categories').then((res) => res.data),

  getTransactions: (params = {}) =>
    apiClient.get('/transactions', { params }).then((res) => res.data),

  getRecentActivity: (params = {}) =>
    apiClient.get('/transactions/recent', { params }).then((res) => res.data),

  getSummary: (params = {}) =>
    apiClient.get('/transactions/summary', { params }).then((res) => res.data),

  getMonthlySummary: (params = {}) =>
    apiClient.get('/transactions/summary/monthly', { params }).then((res) => res.data),

  createTransaction: (payload) =>
    apiClient.post('/transactions', payload).then((res) => res.data),

  updateTransaction: (id, payload) =>
    apiClient.put(`/transactions/${id}`, payload).then((res) => res.data),

  deleteTransaction: (id) =>
    apiClient.delete(`/transactions/${id}`).then((res) => res.data),
};

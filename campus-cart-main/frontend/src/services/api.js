import axios from 'axios';

const configuredApiUrl = (import.meta.env.VITE_API_URL || '')
  .trim()
  .replace(/\/+$/, '');

if (!configuredApiUrl && import.meta.env.PROD) {
  console.warn(
    '[Campus Cart] VITE_API_URL is not set. Configure it in your Netlify environment variables.'
  );
}

export const API_BASE_URL =
  configuredApiUrl || (import.meta.env.DEV ? 'http://localhost:5000' : '');

export const TOKEN_STORAGE_KEY = 'campus_cart_token';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const healthService = {
  check: async () => {
    const response = await apiClient.get('/api/health');
    return response.data;
  },
};

export const authService = {
  login: (credentials) => apiClient.post('/api/auth/login', credentials),
  register: (payload) => apiClient.post('/api/auth/register', payload),
  getCurrentUser: () => apiClient.get('/api/auth/me'),
};

export const userService = {
  getProfile: (id) => apiClient.get(`/api/users/${id}`),
  updateMe: (payload) => apiClient.patch('/api/users/me', payload),
};

export const listingService = {
  getAll: (params) => apiClient.get('/api/listings', { params }),
  getById: (id) => apiClient.get(`/api/listings/${id}`),
  create: (payload) => apiClient.post('/api/listings', payload),
  update: (id, payload) => apiClient.patch(`/api/listings/${id}`, payload),
  remove: (id) => apiClient.delete(`/api/listings/${id}`),
  report: (id, payload) => apiClient.post(`/api/listings/${id}/report`, payload),
};

export const wishlistService = {
  getAll: () => apiClient.get('/api/wishlist'),
  add: (listingId) => apiClient.post(`/api/wishlist/${listingId}`),
  remove: (listingId) => apiClient.delete(`/api/wishlist/${listingId}`),
};

export const wantedService = {
  getAll: (params) => apiClient.get('/api/wanted', { params }),
  create: (payload) => apiClient.post('/api/wanted', payload),
  remove: (id) => apiClient.delete(`/api/wanted/${id}`),
};

export const messageService = {
  getConversations: () => apiClient.get('/api/messages/conversations'),
  createOrGetConversation: (payload) =>
    apiClient.post('/api/messages/conversations', payload),
  getMessages: (conversationId) =>
    apiClient.get(`/api/messages/${conversationId}`),
  sendMessage: (conversationId, text) =>
    apiClient.post(`/api/messages/${conversationId}`, { text }),
};

export const notificationService = {
  getAll: () => apiClient.get('/api/notifications'),
  markAsRead: (id) => apiClient.patch(`/api/notifications/${id}/read`),
  markAllAsRead: () => apiClient.patch('/api/notifications/read-all'),
};

export const exchangeService = {
  getMine: () => apiClient.get('/api/exchanges'),
  create: (payload) => apiClient.post('/api/exchanges', payload),
  updateStatus: (id, status) =>
    apiClient.patch(`/api/exchanges/${id}/status`, { status }),
};

export const adminService = {
  getOverview: () => apiClient.get('/api/admin/overview'),
  getReports: () => apiClient.get('/api/admin/reports'),
  resolveReport: (reportId, status) =>
    apiClient.patch(`/api/admin/reports/${reportId}`, { status }),
  getUsers: () => apiClient.get('/api/admin/users'),
  verifyUser: (userId, verified) =>
    apiClient.patch(`/api/admin/users/${userId}/verify`, { verified }),
  toggleSuspendUser: (userId) =>
    apiClient.patch(`/api/admin/users/${userId}/suspend`),
};

export default apiClient;

import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://uklkuliner11-production.up.railway.app';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
};

// ── Menus ─────────────────────────────────────────────────────────────────────
export const menusApi = {
  getAll: () => api.get('/menus'),
  getAllAdmin: () => api.get('/menus/admin/all'),
  getOne: (id: number) => api.get(`/menus/${id}`),
  create: (data: object) => api.post('/menus', data),
  update: (id: number, data: object) => api.put(`/menus/${id}`, data),
  remove: (id: number) => api.delete(`/menus/${id}`),
};

// ── Categories ────────────────────────────────────────────────────────────────
export const categoriesApi = {
  getAll: () => api.get('/categories'),
  getOne: (id: number) => api.get(`/categories/${id}`),
  create: (data: object) => api.post('/categories', data),
  update: (id: number, data: object) => api.put(`/categories/${id}`, data),
  remove: (id: number) => api.delete(`/categories/${id}`),
};

// ── Orders ────────────────────────────────────────────────────────────────────
export const ordersApi = {
  create: (data: object) => api.post('/orders', data),
  getAll: () => api.get('/orders'),
  getMyOrders: () => api.get('/orders/my-orders'),
  getOne: (id: number) => api.get(`/orders/${id}`),
  updateStatus: (id: number, status: string) =>
    api.patch(`/orders/${id}/status`, { status }),
};

// ── Payments ──────────────────────────────────────────────────────────────────
export const paymentsApi = {
  create: (orderId: number, method: string) =>
    api.post(`/payments/${orderId}`, { method }),
  getByOrder: (orderId: number) => api.get(`/payments/${orderId}`),
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const usersApi = {
  getProfile: () => api.get('/users/profile'),
  getAll: () => api.get('/users'),
};

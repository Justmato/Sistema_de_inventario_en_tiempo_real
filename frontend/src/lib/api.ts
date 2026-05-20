import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  },
);

export default api;

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  profile: () => api.get('/auth/profile'),
};

export const dashboardApi = {
  stats: () => api.get('/dashboard/stats'),
  chart: (days = 7) => api.get(`/dashboard/chart?days=${days}`),
  topProducts: () => api.get('/dashboard/top-products'),
  warehouses: () => api.get('/dashboard/warehouses'),
  recentMovements: () => api.get('/dashboard/recent-movements'),
};

export const productsApi = {
  list: (params?: Record<string, unknown>) => api.get('/products', { params }),
  get: (id: string) => api.get(`/products/${id}`),
  byBarcode: (code: string) => api.get(`/products/barcode/${code}`),
  categories: () => api.get('/products/categories'),
  create: (data: unknown) => api.post('/products', data),
  update: (id: string, data: unknown) => api.patch(`/products/${id}`, data),
};

export const warehousesApi = {
  list: () => api.get('/warehouses'),
  get: (id: string) => api.get(`/warehouses/${id}`),
  create: (data: unknown) => api.post('/warehouses', data),
};

export const movementsApi = {
  list: (params?: Record<string, unknown>) => api.get('/movements', { params }),
  create: (data: unknown) => api.post('/movements', data),
};

export const stockApi = {
  list: (params?: Record<string, unknown>) => api.get('/stock', { params }),
};

export const alertsApi = {
  list: () => api.get('/alerts'),
  count: () => api.get('/alerts/count'),
  markRead: (id: string) => api.patch(`/alerts/${id}/read`),
  dismiss: (id: string) => api.patch(`/alerts/${id}/dismiss`),
};

export const kardexApi = {
  byProduct: (productId: string, params?: Record<string, unknown>) =>
    api.get(`/kardex/product/${productId}`, { params }),
};

export const lotsApi = {
  list: (params?: Record<string, unknown>) => api.get('/lots', { params }),
  create: (data: unknown) => api.post('/lots', data),
};

export const usersApi = {
  list: () => api.get('/users'),
  create: (data: unknown) => api.post('/users', data),
  update: (id: string, data: unknown) => api.patch(`/users/${id}`, data),
};

export const auditApi = {
  list: (params?: Record<string, unknown>) => api.get('/audit', { params }),
};

export const exportUrl = {
  movementsExcel: (params?: Record<string, string>) => {
    const q = new URLSearchParams(params).toString();
    return `/api/export/movements/excel?${q}`;
  },
  movementsPdf: (params?: Record<string, string>) => {
    const q = new URLSearchParams(params).toString();
    return `/api/export/movements/pdf?${q}`;
  },
  kardexExcel: (productId: string, warehouseId?: string) => {
    const q = warehouseId ? `?warehouseId=${warehouseId}` : '';
    return `/api/export/kardex/${productId}/excel${q}`;
  },
};

import { del, get, patch, post } from './request';

// ===== Auth =====
export const apiAuth = {
  login: (username: string, password: string) =>
    post<{ token: string; user: any }>('/auth/admin/login', { username, password }),
  me: () => get<any>('/auth/me'),
};

// ===== Store =====
export const apiStore = {
  get: () => get<any>('/store'),
  update: (data: any) => patch<any>('/store', data),
};

// ===== Categories =====
export const apiCategories = {
  list: () => get<any[]>('/categories', { includeInactive: 'true' }),
  create: (data: any) => post<any>('/categories', data),
  update: (id: string, data: any) => patch<any>(`/categories/${id}`, data),
  remove: (id: string) => del<any>(`/categories/${id}`),
};

// ===== Products =====
export const apiProducts = {
  list: (params: any = {}) =>
    get<{ total: number; page: number; pageSize: number; items: any[] }>(
      '/products',
      { ...params, includeInactive: 'true' },
    ),
  get: (id: string) => get<any>(`/products/${id}`),
  create: (data: any) => post<any>('/products', data),
  update: (id: string, data: any) => patch<any>(`/products/${id}`, data),
  remove: (id: string) => del<any>(`/products/${id}`),
};

// ===== Orders =====
export const apiOrders = {
  list: (params: any = {}) =>
    get<{ total: number; items: any[] }>('/admin/orders', params),
  get: (id: string) => get<any>(`/admin/orders/${id}`),
  updateStatus: (id: string, status: string) =>
    patch<any>(`/admin/orders/${id}/status`, { status }),
  stats: (range: 'day' | 'week' | 'month') =>
    get<any>('/admin/orders/stats', { range }),
};

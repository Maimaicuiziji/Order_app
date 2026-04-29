import { request } from './request';

// ===== Auth =====
export const apiAuth = {
  login: (phone: string) =>
    request<{ token: string; user: any }>({
      url: '/auth/login',
      method: 'POST',
      data: { phone },
      skipAuth: true,
    }),
  me: () => request<any>({ url: '/auth/me' }),
};

// ===== Store =====
export const apiStore = {
  get: () => request<any>({ url: '/store', skipAuth: true }),
};

// ===== Categories =====
export const apiCategories = {
  list: () => request<any[]>({ url: '/categories', skipAuth: true }),
};

// ===== Products =====
export interface ListProductParams {
  categoryId?: string;
  keyword?: string;
  featured?: boolean;
  sort?: 'sales' | 'newest' | 'priceAsc' | 'priceDesc';
  page?: number;
  pageSize?: number;
}
export interface ProductListResp {
  total: number;
  page: number;
  pageSize: number;
  items: any[];
}
export const apiProducts = {
  list: (p: ListProductParams = {}) =>
    request<ProductListResp>({
      url: '/products',
      params: {
        categoryId: p.categoryId,
        keyword: p.keyword,
        featured: p.featured ? 'true' : undefined,
        sort: p.sort,
        page: p.page,
        pageSize: p.pageSize,
      },
      skipAuth: true,
    }),
  get: (id: string) =>
    request<any>({ url: `/products/${id}`, skipAuth: true }),
};

// ===== Orders =====
export interface CreateOrderInput {
  items: Array<{
    productId: string;
    quantity: number;
    spec?: Record<string, string[]>;
  }>;
  fulfillment: 'PICK_UP' | 'DELIVERY';
  remark?: string;
  address?: Record<string, unknown>;
}
export const apiOrders = {
  create: (data: CreateOrderInput) =>
    request<any>({ url: '/orders', method: 'POST', data }),
  list: (status?: string) =>
    request<{ total: number; items: any[] }>({
      url: '/orders',
      params: { status, pageSize: 50 },
    }),
  get: (id: string) => request<any>({ url: `/orders/${id}` }),
  pay: (id: string) =>
    request<any>({ url: `/orders/${id}/pay`, method: 'POST' }),
  cancel: (id: string) =>
    request<any>({ url: `/orders/${id}/cancel`, method: 'POST' }),
};

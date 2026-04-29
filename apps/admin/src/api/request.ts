import axios from 'axios';
import { message } from 'antd';
import type { ApiResponse } from '@order-app/shared';

const baseURL =
  (import.meta.env.VITE_API_BASE as string) || 'http://localhost:3000';

export const http = axios.create({ baseURL, timeout: 15000 });

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (res) => {
    const body = res.data as ApiResponse;
    if (body && typeof body === 'object' && 'code' in body) {
      if (body.code === 0) return { ...res, data: body.data };
      if (body.code === 401) {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        if (location.hash !== '#/login' && location.pathname !== '/login') {
          location.href = '/login';
        }
      }
      message.error(body.message || '请求失败');
      return Promise.reject(new Error(body.message || '请求失败'));
    }
    return res;
  },
  (err) => {
    message.error(err?.message || '网络异常');
    return Promise.reject(err);
  },
);

export async function get<T = any>(url: string, params?: any) {
  const r = await http.get<T>(url, { params });
  return r.data as T;
}
export async function post<T = any>(url: string, data?: any) {
  const r = await http.post<T>(url, data);
  return r.data as T;
}
export async function patch<T = any>(url: string, data?: any) {
  const r = await http.patch<T>(url, data);
  return r.data as T;
}
export async function del<T = any>(url: string) {
  const r = await http.delete<T>(url);
  return r.data as T;
}

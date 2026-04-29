import Taro from '@tarojs/taro';
import type { ApiResponse } from '@order-app/shared';

const API_BASE =
  (process.env.TARO_APP_API_BASE as string) || 'http://localhost:3000';

let tokenCache: string | null | undefined;

function getToken(): string | null {
  if (tokenCache !== undefined) return tokenCache ?? null;
  try {
    const v = Taro.getStorageSync('auth_token');
    tokenCache = v || null;
  } catch {
    tokenCache = null;
  }
  return tokenCache ?? null;
}

export function setToken(token: string | null) {
  tokenCache = token;
  if (token) Taro.setStorageSync('auth_token', token);
  else Taro.removeStorageSync('auth_token');
}

interface RequestOpts {
  url: string;
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  data?: Record<string, unknown> | unknown[];
  params?: Record<string, string | number | boolean | undefined>;
  silent?: boolean;       // 不弹错误 toast
  skipAuth?: boolean;     // 不带 token
}

function buildUrl(url: string, params?: RequestOpts['params']) {
  const full = url.startsWith('http') ? url : `${API_BASE}${url}`;
  if (!params) return full;
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');
  return qs ? `${full}?${qs}` : full;
}

export async function request<T = unknown>(opts: RequestOpts): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (!opts.skipAuth) {
    const t = getToken();
    if (t) headers.Authorization = `Bearer ${t}`;
  }
  try {
    const res = await Taro.request<ApiResponse<T>>({
      url: buildUrl(opts.url, opts.params),
      method: opts.method ?? 'GET',
      data: opts.data,
      header: headers,
    });
    const body = res.data;
    if (!body || typeof body !== 'object') {
      throw new Error('网络异常');
    }
    if (body.code === 0) return body.data as T;
    if (body.code === 401) {
      setToken(null);
      Taro.showToast({ title: body.message || '请重新登录', icon: 'none' });
      throw new Error(body.message);
    }
    if (!opts.silent) {
      Taro.showToast({ title: body.message || '请求失败', icon: 'none' });
    }
    throw new Error(body.message);
  } catch (err: any) {
    if (!opts.silent) {
      Taro.showToast({ title: err?.message || '网络异常', icon: 'none' });
    }
    throw err;
  }
}

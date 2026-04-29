import Taro from '@tarojs/taro';
import { create } from 'zustand';
import { apiAuth } from '@/services/api';
import { setToken } from '@/services/request';

interface AuthUser {
  id: string;
  phone?: string | null;
  nickname?: string | null;
  avatar?: string | null;
  role: string;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  hydrated: boolean;
  hydrate: () => void;
  login: (phone: string) => Promise<void>;
  logout: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  token: null,
  user: null,
  hydrated: false,

  hydrate: () => {
    try {
      const token = Taro.getStorageSync('auth_token') || null;
      const userStr = Taro.getStorageSync('auth_user');
      const user = userStr ? JSON.parse(userStr) : null;
      set({ token, user, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },

  login: async (phone: string) => {
    const { token, user } = await apiAuth.login(phone);
    setToken(token);
    Taro.setStorageSync('auth_user', JSON.stringify(user));
    set({ token, user });
  },

  logout: () => {
    setToken(null);
    Taro.removeStorageSync('auth_user');
    set({ token: null, user: null });
  },
}));

export function isLoggedIn() {
  return !!useAuth.getState().token;
}

/** 没登录则跳到登录页，return false 表示没继续操作 */
export function ensureLogin(): boolean {
  if (isLoggedIn()) return true;
  Taro.navigateTo({ url: '/pages/login/index' });
  return false;
}

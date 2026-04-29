import { create } from 'zustand';

interface AdminUser {
  id: string;
  username?: string | null;
  nickname?: string | null;
  role: string;
}

interface AuthState {
  token: string | null;
  user: AdminUser | null;
  setAuth: (token: string, user: AdminUser) => void;
  logout: () => void;
}

const initialToken = localStorage.getItem('admin_token');
const initialUser = (() => {
  const s = localStorage.getItem('admin_user');
  if (!s) return null;
  try { return JSON.parse(s); } catch { return null; }
})();

export const useAuth = create<AuthState>((set) => ({
  token: initialToken,
  user: initialUser,
  setAuth: (token, user) => {
    localStorage.setItem('admin_token', token);
    localStorage.setItem('admin_user', JSON.stringify(user));
    set({ token, user });
  },
  logout: () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    set({ token: null, user: null });
  },
}));

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import Cookies from 'js-cookie';

interface User {
  _id: string;
  fullName: string;
  email: string;
  role: string;
  permissions: string[];
  managedCategories: string[];
  avatar?: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      logout: () => {
        Cookies.remove('zenc_token');
        Cookies.remove('zenc_role');
        set({ token: null, user: null });
      },
      hasPermission: (permission: string) => {
        const { user } = get();
        if (!user || !user.permissions) return false;
        return user.permissions.includes(permission) || user.permissions.includes('ROLE_MANAGE'); // Admin overrides
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);

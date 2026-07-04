import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@roamwise/shared';

interface AuthState {
  user: Omit<User, 'aiMemory'> | null;
  accessToken: string | null;
  setAuth: (user: Omit<User, 'aiMemory'>, token: string) => void;
  setToken: (token: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      setAuth: (user, accessToken) => set({ user, accessToken }),
      setToken: (accessToken) => set({ accessToken }),
      clearAuth: () => set({ user: null, accessToken: null }),
    }),
    { name: 'roamwise-auth', partialize: (s) => ({ user: s.user, accessToken: s.accessToken }) }
  )
);

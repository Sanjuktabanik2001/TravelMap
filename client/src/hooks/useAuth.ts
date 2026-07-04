import { useAuthStore } from '../store/authStore.js';

export function useAuth() {
  const { user, accessToken, setAuth, clearAuth } = useAuthStore();
  return { user, accessToken, isAuthenticated: !!user && !!accessToken, setAuth, clearAuth };
}

// src/hooks/useAuth.ts
'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import api from '@/lib/axios';
import { useAuthStore } from '@/store/auth.store';
import { authService } from '@/services/auth.service';

export const useAuth = () => {
  const {
    user, accessToken, isInitialized,
    setAuth, setToken, clearAuth, setInitialized,
  } = useAuthStore();

  const router = useRouter();

  const initializeAuth = async () => {
    try {
      const { accessToken: newToken } = await authService.refresh();
      setToken(newToken);

      // Attach token before calling /users/me
      const { user } = await authService.getMe();
      setAuth(user, newToken);
    } catch {
      clearAuth();
    } finally {
      setInitialized();
    }
  };

  const login = async (email: string, password: string) => {
    const { user, accessToken } = await authService.login(email, password);
    setAuth(user, accessToken);
    toast.success(`Welcome back, ${user.name}!`);
    router.push('/dashboard');
  };

  const register = async (payload: {
    name: string; email: string; password: string; role: string;
  }) => {
    await authService.register(payload);
    toast.success('Account created! Please log in.');
    router.push('/login');
  };

  const logout = async () => {
    try { await authService.logout(); } catch { /* ignore */ }
    clearAuth();
    toast.info('Logged out successfully.');
    router.push('/login');
  };

  return {
    user,
    accessToken,
    isInitialized,
    isAuthenticated: !!user,
    initializeAuth,
    login,
    register,
    logout,
  };
};
// src/store/auth.store.ts
import { create } from 'zustand';
import { User } from '@/types';

interface AuthState {
  user:          User | null;
  accessToken:   string | null;
  isInitialized: boolean;

  setAuth:       (user: User, token: string) => void;
  setToken:      (token: string) => void;
  clearAuth:     () => void;
  setInitialized:() => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user:          null,
  accessToken:   null,
  isInitialized: false,

  setAuth: (user, accessToken) => set({ user, accessToken }),

  setToken: (accessToken) => set({ accessToken }),

  clearAuth: () => set({ user: null, accessToken: null }),

  setInitialized: () => set({ isInitialized: true }),
}));
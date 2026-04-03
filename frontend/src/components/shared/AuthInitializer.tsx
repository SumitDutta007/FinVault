// src/components/shared/AuthInitializer.tsx
'use client';

import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

export default function AuthInitializer() {
  const { initializeAuth, isInitialized } = useAuth();

  useEffect(() => {
    if (!isInitialized) initializeAuth();
  }, []);

  return null;
}
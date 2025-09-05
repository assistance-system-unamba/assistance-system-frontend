'use client';

import { useState } from 'react';
import { loginApi } from '../services/auth.api';
import { tokenStorage } from '../services/token.storage';
import type { LoginRequest } from '../types/auth.types';
import { useUser } from '@/shared/context/UserContext';
import { useRouter } from "next/navigation";

export function useLogin() {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { setUser } = useUser();
  const router = useRouter();

  const submit = async (credentials: LoginRequest) => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const { accessToken,user } = await loginApi(credentials);

      // Guardar solo el access token (memoria + cookie para middleware/SSR)
      tokenStorage.setAccessToken(accessToken);

      // Guardamos el usuario en el contexto global
      setUser(user);

      // Redirigir al dashboard
      router.push('/system/');

    } catch (error) {
      console.error('Login error:', error);
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Error al iniciar sesión. Verifica tus credenciales.'
      );
    } finally {
      setLoading(false);
    }
  };

  return { submit, loading, errorMsg, setErrorMsg };
}

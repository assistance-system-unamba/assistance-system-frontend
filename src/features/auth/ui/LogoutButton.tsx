'use client';

import { useRouter } from 'next/navigation';
import { logoutApi } from '@/features/auth/services/auth.api';
import { tokenStorage } from '@/features/auth/services/token.storage';
import { useState } from 'react';

export default function LogoutButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onLogout = async () => {
    setLoading(true);
    try {
      await logoutApi();               // backend: revoca refresh y limpia sus cookies
    } catch {
      // incluso si falla, limpiamos del lado cliente
    } finally {
      tokenStorage.removeAccessToken(); // <-- borra cookie access_token y memoria
      router.replace('/');              // vuelve al login
      setLoading(false);
    }
  };

  return (
    <button onClick={onLogout} disabled={loading}>
      {loading ? 'Saliendo...' : 'Cerrar sesión'}
    </button>
  );
}

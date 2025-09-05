import { NextResponse, NextRequest } from 'next/server';

export const config = {
  // protege todo /system/*
  matcher: ['/system/:path*'],
};

// Activa verificación contra el backend (más seguro, un poco más lento)
const STRICT_VERIFY = process.env.NEXT_PUBLIC_MW_STRICT === 'true';
// URL pública de tu API Nest (la misma que usas en el httpClient del frontend)
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://192.168.137.101:3000';

// RBAC opcional según prefijos de ruta (basado en Role: ADMIN=1, MANAGER=2, USER=3)
const routePermissions: Array<{ prefix: string; roles: number[] }> = [
  { prefix: '/system/usuarios', roles: [1, 2] }, // solo ADMIN/MANAGER
  // { prefix: '/system/reportes', roles: [1, 2, 3] },
];

// ---- helpers ----
function redirectToLogin(req: NextRequest) {
  const url = req.nextUrl.clone();
  url.pathname = '/';
  url.searchParams.set('redirect', req.nextUrl.pathname); // recuerda a dónde querías ir
  return NextResponse.redirect(url);
}

function base64UrlDecode(input: string): string {
  let str = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = str.length % 4;
  if (pad) str += '='.repeat(4 - pad);
  // atob está disponible en runtime web del middleware
  return atob(str);
}

function parseJwt(token: string): any | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = base64UrlDecode(parts[1]);
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

function clearAccessCookie(res: NextResponse) {
  // borra cookie legible del cliente (el refresh httpOnly lo maneja el backend)
  res.cookies.set('access_token', '', { path: '/', maxAge: 0, sameSite: 'lax' });
}

export async function middleware(req: NextRequest) {
  const accessToken = req.cookies.get('access_token')?.value;

  // 1) si no hay access token => al login
  if (!accessToken) {
    return redirectToLogin(req);
  }

  // 2) validar estructura y expiración local del JWT
  const payload = parseJwt(accessToken);
  if (!payload || (payload.exp && Date.now() / 1000 >= payload.exp)) {
    const res = redirectToLogin(req);
    clearAccessCookie(res);
    return res;
  }

  // 3) verificación estricta contra backend (opcional)
  if (STRICT_VERIFY) {
    try {
      const meRes = await fetch(`${API_BASE}/auth/me`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: 'no-store',
      });
      if (!meRes.ok) {
        const res = redirectToLogin(req);
        clearAccessCookie(res);
        return res;
      }
    } catch {
      const res = redirectToLogin(req);
      clearAccessCookie(res);
      return res;
    }
  }

  // 4) RBAC opcional por ruta (lee "role" del payload)
  const role = payload?.role as number | undefined;
  const path = req.nextUrl.pathname;
  const rule = routePermissions.find(r => path.startsWith(r.prefix));
  if (rule && (!role || !rule.roles.includes(role))) {
    // sin permiso: redirige al dashboard general
    const url = req.nextUrl.clone();
    url.pathname = '/system';
    return NextResponse.redirect(url);
  }

  // 5) permitir el paso
  return NextResponse.next();
}

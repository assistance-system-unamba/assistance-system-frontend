const ACCESS_COOKIE = 'access_token';

// memoria en runtime (más segura que solo cookie)
let memoryAccessToken: string | null = null;

function isBrowser() {
  return typeof window !== 'undefined';
}

function setCookie(name: string, value: string, maxAgeSeconds: number) {
  if (!isBrowser()) return;
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAgeSeconds}; Path=/; SameSite=Lax`;
}

function delCookie(name: string) {
  if (!isBrowser()) return;
  document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
}

function getCookie(name: string): string | null {
  if (!isBrowser()) return null;
  const m = document.cookie.split('; ').find(r => r.startsWith(name + '='));
  return m ? decodeURIComponent(m.split('=')[1]) : null;
}

function decodeJwt(token: string): { exp?: number } {
  try {
    const [, payload] = token.split('.');
    return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return {};
  }
}

export const tokenStorage = {
  setAccessToken(accessToken: string) {
    memoryAccessToken = accessToken;
    // calcular Max-Age a partir de exp si está
    const { exp } = decodeJwt(accessToken);
    let maxAge = 60 * 15; // 15 min por defecto
    if (exp) {
      const now = Math.floor(Date.now() / 1000);
      maxAge = Math.max(10, exp - now);
    }
    setCookie(ACCESS_COOKIE, accessToken, maxAge);
  },

  getAccessToken(): string | null {
    if (memoryAccessToken) return memoryAccessToken;
    const fromCookie = getCookie(ACCESS_COOKIE);
    if (fromCookie) memoryAccessToken = fromCookie;
    return memoryAccessToken;
  },

  removeAccessToken() {
    memoryAccessToken = null;
    delCookie(ACCESS_COOKIE);
  },
};

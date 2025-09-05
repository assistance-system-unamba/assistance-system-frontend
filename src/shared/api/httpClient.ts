// src/shared/api/httpClient.ts
import { API_CONFIG } from './env';
import { tokenStorage } from '@/features/auth/services/token.storage';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

interface RequestConfig {
  method: HttpMethod;
  headers?: Record<string, string>;
  body?: any;
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

const isBrowser = typeof window !== 'undefined';

function getCookie(name: string): string | null {
  if (!isBrowser) return null;
  const m = document.cookie.split('; ').find(r => r.startsWith(name + '='));
  return m ? decodeURIComponent(m.split('=')[1]) : null;
}

async function fetchWithRetry<T>(url: string, reqInit: RequestInit, attempt = 0): Promise<T> {
  const res = await fetch(url, reqInit);

  // 2xx
  if (res.ok) {
    const json = await res.json().catch(() => ({}));
    return json as T;
  }

  // 401 -> intentar refresh una sola vez
  if (res.status === 401 && attempt === 0) {
    try {
      // preparar llamada a /auth/refresh con CSRF
      const csrf = isBrowser ? (getCookie('csrf_token') || '') : '';
      const refreshRes = await fetch(`${API_CONFIG.baseURL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: csrf ? { 'x-csrf-token': csrf } : undefined,
      });

      if (refreshRes.ok) {
        const payload = (await refreshRes.json()) as ApiEnvelope<{ accessToken: string }>;
        const access = (payload as any).accessToken ?? payload?.data?.accessToken; 

        if (access) {
          tokenStorage.setAccessToken(access); // guarda en memoria + cookie para middleware
          // reintentar request original con nuevo Bearer
          const headers = new Headers(reqInit.headers);
          headers.set('Authorization', `Bearer ${access}`);
          return fetchWithRetry<T>(url, { ...reqInit, headers }, 1);
        }
      }
    } catch (e) {
      // sin refresh
    }
  }

  // manejar error
  let errMsg = `HTTP Error: ${res.status}`;

  try {
    const errJson = await res.json();
    errMsg = errJson?.message || errMsg;
  } catch {}
  
  // Si es 401 definitivo, limpiar tokens y mandar a login
  if (res.status === 401 && isBrowser) {
    tokenStorage.removeAccessToken();
    if (!url.endsWith('/auth/login')) {
      window.location.href = '/';
    }
  }
  throw new Error(errMsg);
}

class HttpClient {
  constructor(private baseURL: string) {}

  private async request<T>(endpoint: string, config: RequestConfig): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const access = tokenStorage.getAccessToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...config.headers,
    };

    // Adjunta Bearer si tenemos access token
    if (access) headers.Authorization = `Bearer ${access}`;

    // Adjunta CSRF si existe cookie (para endpoints que usen cookies en backend)
    const csrf = isBrowser ? getCookie('csrf_token') : null;
    if (csrf) headers['x-csrf-token'] = csrf;

    const reqInit: RequestInit = {
      method: config.method,
      headers,
      credentials: 'include',                 // <--- clave para cookies httpOnly
      body: config.body ? JSON.stringify(config.body) : undefined,
    };

    return fetchWithRetry<T>(url, reqInit);
  }

  get<T>(endpoint: string, headers?: Record<string, string>) {
    return this.request<T>(endpoint, { method: 'GET', headers });
  }

  post<T>(endpoint: string, body?: any, headers?: Record<string, string>) {
    return this.request<T>(endpoint, { method: 'POST', body, headers });
  }

  put<T>(endpoint: string, body?: any, headers?: Record<string, string>) {
    return this.request<T>(endpoint, { method: 'PUT', body, headers });
  }
  patch<T>(endpoint: string, body?: any, headers?: Record<string, string>) {
    return this.request<T>(endpoint, { method: 'PATCH', body, headers });
  }
  delete<T>(endpoint: string, headers?: Record<string, string>) {
    return this.request<T>(endpoint, { method: 'DELETE', headers });
  }
}

export const httpClient = new HttpClient(API_CONFIG.baseURL);

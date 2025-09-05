import { httpClient } from '@/shared/api/httpClient';
import type { LoginRequest, LoginResponse } from '../types/auth.types';

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function loginApi(payload: LoginRequest): Promise<LoginResponse> {
  // Envia credenciales; el servidor setea cookies (refresh_token + csrf_token)
  const res = await httpClient.post<ApiEnvelope<LoginResponse>>('/auth/login', {
    userName: payload.username,
    password: payload.password,
  });
  // httpClient retorna el envelope => devolvemos el .data
  return res.data;
}

export async function logoutApi(): Promise<void> {
  await httpClient.post<ApiEnvelope<{ __message: string }>>('/auth/logout');
}

export async function refreshApi(): Promise<{ accessToken: string }> {
  // Sin body; backend lee refresh cookie httpOnly y exige x-csrf-token
  const res = await httpClient.post<ApiEnvelope<{ accessToken: string }>>('/auth/refresh');
  return res.data;
}

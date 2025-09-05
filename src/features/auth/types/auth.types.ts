export interface LoginRequest {
  username: string;
  password: string;
}

export type AuthUser= {
  userId: number;
  userName: string;
  role: number;
  participantId: string;
}|null;

export interface LoginResponse {
  user: AuthUser;
  accessToken: string;
}

import { httpClient } from '@/shared/api/httpClient';
import { User, CreateUserDto, UpdateUserDto } from '../types/users.types';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const usersApi = {
  // Obtener todos los usuarios
  getUsers: async (): Promise<User[]> => {
    const response = await httpClient.get<ApiResponse<User[]>>('/users');
    return response.data;
  },

  // Obtener usuario por ID
  getUserById: async (id: string): Promise<User> => {
    const response = await httpClient.get<ApiResponse<User>>(`/users/${id}`);
    return response.data;
  },

  // Crear usuario
  createUser: async (user: CreateUserDto): Promise<User> => {
    const response = await httpClient.post<ApiResponse<User>>('/users', user);
    return response.data;
  },

  // Actualizar usuario
  updateUser: async (id: string, user: UpdateUserDto): Promise<User> => {
    const response = await httpClient.put<ApiResponse<User>>(`/users/${id}`, user);
    return response.data;
  },

  // Eliminar usuario
  deleteUser: async (id: string): Promise<void> => {
    await httpClient.delete<ApiResponse<null>>(`/users/${id}`);
  }
};
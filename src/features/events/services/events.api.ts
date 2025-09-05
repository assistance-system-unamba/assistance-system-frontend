import { httpClient } from '@/shared/api/httpClient';
import { Event, CreateEventDto, UpdateEventDto, Material } from '../types/events.types';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const eventsApi = {
  // Obtener todos los eventos
  getEvents: async (): Promise<Event[]> => {
    const response = await httpClient.get<ApiResponse<Event[]>>('/events');
    return response.data;
  },

  // Obtener evento por ID
  getEventById: async (id: string): Promise<Event> => {
    const response = await httpClient.get<ApiResponse<Event>>(`/events/${id}`);
    return response.data;
  },

  // Crear evento
  createEvent: async (event: CreateEventDto): Promise<Event> => {
    const response = await httpClient.post<ApiResponse<Event>>('/events', event);
    return response.data;
  },

  // Actualizar evento
  updateEvent: async (id: string, event: UpdateEventDto): Promise<Event> => {
    const response = await httpClient.put<ApiResponse<Event>>(`/events/${id}`, event);
    return response.data;
  },

  // Eliminar evento
  deleteEvent: async (id: string): Promise<void> => {
    await httpClient.delete<ApiResponse<null>>(`/events/${id}`);
  },

  // Obtener materiales de un evento
  getEventMaterials: async (eventId: string): Promise<Material[]> => {
    const response = await httpClient.get<ApiResponse<Material[]>>(`/events/${eventId}/materials`);
    return response.data;
  },

  // Agregar materiales a un evento
  addEventMaterials: async (eventId: string, materials: { materials: any[] }): Promise<Material[]> => {
    const response = await httpClient.post<ApiResponse<Material[]>>(`/events/${eventId}/materials`, materials);
    return response.data;
  }
};
import { httpClient } from '@/shared/api/httpClient';
import { AttendanceLog, CreateAttendanceLogDto, AttendanceStats, FingerprintReader } from '../types/attendance.types';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const attendanceApi = {
  // Obtener logs de asistencia de un lector específico
  getReaderAttendanceLogs: async (readerId: string): Promise<AttendanceLog[]> => {
    try {
      const response = await httpClient.get<ApiResponse<AttendanceLog[]>>(`/fingerprint-readers/${readerId}/attendance-logs`);
      return response.data;
    } catch (error) {
      console.warn('No se pudieron cargar logs del lector específico:', error);
      return [];
    }
  },

  // Obtener todos los lectores de huella
  getFingerprintReaders: async (): Promise<FingerprintReader[]> => {
    try {
      const response = await httpClient.get<ApiResponse<FingerprintReader[]>>('/fingerprint-readers');
      return response.data;
    } catch (error) {
      console.warn('No se pudieron cargar lectores de huella:', error);
      return [];
    }
  },

  // Obtener estadísticas simuladas basadas en datos disponibles
  getAttendanceStats: async (): Promise<AttendanceStats> => {
    try {
      // Intentar obtener eventos para contar total
      const eventsResponse = await httpClient.get<ApiResponse<any[]>>('/events');
      const events = eventsResponse.data || [];
      
      // Intentar obtener lectores para obtener logs
      const readersResponse = await httpClient.get<ApiResponse<FingerprintReader[]>>('/fingerprint-readers');
      const readers = readersResponse.data || [];
      
      // Contar logs de hoy desde todos los lectores
      const today = new Date().toISOString().split('T')[0];
      let presentToday = 0;
      let absentToday = 0;
      let lateToday = 0;
      
      for (const reader of readers) {
        if (reader.attendanceLogs) {
          const todayLogs = reader.attendanceLogs.filter(log => 
            log.timestamp.startsWith(today)
          );
          
          presentToday += todayLogs.filter(log => log.status === 'PRESENT').length;
          absentToday += todayLogs.filter(log => log.status === 'ABSENT').length;
          lateToday += todayLogs.filter(log => log.status === 'LATE').length;
        }
      }
      
      return {
        totalEvents: events.length,
        presentToday,
        absentToday,
        lateToday
      };
    } catch (error) {
      console.warn('Error obteniendo estadísticas, usando valores por defecto:', error);
      return {
        totalEvents: 0,
        presentToday: 0,
        absentToday: 0,
        lateToday: 0
      };
    }
  },

  // Obtener todos los logs de asistencia combinando todos los lectores
  getAttendanceLogs: async (): Promise<AttendanceLog[]> => {
    try {
      const readers = await attendanceApi.getFingerprintReaders();
      const allLogs: AttendanceLog[] = [];
      
      readers.forEach(reader => {
        if (reader.attendanceLogs && Array.isArray(reader.attendanceLogs)) {
          allLogs.push(...reader.attendanceLogs);
        }
      });
      
      // Ordenar por timestamp descendente (más recientes primero)
      return allLogs.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
    } catch (error) {
      console.warn('No se pudieron cargar logs de asistencia:', error);
      return [];
    }
  },

  // Crear log de asistencia
  createAttendanceLog: async (log: CreateAttendanceLogDto): Promise<AttendanceLog> => {
    const response = await httpClient.post<ApiResponse<AttendanceLog>>('/attendance-logs', log);
    return response.data;
  },

  // Crear múltiples logs para un lector
  createManyAttendanceLogs: async (readerId: string, logs: { logs: CreateAttendanceLogDto[] }): Promise<AttendanceLog[]> => {
    const response = await httpClient.post<ApiResponse<AttendanceLog[]>>(`/fingerprint-readers/${readerId}/attendance-logs`, logs);
    return response.data;
  },

  // Actualizar log de asistencia
  updateAttendanceLog: async (id: string, log: Partial<CreateAttendanceLogDto>): Promise<AttendanceLog> => {
    const response = await httpClient.put<ApiResponse<AttendanceLog>>(`/attendance-logs/${id}`, log);
    return response.data;
  },

  // Eliminar log de asistencia
  deleteAttendanceLog: async (id: string): Promise<void> => {
    await httpClient.delete<ApiResponse<null>>(`/attendance-logs/${id}`);
  },

  // Stream de datos en tiempo real (para usar en el futuro)
  getAttendanceStream: async (readerId: string, since: string, pollMs: string = '1000'): Promise<any> => {
    try {
      const response = await httpClient.get<any>(`/fingerprint-readers/${readerId}/stream?since=${since}&pollMs=${pollMs}`);
      return response;
    } catch (error) {
      console.warn('Stream no disponible:', error);
      return null;
    }
  }
};
'use client';

import { useState, useEffect } from 'react';
import { attendanceApi } from '../services/attendance.api';
import { AttendanceLog, CreateAttendanceLogDto, AttendanceStats } from '../types/attendance.types';

export const useAttendance = () => {
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceLog[]>([]);
  const [stats, setStats] = useState<AttendanceStats>({
    totalEvents: 0,
    presentToday: 0,
    absentToday: 0,
    lateToday: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAttendanceLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await attendanceApi.getAttendanceLogs();
      setAttendanceLogs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar logs de asistencia');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const statsData = await attendanceApi.getAttendanceStats();
      setStats(statsData);
    } catch (err) {
      console.error('Error loading attendance stats:', err);
    }
  };

  const createAttendanceLog = async (logData: CreateAttendanceLogDto) => {
    setLoading(true);
    setError(null);
    try {
      const newLog = await attendanceApi.createAttendanceLog(logData);
      setAttendanceLogs(prev => [newLog, ...prev]);
      // Actualizar estadísticas
      await fetchStats();
      return newLog;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear registro de asistencia');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteAttendanceLog = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await attendanceApi.deleteAttendanceLog(id);
      setAttendanceLogs(prev => prev.filter(log => log.attendanceLogId !== id));
      // Actualizar estadísticas
      await fetchStats();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar registro');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Cargar datos iniciales
  useEffect(() => {
    fetchAttendanceLogs();
    fetchStats();
  }, []);

  return {
    attendanceLogs,
    stats,
    loading,
    error,
    fetchAttendanceLogs,
    fetchStats,
    createAttendanceLog,
    deleteAttendanceLog,
  };
};
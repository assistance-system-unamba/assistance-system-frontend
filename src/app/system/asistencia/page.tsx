'use client';

import { useState, useEffect } from 'react';
import { Fingerprint, Search, Users, UserCheck } from 'lucide-react';
import { useRealTime } from '@/shared/hooks/useRealTime';
import { attendanceApi } from '@/features/attendance/services/attendance.api';
import { eventsApi } from '@/features/events/services/events.api';
import Input from '@/shared/ui/Input';
import AttendanceChart, { AttendancePoint } from '@/features/dasboard/ui/AttendaceChart';

export default function AsistenciaPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [attendanceData, setAttendanceData] = useState<AttendancePoint[]>([]);

  // === FIX: control de hora "solo cliente" ===
  const [lastUpdated, setLastUpdated] = useState<string>(''); // SSR renderiza vacío/— y el cliente lo llena

  // Cargar eventos para el selector (en tiempo real)
  const { data: events = [] } = useRealTime(() => eventsApi.getEvents(), { interval: 60000 });

  // Cargar logs de asistencia en tiempo real
  const { 
    data: attendanceLogs = [], 
    loading: logsLoading,
    error: logsError 
  } = useRealTime(() => attendanceApi.getAttendanceLogs(), { interval: 10000 }); // 10 segundos

  // Cargar estadísticas en tiempo real
  const { 
    data: stats = { totalEvents: 0, presentToday: 0, absentToday: 0, lateToday: 0 },
    loading: statsLoading 
  } = useRealTime(() => attendanceApi.getAttendanceStats(), { interval: 15000 }); // 15 segundos

  // Seleccionar el primer evento por defecto
  useEffect(() => {
    if (Array.isArray(events) && events.length > 0 && !selectedEventId) {
      setSelectedEventId(events[0].eventId);
    }
  }, [events, selectedEventId]);

  // Generar datos del gráfico basados en logs de asistencia
  useEffect(() => {
    if (Array.isArray(attendanceLogs) && attendanceLogs.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      const todayLogs = attendanceLogs.filter(log => 
        log.timestamp.startsWith(today) && 
        log.status === 'PRESENT'
      );
      
      // Agrupar por hora
      const hourlyData: Record<string, number> = {};
      
      todayLogs.forEach(log => {
        const hour = new Date(log.timestamp).getHours();
        const timeKey = `${hour.toString().padStart(2, '0')}:00`;
        hourlyData[timeKey] = (hourlyData[timeKey] || 0) + 1;
      });
      
      // Generar array para las últimas 12 horas
      const chartData: AttendancePoint[] = [];
      const currentHour = new Date().getHours();
      
      for (let i = Math.max(0, currentHour - 11); i <= currentHour; i++) {
        const timeKey = `${i.toString().padStart(2, '0')}:00`;
        chartData.push({
          time: timeKey,
          count: hourlyData[timeKey] || 0
        });
      }
      
      setAttendanceData(chartData);
    } else {
      setAttendanceData([]);
    }
  }, [attendanceLogs]);

  // === FIX: actualizar "Última actualización" sólo en cliente, cuando cambien datos ===
  useEffect(() => {
    const update = () => {
      setLastUpdated(
        new Date().toLocaleTimeString('es-PE', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }),
      );
    };
    update(); // al montar o cuando cambien dependencias
  }, [attendanceLogs, stats, events]);

  // Filtrar asistentes por evento seleccionado y búsqueda
  const filteredAttendees = Array.isArray(attendanceLogs) ? attendanceLogs.filter(log => {
    const matchesSearch =
      log.participant?.personalData?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.participant?.personalData?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.participant?.personalData?.dni?.includes(searchTerm);

    // Si hay un evento seleccionado, aquí podrías filtrar por eventId si tu API lo expone en cada log.
    // Por ahora, mostramos todos los logs que coincidan con la búsqueda.
    return matchesSearch;
  }) : [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PRESENT': return 'bg-green-100 text-green-800';
      case 'ABSENT': return 'bg-red-100 text-red-800';
      case 'LATE': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PRESENT': return 'Presente';
      case 'ABSENT': return 'Ausente';
      case 'LATE': return 'Tardío';
      default: return status;
    }
  };

  const formatTime = (timestamp: string) => {
    // Se ejecuta en cliente al tener datos; no genera mismatch
    return new Date(timestamp).toLocaleTimeString('es-PE', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  const safeStats = stats || { totalEvents: 0, presentToday: 0, absentToday: 0, lateToday: 0 };

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Gráfico de asistencia */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <AttendanceChart 
              data={attendanceData} 
              title="Asistencia en Tiempo Real"
            />
          </div>
          
          {/* Estadísticas */}
          <div className="space-y-4">
            <div className="bg-teal-600 text-white rounded-2xl p-6 text-center">
              <h3 className="text-sm font-bold mb-3">Total Eventos</h3>
              <div className="bg-white text-teal-600 rounded-xl py-4">
                <p className="text-4xl font-bold">{safeStats.totalEvents}</p>
              </div>
            </div>
            
            <div className="bg-green-600 text-white rounded-2xl p-6 text-center">
              <h3 className="text-sm font-bold mb-3">Presentes hoy</h3>
              <div className="bg-white text-green-600 rounded-xl py-4">
                <p className="text-4xl font-bold">{safeStats.presentToday}</p>
              </div>
            </div>
            
            <div className="bg-red-600 text-white rounded-2xl p-6 text-center">
              <h3 className="text-sm font-bold mb-3">Ausentes hoy</h3>
              <div className="bg-white text-red-600 rounded-xl py-4">
                <p className="text-4xl font-bold">{safeStats.absentToday}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de asistentes */}
        <div className="bg-white rounded-3xl p-8 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Fingerprint className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Asistentes</h2>
                <p className="text-sm text-gray-600 mt-1">
                  {filteredAttendees.length} registros de asistencia
                  {logsLoading && ' (actualizando...)'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <select 
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="bg-gray-800 text-white px-4 py-2 rounded-lg font-medium"
              >
                <option value="">Todos los eventos</option>
                {Array.isArray(events) && events.map(event => (
                  <option key={event.eventId} value={event.eventId}>
                    {event.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Barra de búsqueda */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Buscar por nombre, apellido o DNI"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12"
            />
          </div>

          {/* Indicador de actualización en tiempo real */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${logsLoading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></div>
              <span className="text-sm text-gray-600">
                {logsLoading ? 'Actualizando...' : 'Datos actualizados'}
              </span>
            </div>

            {/* === FIX aplicado: SSR imprime '—' y el cliente rellena tras mount === */}
            <span className="text-sm text-gray-500">
              Última actualización: {lastUpdated || '—'}
            </span>
          </div>

          {/* Error handling */}
          {logsError && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">Error al cargar datos: {logsError}</p>
            </div>
          )}

          {/* Lista de asistentes */}
          <div className="space-y-4">
            {filteredAttendees.map((log) => (
              <div
                key={`${log.attendanceLogId || log.participantId}-${log.timestamp}`}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-2xl hover:shadow-md transition-shadow"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-gray-600 to-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
                    <UserCheck className="w-6 h-6 text-white" />
                  </div>
                  
                  <div>
                    <h3 className="font-bold text-gray-800">
                      {log.participant?.personalData ? 
                        `${log.participant.personalData.name} ${log.participant.personalData.lastName}` :
                        `Participante ${log.participantId}`
                      }
                    </h3>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(log.status)}`}>
                        {getStatusLabel(log.status)}
                      </span>
                      {log.participant?.personalData?.dni && (
                        <span className="text-sm text-gray-600">
                          DNI: {log.participant.personalData.dni}
                        </span>
                      )}
                      <div className="flex items-center space-x-3 text-sm text-gray-600">
                        <span>Registro: {formatTime(log.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm text-gray-500">Estado</div>
                  <div className="flex items-center mt-1">
                    <div
                      className={`w-2 h-2 rounded-full mr-2 ${
                        log.status === 'PRESENT'
                          ? 'bg-green-500'
                          : log.status === 'ABSENT'
                          ? 'bg-red-500'
                          : 'bg-yellow-500'
                      }`}
                    />
                    <span
                      className={`text-sm font-semibold ${
                        log.status === 'PRESENT'
                          ? 'text-green-600'
                          : log.status === 'ABSENT'
                          ? 'text-red-600'
                          : 'text-yellow-600'
                      }`}
                    >
                      {getStatusLabel(log.status)}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {filteredAttendees.length === 0 && !logsLoading && (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">
                  {searchTerm ? 'No se encontraron registros con ese criterio' : 'No hay registros de asistencia'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

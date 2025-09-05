'use client';

import { useState, useMemo } from 'react';
import { FileText, Download, Search, Calendar, Clock, MapPin } from 'lucide-react';
import { useRealTime } from '@/shared/hooks/useRealTime';
import { eventsApi } from '@/features/events/services/events.api';
import { attendanceApi } from '@/features/attendance/services/attendance.api';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';

interface EventReport {
  event: any;
  attendanceLogs: any[];
  stats: {
    totalParticipants: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    attendanceRate: number;
  };
}

export default function ReportesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);

  // Cargar eventos y logs de asistencia en tiempo real
  const { data: events } = useRealTime(() => eventsApi.getEvents(), { interval: 60000 });
  const { data: attendanceLogs } = useRealTime(() => attendanceApi.getAttendanceLogs(), { interval: 30000 });

  // Generar reportes combinando eventos con logs de asistencia
  const reports: EventReport[] = useMemo(() => {
    if (!events || !attendanceLogs) return [];
    
    return events.map(event => {
      // Filtrar logs por fecha del evento (simplificado)
      const eventDate = new Date(event.startTime).toISOString().split('T')[0];
      const eventLogs = attendanceLogs.filter(log => 
        log.timestamp.startsWith(eventDate)
      );

      const presentLogs = eventLogs.filter(log => log.status === 'PRESENT');
      const absentLogs = eventLogs.filter(log => log.status === 'ABSENT');
      const lateLogs = eventLogs.filter(log => log.status === 'LATE');
      
      const totalParticipants = eventLogs.length;
      const presentCount = presentLogs.length;
      const absentCount = absentLogs.length;
      const lateCount = lateLogs.length;
      const attendanceRate = totalParticipants > 0 ? (presentCount / totalParticipants) * 100 : 0;

      return {
        event,
        attendanceLogs: eventLogs,
        stats: {
          totalParticipants,
          presentCount,
          absentCount,
          lateCount,
          attendanceRate
        }
      };
    });
  }, [events, attendanceLogs]);

  const filteredReports = reports.filter(report =>
    report.event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.event.place.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('es-ES'),
      time: date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    };
  };

  const handleDownloadAll = async () => {
    setLoading(true);
    try {
      // Generar CSV con todos los reportes
      const csvContent = generateCSVContent(filteredReports);
      downloadCSV(csvContent, 'reportes-asistencia-todos.csv');
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Error al generar el reporte');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSingle = (report: EventReport) => {
    try {
      const csvContent = generateCSVContent([report]);
      const eventTitle = report.event.title.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
      downloadCSV(csvContent, `reporte-${eventTitle}.csv`);
    } catch (error) {
      console.error('Error generating single report:', error);
      alert('Error al generar el reporte');
    }
  };

  const generateCSVContent = (reportsData: EventReport[]) => {
    const headers = [
      'Evento',
      'Fecha',
      'Hora Inicio',
      'Hora Fin',
      'Lugar',
      'Total Participantes',
      'Presentes',
      'Ausentes',
      'Tardíos',
      'Tasa de Asistencia (%)'
    ];

    const rows = reportsData.map(report => {
      const startDateTime = formatDateTime(report.event.startTime);
      const endDateTime = formatDateTime(report.event.endTime);
      
      return [
        report.event.title,
        startDateTime.date,
        startDateTime.time,
        endDateTime.time,
        report.event.place,
        report.stats.totalParticipants,
        report.stats.presentCount,
        report.stats.absentCount,
        report.stats.lateCount,
        Math.round(report.stats.attendanceRate)
      ];
    });

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    return csvContent;
  };

  const downloadCSV = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  // Calcular estadísticas generales
  const generalStats = useMemo(() => {
    const totalEvents = filteredReports.length;
    const totalAttendees = filteredReports.reduce((sum, report) => sum + report.stats.presentCount, 0);
    const totalAbsent = filteredReports.reduce((sum, report) => sum + report.stats.absentCount, 0);
    const totalParticipants = filteredReports.reduce((sum, report) => sum + report.stats.totalParticipants, 0);
    const averageAttendance = totalParticipants > 0 ? Math.round((totalAttendees / totalParticipants) * 100) : 0;

    return {
      totalEvents,
      totalAttendees,
      totalAbsent,
      averageAttendance
    };
  }, [filteredReports]);

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-3xl p-8 mb-8 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">REPORTES</h1>
                <p className="text-sm text-gray-600 mt-1">
                  {filteredReports.length} reportes disponibles
                </p>
              </div>
            </div>
            
            <Button 
              onClick={handleDownloadAll} 
              isLoading={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              <Download className="w-5 h-5 mr-2" />
              Descargar todo el reporte
            </Button>
          </div>

          {/* Barra de búsqueda */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Buscar evento por nombre o lugar"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12"
            />
          </div>
        </div>

        {/* Lista de reportes */}
        <div className="bg-white rounded-3xl p-8 shadow-xl mb-8">
          <div className="space-y-4">
            {filteredReports.map((report) => {
              const startDateTime = formatDateTime(report.event.startTime);
              const endDateTime = formatDateTime(report.event.endTime);
              
              return (
                <div key={report.event.eventId} className="border border-gray-200 rounded-2xl p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                        <FileText className="w-6 h-6 text-white" />
                      </div>
                      
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-800 text-lg mb-2">{report.event.title}</h3>
                        
                        <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-2 text-blue-500" />
                            <span>{startDateTime.date}</span>
                          </div>
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-2 text-green-500" />
                            <span>{startDateTime.time} - {endDateTime.time}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="w-4 h-4 mr-2 text-red-500" />
                          <span>{report.event.place}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-6">
                      {/* Estadísticas del reporte */}
                      <div className="text-right">
                        <div className="text-sm text-gray-500">Participantes</div>
                        <div className="font-bold text-gray-800">{report.stats.totalParticipants}</div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-sm text-gray-500">Presentes</div>
                        <div className="font-bold text-green-600">{report.stats.presentCount}</div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-sm text-gray-500">Ausentes</div>
                        <div className="font-bold text-red-600">{report.stats.absentCount}</div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm text-gray-500">Tardíos</div>
                        <div className="font-bold text-yellow-600">{report.stats.lateCount}</div>
                      </div>

                      <button 
                        onClick={() => handleDownloadSingle(report)}
                        className="p-3 text-green-600 hover:bg-green-50 rounded-xl transition-colors border border-green-200"
                      >
                        <Download className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Barra de progreso de asistencia */}
                  <div className="mt-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>Tasa de asistencia</span>
                      <span>{Math.round(report.stats.attendanceRate)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${report.stats.attendanceRate}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredReports.length === 0 && (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">
                  {searchTerm ? 'No se encontraron reportes con ese criterio' : 'No hay reportes disponibles'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Resumen estadístico */}
        <div className="bg-white rounded-3xl p-8 shadow-xl">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Resumen General</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-blue-50 rounded-2xl p-6 text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {generalStats.totalEvents}
              </div>
              <div className="text-sm font-semibold text-blue-800">
                Total Eventos
              </div>
            </div>
            
            <div className="bg-green-50 rounded-2xl p-6 text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {generalStats.totalAttendees}
              </div>
              <div className="text-sm font-semibold text-green-800">
                Total Asistentes
              </div>
            </div>
            
            <div className="bg-red-50 rounded-2xl p-6 text-center">
              <div className="text-3xl font-bold text-red-600 mb-2">
                {generalStats.totalAbsent}
              </div>
              <div className="text-sm font-semibold text-red-800">
                Total Ausentes
              </div>
            </div>
            
            <div className="bg-purple-50 rounded-2xl p-6 text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {generalStats.averageAttendance}%
              </div>
              <div className="text-sm font-semibold text-purple-800">
                Promedio Asistencia
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
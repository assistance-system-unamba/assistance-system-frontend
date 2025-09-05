'use client';

import {useMemo } from 'react';
//import EventCarousel from '../../events/ui/EventCarousel';
import StatCard from './StatCard';
import { useRealTime } from '@/shared/hooks/useRealTime';
//import { eventsApi } from '@/features/events/services/events.api';
import { attendanceApi } from '@/features/attendance/services/attendance.api';
import AttendanceChart, { AttendancePoint } from './AttendaceChart';
import EventCarousel from '@/features/events/ui/EventCarousel';

export default function Dashboard() {
  // Cargar datos con intervalos más largos para evitar sobrecarga
  
  const { data: stats } = useRealTime(() => attendanceApi.getAttendanceStats(), { interval: 60000 }); // 1 minuto
  const { data: attendanceLogs = [] } = useRealTime(() => attendanceApi.getAttendanceLogs(), { interval: 45000 }); // 45 segundos

  const safeStats = stats || { totalEvents: 0, presentToday: 0, absentToday: 0, lateToday: 0 };
  
  const safeLogs = Array.isArray(attendanceLogs) ? attendanceLogs : [];

  // Generar datos del gráfico usando useMemo para optimizar
  const chartData: AttendancePoint[] = useMemo(() => {
    if (safeLogs.length === 0) {
      // Datos de fallback si no hay logs
      return [
        { time: '08:00', count: 5 }, { time: '09:00', count: 12 },
        { time: '10:00', count: 8 }, { time: '11:00', count: 15 },
        { time: '12:00', count: 10 }, { time: '13:00', count: 7 },
        { time: '14:00', count: 13 }, { time: '15:00', count: 9 },
        { time: '16:00', count: 6 }, { time: '17:00', count: 4 }
      ];
    }

    const today = new Date().toISOString().split('T')[0];
    const todayLogs = safeLogs.filter(log => 
      log.timestamp.startsWith(today) && log.status === 'PRESENT'
    );
    
    // Agrupar por hora
    const hourlyData: Record<string, number> = {};
    todayLogs.forEach(log => {
      const hour = new Date(log.timestamp).getHours();
      const timeKey = `${hour.toString().padStart(2, '0')}:00`;
      hourlyData[timeKey] = (hourlyData[timeKey] || 0) + 1;
    });
    
    // Generar array para las últimas 10 horas
    const result: AttendancePoint[] = [];
    const currentHour = new Date().getHours();
    const startHour = Math.max(8, currentHour - 9); // Empezar desde las 8 AM o 10 horas atrás
    
    for (let i = startHour; i <= currentHour; i++) {
      const timeKey = `${i.toString().padStart(2, '0')}:00`;
      result.push({
        time: timeKey,
        count: hourlyData[timeKey] || 0
      });
    }
    
    return result.length > 0 ? result : [{ time: `${currentHour}:00`, count: 0 }];
  }, [safeLogs]);

  

  return (
    <div className='flex flex-col container h-full bg-white'>
      {/* <EventCarousel/> */}
      <EventCarousel/>
      <div className="grid grid-cols-9 grid-rows-3 gap-2.5 content-start pt-2">
        <div className="col-span-7 row-span-3">
          <AttendanceChart data={chartData} title="Asistencia Hoy" />
        </div>
        <div className="col-span-2 row-span-3 flex flex-col items-center gap-6 justify-baseline pt-2">
          <StatCard title="Total Eventos" value={safeStats.totalEvents} color="teal" />
          <StatCard title="Asistentes hoy" value={safeStats.presentToday} color="green" />
          <StatCard title="Ausentes hoy" value={safeStats.absentToday} color="green" />
        </div>
      </div>
    </div>    
  );
}
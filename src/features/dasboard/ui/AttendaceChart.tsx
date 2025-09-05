'use client';

import { useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Tipo correcto para los datos del gráfico
type AttendancePoint = { 
  time: string; 
  count: number; 
};

interface AttendanceChartProps {
  data: AttendancePoint[];
  title?: string;
}

export default function AttendanceChart({ data, title = "Asistencia en tiempo real" }: AttendanceChartProps) {
  const chartRef = useRef<ChartJS<"line">>(null);

  const chartData = {
    labels: data.map(d => d.time),
    datasets: [
      {
        label: 'Asistentes',
        data: data.map(d => d.count),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Promedio',
        data: data.map(d => d.count - 2),
        borderColor: '#94a3b8',
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderDash: [5, 5],
        fill: false,
        tension: 0.4,
        pointRadius: 0,
      }
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#374151',
        bodyColor: '#6b7280',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
      },
    },
    scales: {
      x: {
        grid: {
          display: true,
          color: '#f3f4f6',
          drawTicks: false,
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 11,
          },
          maxRotation: 45,
        },
        border: {
          display: false,
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          display: true,
          color: '#f3f4f6',
          drawTicks: false,
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 11,
          },
          stepSize: 5,
        },
        border: {
          display: false,
        },
      },
    },
    interaction: {
      intersect: false,
      mode: 'index' as const,
    },
    elements: {
      point: {
        hoverBackgroundColor: '#3b82f6',
      },
    },
  };

  // Actualización en tiempo real cada 30 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      if (chartRef.current) {
        chartRef.current.update('none');
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white rounded-3xl p-8 shadow-xl">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-2">{title}</h3>
        <p className="text-sm text-gray-600">Cantidad de asistentes por hora</p>
      </div>

      <div className="relative h-80">
        <Line ref={chartRef} data={chartData} options={options} />
      </div>

      {/* Leyenda personalizada */}
      <div className="flex items-center justify-center mt-4 space-x-6">
        <div className="flex items-center">
          <div className="w-4 h-4 bg-blue-500 rounded-full mr-2"></div>
          <span className="text-sm text-gray-600">Asistentes</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-1 bg-gray-400 mr-2" style={{ borderStyle: 'dashed' }}></div>
          <span className="text-sm text-gray-600">Promedio</span>
        </div>
      </div>
    </div>
  );
}

// También exportar el tipo para uso en otros componentes
export type { AttendancePoint };
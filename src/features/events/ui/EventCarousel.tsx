'use client'
import { useRealTime } from '@/shared/hooks/useRealTime';
import clsx from 'clsx';
import { Calendar, Clock, Download, MapPin, Users, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import { eventsApi } from '../services/events.api';

type EventItem = {
  id: string; 
  title: string; 
  description: string;
  date: string; 
  time: string; 
  location: string; 
  material: string;
  materialUrl?: string;
  image: string; 
  category: string;
};

export default function EventCarousel() {
  const { data: events = [] } = useRealTime(() => eventsApi.getEvents(), { interval: 120000 }); // 2 minutos

  const safeEvents = Array.isArray(events) ? events : [];
  
  // Formatear eventos para el carousel - Solo primeros 10
  const carouselEvents = useMemo(() => {
    return safeEvents.slice(0, 10).map((event, index) => ({
      id: event.eventId,
      title: event.title,
      description: event.description,
      date: new Date(event.startTime).toLocaleDateString('es-ES'),
      time: `${new Date(event.startTime).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} - ${new Date(event.endTime).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`,
      location: event.place,
      material: event.materials?.length ? `${event.materials.length} materiales` : 'Sin material',
      materialUrl: event.materials?.[0]?.materialUrl,
      image: index % 2 === 0 ? '/imagenLogin.png' : '/Evento2.png', // Imágenes alternativas ya que no viene imageUrl del API
      category: 'evento'
    }));
  }, [safeEvents]);

  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 3;
  const totalPages = Math.ceil(carouselEvents.length / itemsPerPage);

  // Obtener eventos de la página actual
  const currentEvents = carouselEvents.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  const next = () => {
    setCurrentPage((prev) => (prev + 1) % totalPages);
  };

  const prev = () => {
    setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const handleMaterialClick = (materialUrl?: string, eventTitle?: string) => {
    if (materialUrl) {
      window.open(materialUrl, '_blank');
    }
  };

  if (carouselEvents.length === 0) {
    return (
      <div className="bg-white/50 pb-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center text-gray-500">
            <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No hay eventos disponibles</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/50 pb-2">
      <div className="flex items-center justify-between gap-4">
        
        {/* Botón anterior */}
        <button 
          onClick={prev} 
          className={clsx(
            "p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer",
            currentPage === 0 && "opacity-50 cursor-not-allowed"
          )} 
          disabled={currentPage === 0}
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>

        {/* Contenedor de eventos */}
        <div className="flex-1 overflow-hidden">
          <div className="flex flex-row gap-x-4 items-start justify-center">
            {currentEvents.map((event) => (
              <div 
                key={event.id} 
                className={clsx(
                  "bg-white max-w-[400px] min-w-[350px] max-h-[170px] rounded-2xl border border-gray-200 overflow-hidden",
                  "transform transition hover:scale-102 duration-200 hover:shadow-lg cursor-pointer"
                )}
              >
                <div className="flex flex-row items-center h-full">

                  {/* Imagen */}
                  <div className="relative w-32 h-[170px] flex-shrink-0 overflow-hidden">
                    <Image 
                      alt={event.title} 
                      src={event.image} 
                      fill 
                      className="object-cover"
                      onError={(e) => {
                        e.currentTarget.src = '/Evento2.png';
                      }}
                    />
                    {/* Overlay con categoría */}
                    <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                      Evento
                    </div>
                  </div>

                  {/* Contenido */}
                  <div className="flex flex-col justify-between h-full px-4 py-3 flex-1">
                    {/* Título y descripción */}
                    <div className="mb-3">
                      <h3 className="font-bold text-gray-800 text-sm mb-1 line-clamp-2 leading-tight">
                        {event.title}
                      </h3>
                      <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                        {event.description}
                      </p>
                    </div>

                    {/* Información del evento */}
                    <div className="space-y-1.5 text-xs text-gray-600">
                      {/* Fecha y hora */}
                      <div className="flex items-center">
                        <Calendar className="w-3 h-3 mr-2 text-blue-500 flex-shrink-0" />
                        <span className="truncate">{event.date}</span>
                      </div>
                      
                      <div className="flex items-center">
                        <Clock className="w-3 h-3 mr-2 text-blue-500 flex-shrink-0" />
                        <span className="truncate">{event.time}</span>
                      </div>

                      {/* Ubicación */}
                      <div className="flex items-center">
                        <MapPin className="w-3 h-3 mr-2 text-red-500 flex-shrink-0" />
                        <span className="truncate">{event.location}</span>
                      </div>

                      {/* Material */}
                      <div className="flex items-center">
                        <FileText className="w-3 h-3 mr-2 text-green-500 flex-shrink-0" />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMaterialClick(event.materialUrl, event.title);
                          }}
                          className={clsx(
                            "text-left truncate",
                            event.materialUrl 
                              ? "text-green-600 hover:text-green-700 hover:underline cursor-pointer" 
                              : "text-gray-500"
                          )}
                          disabled={!event.materialUrl}
                        >
                          {event.material}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Botón siguiente */}
        <button 
          onClick={next} 
          className={clsx(
            "p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer",
            currentPage === totalPages - 1 && "opacity-50 cursor-not-allowed"
          )}
          disabled={currentPage === totalPages - 1}
        >
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Indicadores de página */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-4 gap-2">
          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index}
              onClick={() => setCurrentPage(index)}
              className={clsx(
                "w-2 h-2 rounded-full transition-colors",
                index === currentPage ? "bg-sky-600" : "bg-gray-300 hover:bg-gray-400"
              )}
              aria-label={`Ir a página ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Información de navegación */}
      {/* <div className="text-center text-xs text-gray-500 mt-2">
        Mostrando {currentEvents.length} de {carouselEvents.length} eventos
        {totalPages > 1 && ` • Página ${currentPage + 1} de ${totalPages}`}
      </div> */}
    </div>
  );
}
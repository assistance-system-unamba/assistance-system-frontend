'use client'

import clsx from "clsx";
import EventCarousel from "@/features/events/ui/EventCarousel";
import { Calendar, CirclePlus, Clock, Edit, FileText, MapPin, Plus, Search, Trash2, AlertCircle, CheckCircle, X } from "lucide-react";
import Input from "@/shared/ui/Input";
import Image from "next/image";
import AgregarEvento from "./components/agregarEvento";
import { useState, useEffect } from "react";

// Interfaces para tipado
interface Material {
  materialId: string;
  materialUrl: string;
  title: string;
  description: string;
  type: string;
  createAt: string;
  eventId: string;
}

interface Event {
  eventId: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  place: string;
  createAt: string;
  imageUrl?: string;
  materials: Material[];
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: Event[];
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

// Componente de notificación
const NotificationComponent = ({ notification, onClose }: { 
  notification: Notification; 
  onClose: (id: string) => void;
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(notification.id);
    }, 5000);

    return () => clearTimeout(timer);
  }, [notification.id, onClose]);

  const getNotificationStyles = () => {
    switch (notification.type) {
      case 'success':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          icon: <CheckCircle className="w-5 h-5 text-green-600" />,
          titleColor: 'text-green-800',
          messageColor: 'text-green-700'
        };
      case 'error':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          icon: <AlertCircle className="w-5 h-5 text-red-600" />,
          titleColor: 'text-red-800',
          messageColor: 'text-red-700'
        };
      default:
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          icon: <AlertCircle className="w-5 h-5 text-blue-600" />,
          titleColor: 'text-blue-800',
          messageColor: 'text-blue-700'
        };
    }
  };

  const styles = getNotificationStyles();

  return (
    <div className={clsx(
      "fixed top-4 right-4 z-50 max-w-md w-full transform transition-all duration-300 ease-in-out",
      "translate-x-0 opacity-100",
      styles.bg,
      styles.border,
      "border rounded-lg shadow-lg p-4"
    )}>
      <div className="flex items-start">
        <div className="flex-shrink-0">
          {styles.icon}
        </div>
        <div className="ml-3 w-0 flex-1">
          <p className={clsx("text-sm font-medium", styles.titleColor)}>
            {notification.title}
          </p>
          <p className={clsx("mt-1 text-sm", styles.messageColor)}>
            {notification.message}
          </p>
        </div>
        <div className="ml-4 flex-shrink-0 flex">
          <button
            className={clsx(
              "inline-flex text-gray-400 hover:text-gray-600 focus:outline-none transition-colors",
              notification.type === 'success' ? 'hover:text-green-600' : '',
              notification.type === 'error' ? 'hover:text-red-600' : ''
            )}
            onClick={() => onClose(notification.id)}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default function EventosPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  // Función para agregar notificaciones
  const addNotification = (type: 'success' | 'error' | 'info', title: string, message: string) => {
    const notification: Notification = {
      id: Date.now().toString(),
      type,
      title,
      message
    };
    setNotifications(prev => [...prev, notification]);
  };

  // Función para remover notificaciones
  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Función para obtener eventos del API
  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3000/events');

      if (response.ok) {
        const data: ApiResponse = await response.json();
        setEvents(data.data || []);
      } else {
        addNotification('error', 'Error al cargar eventos', 'No se pudieron obtener los eventos del servidor');
      }
    } catch (error) {
      console.error('Error fetching events:', error);
      addNotification('error', 'Error de conexión', 'No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  // Función para eliminar evento
  const handleDeleteEvent = async (eventId: string, eventTitle: string) => {
    if (!confirm(`¿Estás seguro de que deseas eliminar el evento "${eventTitle}"?`)) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:3000/events/${eventId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        // Actualizar la lista de eventos eliminando el evento borrado
        setEvents(prev => prev.filter(event => event.eventId !== eventId));
        addNotification('success', 'Evento eliminado', `El evento "${eventTitle}" ha sido eliminado exitosamente`);
      } else {
        addNotification('error', 'Error al eliminar', 'No se pudo eliminar el evento');
      }
    } catch (error) {
      console.error('Error deleting event:', error);
      addNotification('error', 'Error de conexión', 'No se pudo conectar con el servidor');
    }
  };

  // Función para manejar la edición de evento
  const handleEditEvent = (event: Event) => {
    setEditingEvent(event);
  };

  // Función para cerrar el modal de edición
  const handleCloseEdit = () => {
    setEditingEvent(null);
  };

  // Función que se ejecuta cuando se crea/edita un evento exitosamente
  const handleEventSaved = () => {
    fetchEvents(); // Recargar la lista
    setEditingEvent(null); // Cerrar modal de edición si estaba abierto
  };

  // Función para formatear fecha
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES');
  };

  // Función para formatear hora
  const formatTime = (startTime: string, endTime: string) => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    return `${start.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} - ${end.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
  };

  // Filtrar eventos según el término de búsqueda
  const filteredEvents = events.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.place.toLowerCase().includes(searchTerm.toLowerCase()) ||
    formatDate(event.startTime).includes(searchTerm)
  );

  // Cargar eventos al montar el componente
  useEffect(() => {
    fetchEvents();
  }, []);

  return (
    <div className="w-full grid grid-cols-1 grid-rows-13 h-[700px]">
      {/* Renderizar notificaciones */}
      {notifications.map((notification) => (
        <NotificationComponent
          key={notification.id}
          notification={notification}
          onClose={removeNotification}
        />
      ))}

      <div className="col-span-1 row-span-4 pt-4 px-2">
        <EventCarousel/>
      </div>
      
      <div className={clsx("col-span-1 row-span-9", "flex flex-col justify-start h-full")}>
        <div className="flex flex-row justify-between mx-4 border-b-1 border-sky-950 py-2 ">

          {/* agregar mas eventos */}
          <AgregarEvento 
            onEventSaved={handleEventSaved}
            editingEvent={editingEvent}
            onCloseEdit={handleCloseEdit}
          />

          {/* Barra de búsqueda */}
          <div className="relative max-w-md w-full">
            <input
              type="text"
              placeholder="Buscar eventos por nombre o fecha"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-1 focus:ring-sky-900 focus:border-transparent"
            />
            <Search className="absolute right-2 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
        </div>

        <div className="flex flex-col overflow-y-auto h-[410px]">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-sky-950 border-t-transparent mx-auto mb-4"></div>
              <p className="text-gray-500">Cargando eventos...</p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              {searchTerm ? 'No se encontraron eventos' : 'No hay eventos disponibles'}
            </div>
          ) : (
            filteredEvents.map((event) => (
              <EventCard
                key={event.eventId}
                event={event}
                onDelete={handleDeleteEvent}
                onEdit={handleEditEvent}
                formatDate={formatDate}
                formatTime={formatTime}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface EventCardProps {
  event: Event;
  onDelete: (eventId: string, eventTitle: string) => void;
  onEdit: (event: Event) => void;
  formatDate: (dateString: string) => string;
  formatTime: (startTime: string, endTime: string) => string;
}

const EventCard: React.FC<EventCardProps> = ({ event, onDelete, onEdit, formatDate, formatTime }) => {
  const handleEdit = () => {
    onEdit(event);
  };

  return (
    <div className="rounded-lg mx-4 px-6 py-4 flex items-center gap-4 hover:bg-gray-100 cursor-pointer transform transition hover:scale-101 duration-150">
      {/* Imagen del evento */}
      <div className="flex-shrink-0">
        <Image
          width={60}
          height={60}
          src={event.imageUrl || '/Evento2.png'}
          alt={event.title}
          className="rounded-full overflow-hidden"
          onError={(e) => {
            // Fallback a imagen por defecto si la imagen del evento falla
            e.currentTarget.src = '/Evento2.png';
          }}
        />
      </div>

      {/* Contenido principal */}
      <div className="flex-1">
        <h3 className="text-lg font-bold text-gray-900 mb-3">
          {event.title}
        </h3>
        
        <div className="flex items-center gap-6 text-sm text-gray-600">
          {/* Fecha */}
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span>{formatDate(event.startTime)}</span>
          </div>

          {/* Hora */}
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            <span>{formatTime(event.startTime, event.endTime)}</span>
          </div>

          {/* Ubicación */}
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-red-600" />
            <span>{event.place}</span>
          </div>

          {/* Material del evento */}
          {event.materials && event.materials.length > 0 && (
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-green-600" />
              <a 
                href={event.materials[0].materialUrl}
                className="text-green-600 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
                title={event.materials[0].description}
              >
                {event.materials[0].title}
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Botones de acción */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleEdit}
          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
          title="Editar evento"
        >
          <Edit className="w-5 h-5" />
        </button>
        <button
          onClick={() => onDelete(event.eventId, event.title)}
          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
          title="Eliminar evento"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
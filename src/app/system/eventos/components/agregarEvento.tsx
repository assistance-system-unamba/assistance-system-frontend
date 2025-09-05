'use client'

import clsx from "clsx";
import { AlignLeft, Check, Clock, FileText, ImageIcon, MapPin, Plus, Send, Upload, X, AlertCircle, CheckCircle } from "lucide-react";
import { ChangeEvent, useRef, useState, useEffect } from "react";

// Interfaces para tipado
interface UploadResponse {
  imageUrl?: string;
  materialUrl?: string;
}

interface EventData {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  place: string;
  imageUrl?: string;
  materials?: Array<{
    materialUrl: string;
    title: string;
    description: string;
    type: string;
  }>;
}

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

interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

interface AgregarEventoProps {
  onEventSaved?: () => void;
  editingEvent?: Event | null;
  onCloseEdit?: () => void;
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

export default function AgregarEvento({ onEventSaved, editingEvent, onCloseEdit }: AgregarEventoProps) {
    const [open, setOpen] = useState(false);
    const modalRef = useRef<HTMLDivElement>(null);
    const [loading, setLoading] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);

    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    
    // Estados para los campos del formulario
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        startEvent: '',
        endEvent: '',
        place: '',
        descriptionFile: ''
    });

    const isEditMode = !!editingEvent;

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

    // Función para convertir fecha ISO a formato datetime-local
    const formatDateForInput = (isoString: string): string => {
        const date = new Date(isoString);
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    // Efecto para abrir el modal y prellenar datos cuando se está editando
    useEffect(() => {
        if (editingEvent) {
            setOpen(true);
            setFormData({
                title: editingEvent.title,
                description: editingEvent.description,
                startEvent: formatDateForInput(editingEvent.startTime),
                endEvent: formatDateForInput(editingEvent.endTime),
                place: editingEvent.place,
                descriptionFile: editingEvent.materials[0]?.description || ''
            });
        }
    }, [editingEvent]);

    // Función para limpiar el formulario
    const clearForm = () => {
        setFormData({
            title: '',
            description: '',
            startEvent: '',
            endEvent: '',
            place: '',
            descriptionFile: ''
        });
        setSelectedImage(null);
        setSelectedFile(null);
    };

    const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if(modalRef.current && !modalRef.current.contains(e.target as Node)){
            handleCloseModal();
        }
    }

    const handleCloseModal = () => {
        setOpen(false);
        clearForm();
        if (isEditMode && onCloseEdit) {
            onCloseEdit();
        }
    };

    // Función para subir archivos (simulada por ahora)
    const uploadFiles = async (imageFile?: File, materialFile?: File): Promise<UploadResponse> => {
        // Simular delay de upload
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // URLs estáticas de ejemplo - aquí iría tu API real
        const response: UploadResponse = {};
        
        if (imageFile) {
            response.imageUrl = `https://example.com/uploads/images/${imageFile.name}`;
        }
        
        if (materialFile) {
            response.materialUrl = `https://example.com/uploads/materials/${materialFile.name}`;
        }
        
        return response;
    };

    // Función para obtener el tipo de archivo
    const getFileType = (fileName: string): string => {
        const extension = fileName.split('.').pop()?.toLowerCase();
        switch (extension) {
            case 'pdf': return 'PDF';
            case 'doc':
            case 'docx': return 'DOC';
            case 'xls':
            case 'xlsx': return 'XLS';
            case 'ppt':
            case 'pptx': return 'PPT';
            case 'txt': return 'TXT';
            default: return 'FILE';
        }
    };

    // Función para convertir fecha a formato ISO
    const formatDateToISO = (dateString: string): string => {
        if (!dateString) return '';
        return new Date(dateString).toISOString();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Validaciones básicas
            if (!formData.title || !formData.description || !formData.startEvent || !formData.endEvent || !formData.place) {
                addNotification('error', 'Campos incompletos', 'Por favor completa todos los campos obligatorios');
                return;
            }

            // Paso 1: Subir archivos si existen (solo en modo creación)
            let uploadResponse: UploadResponse = {};
            
            if (!isEditMode && (selectedImage || selectedFile)) {
                console.log('Subiendo archivos...');
                uploadResponse = await uploadFiles(
                    selectedImage || undefined, 
                    selectedFile || undefined
                );
                console.log('Archivos subidos:', uploadResponse);
            }

            // Paso 2: Preparar datos según el modo
            let eventData: any;

            if (isEditMode) {
                // Para EDITAR: Solo los campos permitidos por PUT
                eventData = {
                    title: formData.title,
                    description: formData.description,
                    startTime: formatDateToISO(formData.startEvent),
                    endTime: formatDateToISO(formData.endEvent),
                    place: formData.place
                };

                // Solo agregar imageUrl si hay una nueva imagen o conservar la actual
                if (selectedImage && uploadResponse.imageUrl) {
                    eventData.imageUrl = uploadResponse.imageUrl;
                } else if (editingEvent?.imageUrl) {
                    eventData.imageUrl = editingEvent.imageUrl;
                }
            } else {
                // Para CREAR: Todos los campos incluidos materials
                eventData = {
                    title: formData.title,
                    description: formData.description,
                    startTime: formatDateToISO(formData.startEvent),
                    endTime: formatDateToISO(formData.endEvent),
                    place: formData.place
                };

                // Agregar imagen si existe
                if (uploadResponse.imageUrl) {
                    eventData.imageUrl = uploadResponse.imageUrl;
                }

                // Agregar material si existe
                if (uploadResponse.materialUrl && selectedFile) {
                    eventData.materials = [{
                        materialUrl: uploadResponse.materialUrl,
                        title: selectedFile.name,
                        description: formData.descriptionFile || 'Material del evento',
                        type: getFileType(selectedFile.name)
                    }];
                }
            }

            console.log('Datos del evento a enviar:', eventData);

            // Paso 3: Enviar evento al API
            const url = isEditMode 
                ? `http://localhost:3000/events/${editingEvent.eventId}`
                : 'http://localhost:3000/events';
            
            const method = isEditMode ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'accept': 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(eventData),
                credentials: "include"
            });

            if (response.ok) {
                const result = await response.json();
                console.log(`Evento ${isEditMode ? 'editado' : 'creado'} exitosamente:`, result);
                
                addNotification(
                    'success', 
                    `Evento ${isEditMode ? 'editado' : 'creado'} exitosamente`, 
                    `El evento "${formData.title}" ha sido ${isEditMode ? 'actualizado' : 'creado'} correctamente.`
                );
                
                // Limpiar formulario y cerrar modal
                clearForm();
                setOpen(false);
                
                // Notificar al componente padre
                if (onEventSaved) {
                    onEventSaved();
                }
                
                if (isEditMode && onCloseEdit) {
                    onCloseEdit();
                }
            } else {
                const error = await response.json();
                console.error(`Error al ${isEditMode ? 'editar' : 'crear'} evento:`, error);
                
                addNotification(
                    'error',
                    `Error al ${isEditMode ? 'editar' : 'crear'} evento`,
                    error.message || `Ocurrió un error inesperado al ${isEditMode ? 'editar' : 'crear'} el evento. Intenta nuevamente.`
                );
            }

        } catch (error) {
            console.error('Error durante el envío:', error);
            addNotification(
                'error',
                'Error de conexión',
                'No se pudo conectar con el servidor. Verifica tu conexión a internet e intenta nuevamente.'
            );
        } finally {
            setLoading(false);
        }
    };
    
    const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setSelectedImage(file);
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setSelectedFile(file);
    };

    const removeImage = () => {
        setSelectedImage(null);
        const imageInput = document.getElementById('imageEvent') as HTMLInputElement;
        if (imageInput) {
            imageInput.value = '';
        }
    };

    const removeFile = () => {
        setSelectedFile(null);
        const fileInput = document.getElementById('fileEvent') as HTMLInputElement;
        if (fileInput) {
            fileInput.value = '';
        }
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className="flex items-center gap-3">
            {/* Renderizar notificaciones */}
            {notifications.map((notification) => (
                <NotificationComponent
                    key={notification.id}
                    notification={notification}
                    onClose={removeNotification}
                />
            ))}

            {!isEditMode && (
                <>
                    <button   
                        onClick={() => setOpen(true)}           
                        className="flex items-center justify-center w-8 h-8 bg-sky-950 text-white rounded-full hover:bg-sky-700 transition-colors cursor-pointer"
                        title="Crear nuevo evento"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                    <h1 className="text-2xl font-bold text-gray-900">EVENTOS</h1>
                </>
            )}

            {open && (
                <div onClick={handleBackdropClick} className="fixed inset-0  flex items-center justify-center z-50">
                    <div ref={modalRef} className={clsx("bg-white rounded-t-xl shadow-lg w-2xl h-full max-w-2xl", "flex flex-col items-center gap-4")}>
                        <div className="sticky flex items-center justify-between bg-sky-200 w-full px-4 py-4 rounded-t-xl">
                            <h1 className="text-lg font-semibold">
                                {isEditMode ? 'Editar Evento' : 'Agregar Evento'}
                            </h1>
                            <button 
                                onClick={handleCloseModal} 
                                className="bg-red-500 rounded-lg p-0.5 hover:bg-red-700 text-white cursor-pointer"
                                disabled={loading}
                            >
                                <X/>
                            </button>
                        </div>

                        <div className="overflow-y-auto pr-5 px-4 w-full">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Título del evento */}
                                <div className="space-y-2">
                                    <label 
                                        htmlFor="titleEvent" 
                                        className="flex items-center gap-2 text-sm font-medium text-gray-700"
                                    >
                                        <FileText className="w-4 h-4 text-blue-500" />
                                        Título del evento *
                                    </label>
                                    <input 
                                        type="text" 
                                        name="title" 
                                        id="titleEvent"
                                        value={formData.title}
                                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                        required
                                        disabled={loading}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-sky-700 transition-colors disabled:opacity-50"
                                        placeholder="Ingresa el título del evento"
                                    />
                                </div>

                                {/* Descripción */}
                                <div className="space-y-2">
                                    <label 
                                        htmlFor="descriptionEvent" 
                                        className="flex items-center gap-2 text-sm font-medium text-gray-700"
                                    >
                                        <AlignLeft className="w-4 h-4 text-blue-500" />
                                        Descripción *
                                    </label>
                                    <textarea 
                                        name="description" 
                                        id="descriptionEvent"
                                        value={formData.description}
                                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                        rows={4}
                                        required
                                        disabled={loading}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-sky-700 focus:border-blue-500 transition-colors resize-none disabled:opacity-50"
                                        placeholder="Describe el evento"
                                    />
                                </div>

                                {/* Fechas en grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Fecha de inicio */}
                                    <div className="space-y-2">
                                        <label 
                                            htmlFor="startEvent" 
                                            className="flex items-center gap-2 text-sm font-medium text-gray-700"
                                        >
                                            <Clock className="w-4 h-4 text-green-500" />
                                            Fecha de Inicio *
                                        </label>
                                        <input 
                                            type="datetime-local" 
                                            name="startEvent" 
                                            id="startEvent"
                                            value={formData.startEvent}
                                            onChange={(e) => setFormData(prev => ({ ...prev, startEvent: e.target.value }))}
                                            required
                                            disabled={loading}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors disabled:opacity-50"
                                        />
                                    </div>

                                    {/* Fecha fin */}
                                    <div className="space-y-2">
                                        <label 
                                            htmlFor="endEvent" 
                                            className="flex items-center gap-2 text-sm font-medium text-gray-700"
                                        >
                                            <Clock className="w-4 h-4 text-red-500" />
                                            Fecha Fin *
                                        </label>
                                        <input 
                                            type="datetime-local" 
                                            name="endEvent" 
                                            id="endEvent"
                                            value={formData.endEvent}
                                            onChange={(e) => setFormData(prev => ({ ...prev, endEvent: e.target.value }))}
                                            required
                                            disabled={loading}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors disabled:opacity-50"
                                        />
                                    </div>
                                </div>

                                {/* Lugar del evento */}
                                <div className="space-y-2">
                                    <label 
                                        htmlFor="placeEvent" 
                                        className="flex items-center gap-2 text-sm font-medium text-gray-700"
                                    >
                                        <MapPin className="w-4 h-4 text-purple-500" />
                                        Lugar del evento *
                                    </label>
                                    <input 
                                        type="text" 
                                        name="placeEvent" 
                                        id="placeEvent"
                                        value={formData.place}
                                        onChange={(e) => setFormData(prev => ({ ...prev, place: e.target.value }))}
                                        required
                                        disabled={loading}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-sky-700 focus:border-blue-500 transition-colors disabled:opacity-50"
                                        placeholder="Ubicación del evento"
                                    />
                                </div>

                                {/* Imagen del evento */}
                                <div className="space-y-2">
                                    <label 
                                        htmlFor="imageEvent" 
                                        className="flex items-center gap-2 text-sm font-medium text-gray-700"
                                    >
                                        <ImageIcon className="w-4 h-4 text-pink-500" />
                                        Imagen del evento
                                        {isEditMode && editingEvent?.imageUrl && !selectedImage && (
                                            <span className="text-xs text-green-600">(Imagen actual disponible)</span>
                                        )}
                                    </label>
                                    
                                    {!selectedImage ? (
                                        <div className="relative">
                                            <input 
                                                type="file" 
                                                name="imageEvent" 
                                                id="imageEvent" 
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                disabled={loading}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
                                            />
                                            <div className={clsx(
                                                "flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg transition-colors",
                                                loading ? "opacity-50 cursor-not-allowed" : "hover:border-blue-400 hover:bg-blue-50 cursor-pointer"
                                            )}>
                                                <div className="text-center">
                                                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                                    <p className="text-sm text-gray-600">
                                                        {isEditMode ? 'Cambiar imagen' : 'Seleccionar imagen'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="bg-green-100 p-2 rounded-full">
                                                        <Check className="w-4 h-4 text-green-600" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-green-800">{selectedImage.name}</p>
                                                        <p className="text-xs text-green-600">{formatFileSize(selectedImage.size)}</p>
                                                    </div>
                                                </div>
                                                <button 
                                                    type="button"
                                                    onClick={removeImage}
                                                    disabled={loading}
                                                    className="text-red-500 hover:text-red-700 p-1 disabled:opacity-50"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Separador */}
                                <div className="border-t border-gray-400 my-6"></div>

                                {/* Material del evento - Solo mostrar en modo creación */}
                                {!isEditMode && (
                                    <>
                                        <div className="space-y-2">
                                            <label 
                                                htmlFor="fileEvent" 
                                                className="flex items-center gap-2 text-sm font-medium text-gray-700"
                                            >
                                                <FileText className="w-4 h-4 text-orange-500" />
                                                Material del evento
                                            </label>
                                            
                                            {!selectedFile ? (
                                                <div className="relative">
                                                    <input 
                                                        type="file" 
                                                        name="fileEvent" 
                                                        id="fileEvent" 
                                                        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
                                                        onChange={handleFileChange}
                                                        disabled={loading}
                                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
                                                    />
                                                    <div className={clsx(
                                                        "flex items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg transition-colors",
                                                        loading ? "opacity-50 cursor-not-allowed" : "hover:border-orange-400 hover:bg-orange-50 cursor-pointer"
                                                    )}>
                                                        <div className="text-center">
                                                            <Upload className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                                                            <p className="text-sm text-gray-600">Seleccionar archivo</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <div className="bg-blue-100 p-2 rounded-full">
                                                                <FileText className="w-4 h-4 text-blue-600" />
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-medium text-blue-800">{selectedFile.name}</p>
                                                                <p className="text-xs text-blue-600">{formatFileSize(selectedFile.size)}</p>
                                                            </div>
                                                        </div>
                                                        <button 
                                                            type="button"
                                                            onClick={removeFile}
                                                            disabled={loading}
                                                            className="text-red-500 hover:text-red-700 p-1 disabled:opacity-50"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Descripción del archivo */}
                                        <div className="space-y-2">
                                            <label 
                                                htmlFor="descriptionFile" 
                                                className="flex items-center gap-2 text-sm font-medium text-gray-700"
                                            >
                                                <AlignLeft className="w-4 h-4 text-teal-500" />
                                                Descripción del material
                                            </label>
                                            <textarea 
                                                name="descriptionFile" 
                                                id="descriptionFile"
                                                value={formData.descriptionFile}
                                                onChange={(e) => setFormData(prev => ({ ...prev, descriptionFile: e.target.value }))}
                                                rows={3}
                                                disabled={loading}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-sky-700 focus:border-blue-500 transition-colors resize-none disabled:opacity-50"
                                                placeholder="Describe el material adjunto"
                                            />
                                        </div>
                                    </>
                                )}

                                {/* Mostrar material actual en modo edición */}
                                {isEditMode && editingEvent?.materials && editingEvent.materials.length > 0 && (
                                    <div className="space-y-2">
                                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                            <FileText className="w-4 h-4 text-orange-500" />
                                            Material actual del evento
                                        </label>
                                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-gray-100 p-2 rounded-full">
                                                    <FileText className="w-4 h-4 text-gray-600" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-800">{editingEvent.materials[0].title}</p>
                                                    <p className="text-xs text-gray-600">{editingEvent.materials[0].description}</p>
                                                    <a 
                                                        href={editingEvent.materials[0].materialUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-xs text-blue-600 hover:underline"
                                                    >
                                                        Ver archivo
                                                    </a>
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-2">
                                                Nota: Para cambiar el material, será necesario crear un nuevo evento
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Botón de envío */}
                                <div className="py-6">
                                    <button 
                                        type="submit" 
                                        disabled={loading}
                                        className="w-full bg-sky-950 text-white px-6 py-3 rounded-lg hover:bg-sky-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors flex items-center justify-center gap-2 font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {loading ? (
                                            <>
                                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                                {isEditMode ? 'Actualizando Evento...' : 'Creando Evento...'}
                                            </>
                                        ) : (
                                            <>
                                                <Send className="w-4 h-4" />
                                                {isEditMode ? 'Actualizar Evento' : 'Crear Evento'}
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
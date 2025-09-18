import React, { useState } from 'react';
import { User, X, Eye, EyeOff, Calendar, Mail, Phone, CreditCard, GraduationCap } from 'lucide-react';
import Dropdown from './DropDown';

interface PersonalData {
  name: string;
  lastName: string;
  dni: string;
  dateBirth: string;
  email: string;
  cellPhone: string;
}

interface Participant {
  faculty: string;
  career: string;
  type: string;
  personalDataId: string;
  eventId: string;
}

interface UserData {
  role: number;
  userName: string;
  password: string;
  cardNumber: string;
  personalData: PersonalData;
  participant: Participant;
}

interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreateUserModal: React.FC<CreateUserModalProps> = ({ isOpen, onClose }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState<UserData>({
    role: 2,
    userName: '',
    password: '',
    cardNumber: '',
    personalData: {
      name: '',
      lastName: '',
      dni: '',
      dateBirth: '',
      email: '',
      cellPhone: ''
    },
    participant: {
      faculty: '',
      career: '',
      type: 'participant',
      personalDataId: '',
      eventId: ''
    }
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      
      // Manejo específico para objetos anidados
      if (parent === 'personalData') {
        setFormData(prev => ({
          ...prev,
          personalData: {
            ...prev.personalData,
            [child]: value
          }
        }));
      } else if (parent === 'participant') {
        setFormData(prev => ({
          ...prev,
          participant: {
            ...prev.participant,
            [child]: value
          }
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: name === 'role' ? parseInt(value) : value
      }));
    }
  };

  const resetForm = () => {
    setFormData({
      role: 2,
      userName: '',
      password: '',
      cardNumber: '',
      personalData: {
        name: '',
        lastName: '',
        dni: '',
        dateBirth: '',
        email: '',
        cellPhone: ''
      },
      participant: {
        faculty: '',
        career: '',
        type: 'participant',
        personalDataId: '',
        eventId: ''
      }
    });
  };

  const handleSubmit = async () => {
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:3000/users', {
        method: 'POST',
        headers: {
          'accept': '*/*',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();
      
      if (result.success) {
        alert('Usuario creado exitosamente');
        resetForm();
        onClose();
      } else {
        alert('Error al crear usuario: ' + result.message);
      }
    } catch (error) {
      alert('Error de conexión: ' + error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header del Modal */}
        <div className="bg-[#061233] text-white p-6 rounded-t-lg flex justify-between items-center">
          <div className="flex items-center gap-3">
            <User size={24} />
            <h2 className="text-xl font-bold">Crear Nuevo Usuario</h2>
          </div>
          <button
            onClick={handleClose}
            className="hover:bg-[#0a1a4a] p-1 rounded transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Contenido del modal */}
        <div className="p-6 space-y-6">
          {/* Datos de Usuario */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-[#061233]">Datos de Usuario</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div>
                <label className="block text-sm font-medium mb-2">Rol</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#061233] focus:border-transparent"
                  required
                >
                  <option value={1}>Administrador</option>
                  <option value={2}>Usuario</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Nombre de Usuario</label>
                <input
                  type="text"
                  name="userName"              
                  value={formData.userName}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#061233] focus:border-transparent"
                  required
                />
              </div>

              <div className="relative">
                <label className="block text-sm font-medium mb-2">Contraseña</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#061233] focus:border-transparent pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Número de Tarjeta</label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    name="cardNumber"
                    value={formData.cardNumber}
                    onChange={handleInputChange}
                    className="w-full p-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#061233] focus:border-transparent"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Datos Personales */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-[#061233]">Datos Personales</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Nombre</label>
                <input
                  type="text"
                  name="personalData.name"
                  value={formData.personalData.name}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#061233] focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Apellido</label>
                <input
                  type="text"
                  name="personalData.lastName"
                  value={formData.personalData.lastName}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#061233] focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">DNI</label>
                <input
                  type="text"
                  name="personalData.dni"
                  value={formData.personalData.dni}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#061233] focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Fecha de Nacimiento</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="date"
                    name="personalData.dateBirth"
                    value={formData.personalData.dateBirth}
                    onChange={handleInputChange}
                    className="w-full p-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#061233] focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="email"
                    name="personalData.email"
                    value={formData.personalData.email}
                    onChange={handleInputChange}
                    className="w-full p-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#061233] focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Teléfono</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="tel"
                    name="personalData.cellPhone"
                    value={formData.personalData.cellPhone}
                    onChange={handleInputChange}
                    className="w-full p-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#061233] focus:border-transparent"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Datos de Participante */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-[#061233]">Datos de Participante</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Facultad</label>
                <div className="relative">
                  <GraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <Dropdown label='Seleccione Facultad' options={["Administración","Educación y Ciencias Sociales","Ingenierías","Medicina Veterinaria"]}
                  onSelect={(val) => formData.participant.faculty}/>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Carrera</label>
                <Dropdown label='Seleccione Facultad' options={["Administración","Ingeniería de Minas","Ciencia Política y Gobernabilidad","Ingeniería Agroindustrial","Ingeniería Civil","Ingeniería informática y sistemas","Ingeniería Agroecológica y Desarrollo Rural","Educación inicial intercultural y bilingüe 1ra y 2da infancia","Medicina Veterinaria y zootécnia"]}
                  onSelect={(val) => formData.participant.faculty}/>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">ID Datos Personales</label>
                <input
                  type="text"
                  name="participant.personalDataId"
                  value={formData.participant.personalDataId}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#061233] focus:border-transparent"
                  placeholder="e.g., e0a4c7c1-2fd7-4f81-a7f1-2e90e3e2b820"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">ID Evento</label>
                <input
                  type="text"
                  name="participant.eventId"
                  value={formData.participant.eventId}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#061233] focus:border-transparent"
                  placeholder="e.g., evt1"
                  required
                />
              </div>
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-4 pt-6 border-t">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              disabled={isLoading}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              className="bg-[#061233] hover:bg-[#0a1a4a] text-white px-8 py-3 rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Creando...
                </>
              ) : (
                <>
                  <User size={16} />
                  Crear Usuario
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateUserModal
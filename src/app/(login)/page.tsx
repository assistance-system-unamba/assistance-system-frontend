'use client';

import { useState } from 'react';
import Image from 'next/image';
import LoginForm from '@/features/auth/ui/LoginForm';
import CreateUserModal from './components/user';
import Dropdown from './components/DropDown';

export default function LoginPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="relative min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4">
        {/* background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -left-40 w-80 h-80 rounded-full opacity-20 bg-[#061233]" />
          <div className="absolute top-20 right-20 w-64 h-64 rounded-full opacity-15 bg-[#061233]" />
          <div className="absolute bottom-20 left-20 w-96 h-96 rounded-full opacity-10 bg-[#061233]" />
        </div>

        <div className="relative z-10 w-full max-w-6xl flex items-center justify-center">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden flex w-full max-w-5xl min-h-[650px] border border-gray-100">
            
            {/* Izquierda */}
            <div className="hidden lg:flex lg:w-1/2 items-center justify-center relative bg-[linear-gradient(135deg,#061233_0%,#0a1a4a_50%,#061233_100%)]">
              <div className="relative w-full h-full">
                <Image alt="Imagen de login" src="/imagenLogin.png" fill className="object-none" />
              </div>
            </div>           

            {/* Derecha */}
            <div className="w-full lg:w-1/2 p-12 flex flex-col justify-center bg-gradient-to-br from-white to-gray-50">
              <div className="text-center mb-10">
                <h1 className="text-4xl font-bold mb-3 text-[#061233]">¡Bienvenido!</h1>
                <p className="text-gray-600 text-lg font-medium">Inicia sesión en tu cuenta</p>
                <div className="w-16 h-1 mx-auto mt-4 rounded-full bg-[#061233]" />
              </div>
              <LoginForm />
              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500 font-medium">O</span>
                </div>
              </div>
              <div className="text-center bg-gray-50 rounded-2xl p-6 border border-gray-100">
                <p className="text-gray-600 text-base mb-2">¿No tienes cuenta?</p>
                <button 
                  onClick={() => setIsModalOpen(true)}  
                  className="text-blue-600 hover:text-blue-700 font-bold text-lg transition-colors duration-200 hover:underline"
                >
                  Crear usuario
                </button>
              </div>
              
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Crear Usuario */}
      <CreateUserModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </>
  );
}
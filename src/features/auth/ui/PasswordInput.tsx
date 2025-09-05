'use client';
import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import Input from '@/shared/ui/Input';

type Props = React.InputHTMLAttributes<HTMLInputElement>;

export default function PasswordInput(props: Props) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative group">
      {/* icono izquierdo */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2">
        <Lock className="w-5 h-5 text-gray-400 group-focus-within:text-blue-600 transition-colors duration-200" />
      </div>

      {/* input */}
      <Input
        type={show ? 'text' : 'password'}
        className="pl-12 pr-14"
        autoComplete="current-password"
        {...props}
      />

      {/* toggle mostrar/ocultar */}
      <button
        type="button"
        onClick={() => setShow(v => !v)}
        aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 rounded-lg transition-colors duration-200"
      >
        {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
      </button>
    </div>
  );
}

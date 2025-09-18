'use client';

import { Mail, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { useLogin } from '../hooks/useLogin';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Alert from '@/shared/ui/Alert';
import PasswordInput from './PasswordInput';

export default function LoginForm() {
  const { submit, loading, errorMsg, setErrorMsg } = useLogin();
  const [form, setForm] = useState({ username: '', password: '' });

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submit(form);
  };

  return (
    <form className="space-y-7" onSubmit={onSubmit}>
      {errorMsg && (
        <Alert className="border-red-200 bg-red-50 text-red-700">
          {errorMsg}
        </Alert>
      )}

      {/* Username */}
      <div>
        <label className="block text-gray-700 text-sm font-semibold mb-3 ml-1">
          Usuario
        </label>
        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2">
            <Mail className="w-5 h-5 text-gray-400 group-focus-within:text-blue-600 transition-colors duration-200" />
          </div>
          <Input autoFocus name="username" placeholder="Ingresa tu usuario" className="pl-12" onChange={onChange} value={form.username} autoComplete="username" />
        </div>
      </div>

      {/* Password */}
      <div>
        <label className="block text-gray-700 text-sm font-semibold mb-3 ml-1">
          Contraseña
        </label>
        <div className="relative group">
        <PasswordInput name="password" placeholder="Ingresa tu contraseña" value={form.password} onChange={onChange}/>          
        </div>
      </div>

      {/* Forgot */}
      <div className="text-right">
        <a href="#" className="text-blue-600 hover:text-blue-700 text-sm font-semibold transition-colors duration-200 hover:underline">
          ¿Olvidaste tu contraseña?
        </a>
      </div>

      <Button type="submit" isLoading={loading}>
        {loading && <Loader2 className="h-5 w-5 animate-spin" />}
        {loading ? 'Validando…' : 'Iniciar Sesión'}
      </Button>
    </form>
  );
}

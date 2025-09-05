'use client';
import { ChevronDown, Users } from 'lucide-react';
import { useState } from 'react';
import LogoutButton from '@/features/auth/ui/LogoutButton';
import { useUser } from '@/shared/context/UserContext';

export default function DashboardHeader() {
  const [open, setOpen] = useState(false);
  const {user} = useUser();
  

  return (
    <header className="bg-slate-950 border-b border-white/10 py-4">
      <div className="flex items-center justify-end">
        <div className="relative">
          <button
            onClick={() => setOpen(v => !v)}
            className="flex items-center space-x-3 hover:bg-white/10 rounded-lg px-3 py-2 transition-colors"
          >
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <Users className="w-5 h-5 text-gray-600" />
            </div>
            <span className="text-white font-medium">{user?.userName}</span>
            <ChevronDown className="w-4 h-4 text-white" />
          </button>

          {open && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 py-3 z-20">
              <div className="px-4 pb-3 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-800">Perfil</h3>
                <p className="text-sm text-gray-500">Detalles del usuario</p>
              </div>

              <div className="px-4 py-2 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-600">ID:</span>
                  <span className="text-gray-800">{user?.userId}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-600">Nombre:</span>
                  <span className="text-gray-800">{user?.userName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-600">Rol:</span>
                  <span className="text-gray-800">{user?.role}</span>
                </div>
                <div className="flex flex-col text-sm">
                  <span className="font-medium text-gray-600">Participant ID:</span>
                  <span className="text-xs text-gray-500 break-words">
                    {user?.participantId}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

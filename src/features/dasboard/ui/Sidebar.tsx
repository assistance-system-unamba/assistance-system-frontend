'use client';

import LogoutButton from '@/features/auth/ui/LogoutButton';
import { Calendar, FileText, Fingerprint, Home, LogOut, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { href: '/system', icon: Home, label: 'Principal', active: pathname === '/system' },
    { href: '/system/eventos', icon: Calendar, label: 'Eventos', active: pathname === '/system/eventos' },
    { href: '/system/usuarios', icon: Users, label: 'Usuarios', active: pathname === '/system/usuarios' },
    { href: '/system/asistencia', icon: Fingerprint, label: 'Asistencia', active: pathname === '/system/asistencia' },
    { href: '/system/reportes', icon: FileText, label: 'Reporte', active: pathname === '/system/reportes' },
  ];

  return (
    <aside className="w-full h-full flex flex-col item-center justify-between py-20 px-4 text-white gap-y-8">
      <div>
        {/* Logo */}
        <Link className="flex flex-row items-center gap-2 pr-2" href={"/system"}>
          <Image src={"/logo.png"} width={110} height={110} alt='Logo de la carrera'/>
          <span className='text-wrap'>Ing. Informática y Sistemas</span>        
        </Link>

        {/* Nav */}
        <nav className="flex flex-col items-start gap-3 py-16">
          {navItems.map(({ href, icon: Icon, label, active }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center px-4 py-3 rounded-lg transition-colors font-medium  w-full ${
                active 
                  ? 'bg-white/15 text-white border-l border-green-700 rounded-r-lg' 
                  : 'text-blue-200 hover:bg-white/15'
              }`}
            >
              <Icon className="w-5 h-5 mr-3" />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </div>     

      <div className='focus:bg-white/15 focus:text-white focus:border-l focus:border-green-700 rounded-r-lg text-blue-200 hover:bg-white/15 rounded-lg px-4 py-3 cursor-pointer flex flex-row items-center gap-4'>
        <LogOut size={24}/>
        <LogoutButton/>
      </div>
    </aside>
  );
}
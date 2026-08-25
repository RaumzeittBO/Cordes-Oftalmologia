'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Users, 
  Pill, 
  Printer, 
  LogOut, 
  UserCheck,
  FlaskConical,
  Trash2,
  ShieldAlert
} from 'lucide-react';
import { clearAllTestData } from '@/services/test-storage';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { user, profile, isTestMode, setIsTestMode, signOut } = useAuth();

  if (pathname === '/login' || pathname.startsWith('/print-view')) {
    return null;
  }

  const isSupport = profile?.role === 'support';

  const navLinks = [
    { href: '/', label: 'Pacientes', icon: Users, show: true },
    { href: '/settings/medications', label: 'Medicamentos', icon: Pill, show: true },
    { href: '/settings/print', label: 'Calibración', icon: Printer, show: isSupport },
  ].filter((l) => l.show);

  const handleClearTestData = () => {
    if (confirm('¿Estás seguro de que deseas eliminar todos los pacientes y evoluciones de prueba locales?')) {
      clearAllTestData();
      window.location.reload();
    }
  };

  return (
    <>
      {/* Test Mode Top Alert Banner for Support */}
      {isSupport && isTestMode && (
        <div className="no-print bg-amber-500 text-slate-900 px-4 py-1.5 text-xs font-bold flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-2">
            <FlaskConical className="w-4 h-4 animate-bounce text-slate-900" />
            <span>
              MODO PRUEBA ACTIVO • Los pacientes creados se guardan únicamente en este navegador (localStorage) y no afectan Firestore.
            </span>
          </div>
          <button
            onClick={handleClearTestData}
            className="flex items-center space-x-1 px-2.5 py-0.5 bg-amber-600 hover:bg-amber-700 text-white rounded text-[11px] font-semibold transition-colors cursor-pointer"
            title="Borrar todos los pacientes de prueba"
          >
            <Trash2 className="w-3 h-3" />
            <span>Borrar datos de prueba</span>
          </button>
        </div>
      )}

      <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* CORDES Official Logo / Title */}
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 relative shrink-0 flex items-center justify-center">
                <img
                  src="/images/cordes_logo.png"
                  alt="Logo CORDES"
                  className="w-full h-full object-contain filter drop-shadow-xs"
                />
              </div>
              <div>
                <span className="text-lg font-bold text-slate-900 tracking-tight block">
                  CORDES <span className="text-emerald-700 font-semibold">Oftalmología</span>
                </span>
                <span className="text-xs text-slate-500 font-medium block">
                  Evoluciones Clínicas e Impresión
                </span>
              </div>
            </Link>

            {/* Navigation Links */}
            {user && (
              <nav className="flex items-center space-x-1 sm:space-x-2">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`flex items-center space-x-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-800 font-semibold'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </nav>
            )}

            {/* User Info / Role Badge / Test Mode Toggle / Logout */}
            <div className="flex items-center space-x-3">
              {user ? (
                <div className="flex items-center space-x-2 sm:space-x-3">
                  
                  {/* Support Test Mode Switch */}
                  {isSupport && (
                    <button
                      type="button"
                      onClick={() => setIsTestMode(!isTestMode)}
                      className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        isTestMode
                          ? 'bg-amber-100 text-amber-900 border border-amber-300 shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                      }`}
                      title={isTestMode ? 'Desactivar Modo Prueba' : 'Activar Modo Prueba (datos aislados en localStorage)'}
                    >
                      <FlaskConical className={`w-3.5 h-3.5 ${isTestMode ? 'text-amber-700' : 'text-slate-500'}`} />
                      <span>{isTestMode ? 'Modo Prueba: ON' : 'Modo Prueba'}</span>
                    </button>
                  )}

                  {/* Profile & Role Badge */}
                  <div className="hidden sm:flex items-center space-x-1.5 text-xs text-slate-600 bg-slate-100 px-2.5 py-1.5 rounded-full border border-slate-200">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-medium text-slate-800">
                      {profile?.name || user.email?.split('@')[0]}
                    </span>
                    {isSupport && (
                      <span className="text-[10px] bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded font-bold uppercase">
                        Soporte
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => signOut()}
                    title="Cerrar sesión"
                    className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
                >
                  Iniciar sesión
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

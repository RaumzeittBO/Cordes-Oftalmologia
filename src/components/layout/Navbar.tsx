'use client';

import React, { useState } from 'react';
import Link from 'next/link';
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
  Menu,
  X
} from 'lucide-react';
import { clearAllTestData } from '@/services/test-storage';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { user, profile, isTestMode, setIsTestMode, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
        <div className="no-print bg-amber-500 text-slate-950 px-3 sm:px-4 py-1.5 text-xs font-bold flex flex-wrap items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center space-x-1.5 min-w-0">
            <FlaskConical className="w-4 h-4 shrink-0 animate-bounce text-slate-950" />
            <span className="truncate sm:whitespace-normal">
              MODO PRUEBA ACTIVO (Almacenamiento local)
            </span>
          </div>
          <button
            onClick={handleClearTestData}
            className="flex items-center space-x-1 px-2 py-0.5 bg-amber-700 hover:bg-amber-800 text-white rounded text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
            title="Borrar todos los pacientes de prueba"
          >
            <Trash2 className="w-3 h-3" />
            <span>Borrar datos</span>
          </button>
        </div>
      )}

      <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* CORDES Official Logo / Title */}
            <Link href="/" className="flex items-center space-x-2.5 sm:space-x-3 group min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 relative shrink-0 flex items-center justify-center">
                <img
                  src="/images/cordes_logo.png"
                  alt="Logo CORDES"
                  className="w-full h-full object-contain filter drop-shadow-xs"
                />
              </div>
              <div className="min-w-0">
                <span className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-tight block truncate">
                  CORDES <span className="text-emerald-700 font-semibold">Oftalmología</span>
                </span>
                <span className="text-[11px] text-slate-500 font-medium hidden xs:block truncate">
                  Evoluciones e Impresión
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            {user && (
              <nav className="hidden md:flex items-center space-x-1 sm:space-x-2">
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

            {/* Desktop User Info & Actions */}
            <div className="flex items-center space-x-1.5 sm:space-x-3">
              {user ? (
                <>
                  {/* Support Test Mode Switch (Desktop/Tablet) */}
                  {isSupport && (
                    <button
                      type="button"
                      onClick={() => setIsTestMode(!isTestMode)}
                      className={`hidden sm:flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        isTestMode
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                      }`}
                    >
                      <FlaskConical className={`w-3.5 h-3.5 ${isTestMode ? 'text-amber-700' : 'text-slate-500'}`} />
                      <span>{isTestMode ? 'Prueba: ON' : 'Modo Prueba'}</span>
                    </button>
                  )}

                  {/* Profile Badge (Desktop) */}
                  <div className="hidden lg:flex items-center space-x-1.5 text-xs text-slate-600 bg-slate-100 px-2.5 py-1.5 rounded-full border border-slate-200">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-medium text-slate-800 truncate max-w-[120px]">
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
                    className="hidden sm:inline-flex p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>

                  {/* Mobile Menu Hamburger Toggle */}
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                    aria-label="Abrir menú"
                  >
                    {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  Iniciar sesión
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {user && mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-3 shadow-lg animate-in slide-in-from-top-2 duration-150">
            {/* User Details on Mobile */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-xs">
              <div className="flex items-center space-x-1.5 text-slate-800 font-semibold">
                <UserCheck className="w-4 h-4 text-emerald-700" />
                <span>{profile?.name || user.email}</span>
              </div>
              {isSupport && (
                <span className="text-[10px] bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full font-bold uppercase">
                  Soporte
                </span>
              )}
            </div>

            {/* Mobile Nav Links */}
            <div className="space-y-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800 font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-5 h-5 text-emerald-700" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Mobile Support Controls */}
            {isSupport && (
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsTestMode(!isTestMode);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    isTestMode
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <span className="flex items-center space-x-2">
                    <FlaskConical className="w-4 h-4 text-amber-700" />
                    <span>Modo Prueba (Local)</span>
                  </span>
                  <span>{isTestMode ? 'ACTIVO' : 'INACTIVO'}</span>
                </button>
              </div>
            )}

            {/* Mobile Logout Button */}
            <div className="pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  signOut();
                }}
                className="w-full flex items-center space-x-2 px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-5 h-5" />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};

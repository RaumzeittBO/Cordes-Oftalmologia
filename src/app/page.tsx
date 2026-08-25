'use client';

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { PatientSearch } from '@/components/patients/PatientSearch';
import { Eye, ShieldAlert, LogIn } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-400 space-y-3">
        <div className="animate-spin w-8 h-8 border-3 border-blue-700 border-t-transparent rounded-full" />
        <p className="text-sm font-medium">Iniciando sistema CORDES...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-white rounded-2xl border border-slate-200 shadow-md text-center space-y-4">
        <div className="w-14 h-14 bg-blue-100 text-blue-700 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
          <Eye className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Bienvenida a CORDES Oftalmología</h2>
          <p className="text-sm text-slate-500 mt-1">
            Por favor, inicia sesión con tu usuario médico para acceder a las historias clínicas.
          </p>
        </div>
        <Link
          href="/login"
          className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl shadow-sm transition-colors"
        >
          <LogIn className="w-5 h-5" />
          <span>Iniciar Sesión Médica</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PatientSearch />
    </div>
  );
}

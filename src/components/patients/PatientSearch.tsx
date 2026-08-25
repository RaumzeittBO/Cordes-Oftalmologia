'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, UserPlus, User, ChevronRight, Loader2, Calendar, FileSpreadsheet } from 'lucide-react';
import { Patient } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { searchPatients, createPatient } from '@/services/patients';
import { formatPatientFullName } from '@/lib/utils';
import { ExcelHistoryImporterModal } from './ExcelHistoryImporterModal';

export const PatientSearch: React.FC = () => {
  const { isTestMode } = useAuth();
  const [query, setQuery] = useState('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);

  // New patient form fields
  const [firstNames, setFirstNames] = useState('');
  const [paternalSurname, setPaternalSurname] = useState('');
  const [maternalSurname, setMaternalSurname] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const fetchPatients = async (searchTerm: string) => {
    setLoading(true);
    try {
      const results = await searchPatients(searchTerm, isTestMode);
      setPatients(results);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPatients(query);
    }, 200);
    return () => clearTimeout(timer);
  }, [query, isTestMode]);

  const handleCreatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstNames.trim() || !paternalSurname.trim()) {
      setCreateError('Nombres y Apellido Paterno son obligatorios.');
      return;
    }

    setCreating(true);
    setCreateError('');
    try {
      await createPatient(
        {
          firstNames: firstNames.trim(),
          paternalSurname: paternalSurname.trim(),
          maternalSurname: maternalSurname.trim(),
        },
        isTestMode
      );
      setIsModalOpen(false);
      setFirstNames('');
      setPaternalSurname('');
      setMaternalSurname('');
      fetchPatients(query);
    } catch (err: any) {
      console.error(err);
      setCreateError(err.message || 'Error al registrar paciente');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Search Header Bar */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar paciente por nombre o apellidos..."
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-all text-base"
              autoFocus
            />
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsExcelModalOpen(true)}
              className="flex items-center justify-center space-x-1.5 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap border border-slate-200"
              title="Importar una historia clínica desde archivo Excel (.xlsx)"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span>Importar Excel</span>
            </button>

            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center justify-center space-x-2 px-5 py-3 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-semibold rounded-lg shadow-sm transition-colors cursor-pointer whitespace-nowrap text-sm"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Nuevo Paciente</span>
            </button>
          </div>
        </div>
      </div>

      {/* Patient Results List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
            {isTestMode ? 'Pacientes de Prueba (Local)' : 'Pacientes Registrados'} {patients.length > 0 && `(${patients.length})`}
          </h2>
          {loading && <Loader2 className="w-4 h-4 text-emerald-600 animate-spin" />}
        </div>

        {loading && patients.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Loader2 className="w-8 h-8 mx-auto animate-spin mb-3 text-emerald-600" />
            <p>Buscando pacientes...</p>
          </div>
        ) : patients.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <User className="w-12 h-12 mx-auto text-slate-300" />
            <p className="text-base font-medium">No se encontraron pacientes</p>
            <p className="text-sm text-slate-400">
              {query ? 'Prueba con otro término o crea un nuevo paciente.' : 'Comienza registrando al primer paciente.'}
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="mt-2 inline-flex items-center space-x-2 text-sm text-emerald-700 font-medium hover:underline cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Registrar paciente</span>
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {patients.map((pat) => (
              <li key={pat.id} className="hover:bg-emerald-50/40 transition-colors">
                <Link
                  href={`/patients/${pat.id}`}
                  className="flex items-center justify-between px-6 py-4"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
                      {pat.paternalSurname ? pat.paternalSurname.charAt(0).toUpperCase() : 'P'}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <p className="text-base font-semibold text-slate-900">
                          {formatPatientFullName(pat)}
                        </p>
                        {pat.isTestPatient && (
                          <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded uppercase">
                            Prueba
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 flex items-center space-x-1 mt-0.5">
                        <Calendar className="w-3 h-3 inline" />
                        <span>Registrado: {pat.createdAt ? new Date(pat.createdAt).toLocaleDateString() : 'Reciente'}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-slate-400 group-hover:text-emerald-700">
                    <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                      Ver Historial
                    </span>
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* New Patient Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-4 border border-slate-100 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <UserPlus className="w-5 h-5 text-emerald-700" />
                <span>Registrar Nuevo Paciente {isTestMode && '(Prueba)'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold p-1 cursor-pointer"
              >
                &times;
              </button>
            </div>

            {createError && (
              <div className="p-3 text-xs bg-red-50 text-red-700 rounded-lg border border-red-200">
                {createError}
              </div>
            )}

            <form onSubmit={handleCreatePatient} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Apellido Paterno *
                </label>
                <input
                  type="text"
                  required
                  value={paternalSurname}
                  onChange={(e) => setPaternalSurname(e.target.value)}
                  placeholder="Ej: Canelas"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 focus:outline-none text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Apellido Materno
                </label>
                <input
                  type="text"
                  value={maternalSurname}
                  onChange={(e) => setMaternalSurname(e.target.value)}
                  placeholder="Ej: Tardio"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 focus:outline-none text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Nombres *
                </label>
                <input
                  type="text"
                  required
                  value={firstNames}
                  onChange={(e) => setFirstNames(e.target.value)}
                  placeholder="Ej: Carlos Alberto"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 focus:outline-none text-slate-900"
                />
              </div>

              <div className="pt-3 flex items-center justify-end space-x-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center space-x-2 px-5 py-2 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-sm font-semibold rounded-lg shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Guardar Paciente</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Excel Importer Modal */}
      <ExcelHistoryImporterModal
        isOpen={isExcelModalOpen}
        onClose={() => setIsExcelModalOpen(false)}
        onSuccess={() => fetchPatients(query)}
      />
    </div>
  );
};

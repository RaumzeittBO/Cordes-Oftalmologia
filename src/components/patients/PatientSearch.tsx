'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Search, 
  UserPlus, 
  User, 
  ChevronRight, 
  Loader2, 
  Calendar, 
  FileSpreadsheet,
  ShieldCheck,
  CreditCard,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Patient, AffiliationType } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { searchPatients, createPatient } from '@/services/patients';
import { formatPatientFullName, calculateAge, formatDateDisplay } from '@/lib/utils';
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
  const [spouseSurname, setSpouseSurname] = useState('');
  
  // Optional administrative fields
  const [showExtraFields, setShowExtraFields] = useState(false);
  const [birthDate, setBirthDate] = useState('');
  const [affiliationType, setAffiliationType] = useState<AffiliationType>('insured');
  const [insuranceNumber, setInsuranceNumber] = useState('');
  const [insuredCardNumber, setInsuredCardNumber] = useState('');
  const [insuredHolderName, setInsuredHolderName] = useState('');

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
          spouseSurname: spouseSurname.trim(),
          birthDate: birthDate || '',
          affiliationType: affiliationType,
          insuranceNumber: insuranceNumber.trim(),
          insuredCardNumber: insuredCardNumber.trim(),
          insuredHolderName: affiliationType === 'beneficiary' ? insuredHolderName.trim() : '',
        },
        isTestMode
      );
      
      // Reset form
      setIsModalOpen(false);
      setFirstNames('');
      setPaternalSurname('');
      setMaternalSurname('');
      setSpouseSurname('');
      setBirthDate('');
      setAffiliationType('insured');
      setInsuranceNumber('');
      setInsuredCardNumber('');
      setInsuredHolderName('');
      setShowExtraFields(false);
      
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
              placeholder="Buscar por nombre, apellido, N.º de seguro o N.º carnet del asegurado..."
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
            {patients.map((pat) => {
              const age = calculateAge(pat.birthDate);
              return (
                <li key={pat.id} className="hover:bg-emerald-50/40 transition-colors">
                  <Link
                    href={`/patients/${pat.id}`}
                    className="flex items-center justify-between px-6 py-4"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm shrink-0">
                        {pat.paternalSurname ? pat.paternalSurname.charAt(0).toUpperCase() : 'P'}
                      </div>
                      
                      <div className="space-y-0.5">
                        <div className="flex items-center space-x-2">
                          <p className="text-base font-semibold text-slate-900">
                            {formatPatientFullName(pat)}
                          </p>
                          
                          {pat.affiliationType && (
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              pat.affiliationType === 'insured'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {pat.affiliationType === 'insured' ? 'Asegurado' : 'Beneficiario'}
                            </span>
                          )}

                          {pat.isTestPatient && (
                            <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded uppercase">
                              Prueba
                            </span>
                          )}
                        </div>

                        {/* Administrative Sub-Line */}
                        <div className="flex flex-wrap items-center gap-x-3 text-xs text-slate-500">
                          {pat.insuranceNumber && (
                            <span className="flex items-center space-x-1">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                              <span>N.º {pat.insuranceNumber}</span>
                            </span>
                          )}
                          {pat.insuredCardNumber && (
                            <span className="flex items-center space-x-1">
                              <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                              <span>Carnet: {pat.insuredCardNumber}</span>
                            </span>
                          )}
                          {pat.birthDate && (
                            <span className="flex items-center space-x-1">
                              <Calendar className="w-3 h-3 text-slate-400" />
                              <span>{formatDateDisplay(pat.birthDate)}{age !== null ? ` (${age} a.)` : ''}</span>
                            </span>
                          )}
                        </div>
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
              );
            })}
          </ul>
        )}
      </div>

      {/* Fast 2-Step New Patient Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-4 border border-slate-100 animate-in fade-in zoom-in duration-150 max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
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

            <form onSubmit={handleCreatePatient} className="space-y-4 overflow-y-auto flex-1 pr-1">
              
              {/* Primary Fast Fields */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Apellido Paterno *
                  </label>
                  <input
                    type="text"
                    required
                    value={paternalSurname}
                    onChange={(e) => setPaternalSurname(e.target.value)}
                    placeholder="Ej: Canelas"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 text-xs text-slate-900"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Apellido Materno
                  </label>
                  <input
                    type="text"
                    value={maternalSurname}
                    onChange={(e) => setMaternalSurname(e.target.value)}
                    placeholder="Ej: Tardio"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Apellido del esposo/a (opcional)
                  </label>
                  <input
                    type="text"
                    value={spouseSurname}
                    onChange={(e) => setSpouseSurname(e.target.value)}
                    placeholder="Ej: de Rojas"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nombres *
                  </label>
                  <input
                    type="text"
                    required
                    value={firstNames}
                    onChange={(e) => setFirstNames(e.target.value)}
                    placeholder="Ej: Carlos Alberto"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 text-xs text-slate-900"
                  />
                </div>
              </div>

              {/* Extra Optional Fields Toggle */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowExtraFields(!showExtraFields)}
                  className="w-full flex items-center justify-between px-3 py-2 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 transition-colors"
                >
                  <span className="flex items-center space-x-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    <span>Datos de seguro CORDES y nacimiento (opcional)</span>
                  </span>
                  {showExtraFields ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showExtraFields && (
                  <div className="mt-3 p-3 bg-slate-50/80 rounded-xl border border-slate-200 space-y-3 animate-in fade-in duration-150">
                    
                    {/* Affiliation Type */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Tipo de Afiliación
                      </label>
                      <div className="flex items-center space-x-3 text-xs">
                        <label className="inline-flex items-center space-x-1.5 cursor-pointer">
                          <input
                            type="radio"
                            name="newAffiliationType"
                            checked={affiliationType === 'insured'}
                            onChange={() => setAffiliationType('insured')}
                            className="text-emerald-700 focus:ring-emerald-600"
                          />
                          <span>Asegurado Titular</span>
                        </label>
                        <label className="inline-flex items-center space-x-1.5 cursor-pointer">
                          <input
                            type="radio"
                            name="newAffiliationType"
                            checked={affiliationType === 'beneficiary'}
                            onChange={() => setAffiliationType('beneficiary')}
                            className="text-emerald-700 focus:ring-emerald-600"
                          />
                          <span>Beneficiario</span>
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          N.º de asegurado / beneficiario
                        </label>
                        <input
                          type="text"
                          value={insuranceNumber}
                          onChange={(e) => setInsuranceNumber(e.target.value)}
                          placeholder="Ej: 123456"
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          N.º carnet del asegurado
                        </label>
                        <input
                          type="text"
                          value={insuredCardNumber}
                          onChange={(e) => setInsuredCardNumber(e.target.value)}
                          placeholder="Ej: 4567890"
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Fecha de Nacimiento
                      </label>
                      <input
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900"
                      />
                    </div>

                    {affiliationType === 'beneficiary' && (
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Nombre completo del asegurado titular
                        </label>
                        <input
                          type="text"
                          value={insuredHolderName}
                          onChange={(e) => setInsuredHolderName(e.target.value)}
                          placeholder="Ej: Mario Canelas Fernandez"
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900"
                        />
                      </div>
                    )}

                  </div>
                )}
              </div>

              <div className="pt-3 flex items-center justify-end space-x-3 border-t border-slate-100 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center space-x-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-xs font-bold rounded-lg shadow-sm disabled:opacity-50 cursor-pointer"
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

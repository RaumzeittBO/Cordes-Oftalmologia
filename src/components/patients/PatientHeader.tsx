'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Plus, 
  Calendar, 
  Copy, 
  Edit3, 
  ShieldCheck, 
  CreditCard, 
  User,
  MoreVertical,
  Trash2
} from 'lucide-react';
import { Patient, ClinicalVisit } from '@/types';
import { formatPatientFullName, calculateAge, formatDateDisplay } from '@/lib/utils';
import { EditPatientModal } from './EditPatientModal';
import { DeletePatientModal } from './DeletePatientModal';

interface PatientHeaderProps {
  patient: Patient;
  lastVisit?: ClinicalVisit;
  visitsCount?: number;
  onPatientUpdated?: (updated: Patient) => void;
}

export const PatientHeader: React.FC<PatientHeaderProps> = ({ 
  patient: initialPatient, 
  lastVisit,
  visitsCount = 0,
  onPatientUpdated 
}) => {
  const [patient, setPatient] = useState<Patient>(initialPatient);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePatientUpdated = (updated: Patient) => {
    setPatient(updated);
    onPatientUpdated?.(updated);
  };

  const age = calculateAge(patient.birthDate);

  return (
    <>
      <div className="no-print bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        
        {/* Navigation Breadcrumb & Options Menu */}
        <div className="flex items-center justify-between text-xs sm:text-sm text-slate-500">
          <Link
            href="/"
            className="inline-flex items-center space-x-1 text-slate-600 hover:text-emerald-700 font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Volver a Pacientes</span>
          </Link>
          
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="inline-flex items-center space-x-1 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-100 px-2.5 py-1 rounded-md transition-colors font-medium border border-slate-200 cursor-pointer shrink-0"
              title="Opciones administrativas"
            >
              <MoreVertical className="w-3.5 h-3.5" />
              <span>Opciones</span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-xl border border-slate-200 z-30 py-1 divide-y divide-slate-100 animate-in fade-in zoom-in duration-100">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setIsEditModalOpen(true);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-emerald-800 flex items-center space-x-2 cursor-pointer"
                >
                  <Edit3 className="w-4 h-4 text-emerald-700" />
                  <span>Editar perfil</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setIsDeleteModalOpen(true);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center space-x-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                  <span>Eliminar paciente</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Patient Profile Card Header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-start space-x-3.5 sm:space-x-4 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-lg sm:text-xl shadow-inner shrink-0 mt-0.5">
              {patient.paternalSurname ? patient.paternalSurname.charAt(0).toUpperCase() : 'P'}
            </div>
            
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight break-words">
                  {formatPatientFullName(patient)}
                </h1>
                
                {patient.affiliationType && (
                  <span className={`text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 ${
                    patient.affiliationType === 'insured'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-blue-100 text-blue-800 border border-blue-300'
                  }`}>
                    {patient.affiliationType === 'insured' ? 'Asegurado' : 'Beneficiario'}
                  </span>
                )}

                {patient.isTestPatient && (
                  <span className="text-[10px] bg-amber-100 text-amber-800 border border-amber-300 font-bold px-2 py-0.5 rounded-full uppercase shrink-0">
                    Prueba
                  </span>
                )}
              </div>

              {/* Compact Administrative Details Bar */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 font-medium">
                {patient.insuranceNumber && (
                  <span className="flex items-center space-x-1 break-all">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span><strong className="text-slate-800">N.º {patient.affiliationType === 'beneficiary' ? 'beneficiario' : 'asegurado'}:</strong> {patient.insuranceNumber}</span>
                  </span>
                )}

                {patient.insuredCardNumber && (
                  <span className="flex items-center space-x-1 break-all">
                    <CreditCard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span><strong className="text-slate-800">N.º carnet:</strong> {patient.insuredCardNumber}</span>
                  </span>
                )}

                {patient.birthDate && (
                  <span className="flex items-center space-x-1 shrink-0">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      <strong className="text-slate-800">Nacimiento:</strong> {formatDateDisplay(patient.birthDate)}
                      {age !== null && ` (${age} a.)`}
                    </span>
                  </span>
                )}

                {patient.affiliationType === 'beneficiary' && patient.insuredHolderName && (
                  <span className="flex items-center space-x-1 text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 break-words">
                    <User className="w-3 h-3 text-blue-700 shrink-0" />
                    <span><strong>Titular:</strong> {patient.insuredHolderName}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 md:pt-0 shrink-0">
            {lastVisit && (
              <Link
                href={`/patients/${patient.id}/visits/new?copyFrom=${lastVisit.id}`}
                className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 font-semibold text-xs rounded-lg border border-slate-200 transition-colors cursor-pointer text-center"
                title="Crea una nueva evolución copiando la exploración y tratamiento de la última consulta"
              >
                <Copy className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>+ Nueva desde la última</span>
              </Link>
            )}

            <Link
              href={`/patients/${patient.id}/visits/new`}
              className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-semibold text-xs rounded-lg shadow-sm transition-colors cursor-pointer text-center"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>+ Nueva Evolución</span>
            </Link>
          </div>
        </div>

      </div>

      {/* Edit Patient Administrative Profile Modal */}
      <EditPatientModal
        patient={patient}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onPatientUpdated={handlePatientUpdated}
      />

      {/* Delete Patient & Cascade History Modal */}
      <DeletePatientModal
        patient={patient}
        visitsCount={visitsCount}
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
      />
    </>
  );
};

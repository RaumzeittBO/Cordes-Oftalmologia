'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Plus, 
  Calendar, 
  Copy, 
  Edit3, 
  ShieldCheck, 
  CreditCard, 
  User
} from 'lucide-react';
import { Patient, ClinicalVisit } from '@/types';
import { formatPatientFullName, calculateAge, formatDateDisplay } from '@/lib/utils';
import { EditPatientModal } from './EditPatientModal';

interface PatientHeaderProps {
  patient: Patient;
  lastVisit?: ClinicalVisit;
  onPatientUpdated?: (updated: Patient) => void;
}

export const PatientHeader: React.FC<PatientHeaderProps> = ({ 
  patient: initialPatient, 
  lastVisit,
  onPatientUpdated 
}) => {
  const [patient, setPatient] = useState<Patient>(initialPatient);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handlePatientUpdated = (updated: Patient) => {
    setPatient(updated);
    onPatientUpdated?.(updated);
  };

  const age = calculateAge(patient.birthDate);

  return (
    <>
      <div className="no-print bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between text-sm text-slate-500">
          <Link
            href="/"
            className="inline-flex items-center space-x-1 text-slate-600 hover:text-emerald-700 font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Pacientes</span>
          </Link>
          
          <button
            type="button"
            onClick={() => setIsEditModalOpen(true)}
            className="inline-flex items-center space-x-1.5 text-xs text-slate-600 hover:text-emerald-800 hover:bg-emerald-50 px-2.5 py-1 rounded-md transition-colors font-semibold border border-slate-200 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-emerald-700" />
            <span>Editar perfil</span>
          </button>
        </div>

        {/* Patient Profile Card Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="w-14 h-14 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xl shadow-inner shrink-0 mt-0.5">
              {patient.paternalSurname ? patient.paternalSurname.charAt(0).toUpperCase() : 'P'}
            </div>
            
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  {formatPatientFullName(patient)}
                </h1>
                
                {patient.affiliationType && (
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    patient.affiliationType === 'insured'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-blue-100 text-blue-800 border border-blue-300'
                  }`}>
                    {patient.affiliationType === 'insured' ? 'Asegurado' : 'Beneficiario'}
                  </span>
                )}

                {patient.isTestPatient && (
                  <span className="text-[10px] bg-amber-100 text-amber-800 border border-amber-300 font-bold px-2 py-0.5 rounded-full uppercase">
                    Prueba
                  </span>
                )}
              </div>

              {/* Compact Administrative Details Bar */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 font-medium">
                {patient.insuranceNumber && (
                  <span className="flex items-center space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                    <span><strong className="text-slate-800">N.º {patient.affiliationType === 'beneficiary' ? 'beneficiario' : 'asegurado'}:</strong> {patient.insuranceNumber}</span>
                  </span>
                )}

                {patient.insuredCardNumber && (
                  <span className="flex items-center space-x-1">
                    <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                    <span><strong className="text-slate-800">N.º carnet del asegurado:</strong> {patient.insuredCardNumber}</span>
                  </span>
                )}

                {patient.birthDate && (
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      <strong className="text-slate-800">Nacimiento:</strong> {formatDateDisplay(patient.birthDate)}
                      {age !== null && ` (${age} años)`}
                    </span>
                  </span>
                )}

                {patient.affiliationType === 'beneficiary' && patient.insuredHolderName && (
                  <span className="flex items-center space-x-1 text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    <User className="w-3 h-3 text-blue-700" />
                    <span><strong>Asegurado titular:</strong> {patient.insuredHolderName}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons: Main flow */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {lastVisit && (
              <Link
                href={`/patients/${patient.id}/visits/new?copyFrom=${lastVisit.id}`}
                className="inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 font-semibold text-xs rounded-lg border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                title="Crea una nueva evolución copiando la exploración y tratamiento de la última consulta"
              >
                <Copy className="w-4 h-4 text-emerald-700" />
                <span>+ Nueva desde la última</span>
              </Link>
            )}

            <Link
              href={`/patients/${patient.id}/visits/new`}
              className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-semibold text-xs rounded-lg shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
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
    </>
  );
};

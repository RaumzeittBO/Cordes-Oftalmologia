'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Calendar, Copy } from 'lucide-react';
import { Patient, ClinicalVisit } from '@/types';
import { formatPatientFullName } from '@/lib/utils';

interface PatientHeaderProps {
  patient: Patient;
  lastVisit?: ClinicalVisit;
}

export const PatientHeader: React.FC<PatientHeaderProps> = ({ patient, lastVisit }) => {
  return (
    <div className="no-print bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center space-x-2 text-sm text-slate-500 mb-1">
        <Link
          href="/"
          className="inline-flex items-center space-x-1 text-slate-600 hover:text-emerald-700 font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a Pacientes</span>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xl shadow-inner">
            {patient.paternalSurname ? patient.paternalSurname.charAt(0).toUpperCase() : 'P'}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {formatPatientFullName(patient)}
              </h1>
              {patient.isTestPatient && (
                <span className="text-[10px] bg-amber-100 text-amber-800 border border-amber-300 font-bold px-2 py-0.5 rounded-full uppercase">
                  Paciente de Prueba
                </span>
              )}
            </div>
            <div className="flex items-center space-x-4 text-xs text-slate-500 mt-1">
              <span className="flex items-center space-x-1">
                <span className="font-semibold text-slate-700">ID:</span>
                <span className="font-mono text-slate-500">{patient.id}</span>
              </span>
              <span className="flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>Alta: {patient.createdAt ? new Date(patient.createdAt).toLocaleDateString() : 'Hoy'}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
  );
};

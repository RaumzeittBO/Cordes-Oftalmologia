'use client';

import React from 'react';
import Link from 'next/link';
import { FileText, Edit, Printer, Calendar, Clock, Eye, CheckCircle2, FileEdit } from 'lucide-react';
import { ClinicalVisit, Patient } from '@/types';
import { formatDateDisplay } from '@/lib/utils';

interface VisitHistoryListProps {
  patient: Patient;
  visits: ClinicalVisit[];
  loading?: boolean;
}

export const VisitHistoryList: React.FC<VisitHistoryListProps> = ({ patient, visits, loading }) => {
  if (loading) {
    return (
      <div className="bg-white p-12 rounded-xl border border-slate-200 shadow-sm text-center text-slate-400">
        <div className="animate-spin w-8 h-8 border-3 border-blue-700 border-t-transparent rounded-full mx-auto mb-3" />
        <p>Cargando historial de consultas...</p>
      </div>
    );
  }

  if (visits.length === 0) {
    return (
      <div className="bg-white p-12 rounded-xl border border-slate-200 shadow-sm text-center text-slate-500 space-y-4">
        <FileText className="w-12 h-12 mx-auto text-slate-300" />
        <div>
          <h3 className="text-base font-semibold text-slate-800">Sin evoluciones clínicas</h3>
          <p className="text-sm text-slate-400 mt-1">
            Este paciente aún no tiene ninguna evolución registrada.
          </p>
        </div>
        <Link
          href={`/patients/${patient.id}/visits/new`}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
        >
          <span>Redactar primera evolución</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
          <FileText className="w-5 h-5 text-blue-700" />
          <span>Historial de Evoluciones ({visits.length})</span>
        </h2>
      </div>

      <div className="space-y-3">
        {visits.map((visit) => {
          const isDraft = visit.status === 'draft';
          return (
            <div
              key={visit.id}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:shadow-sm transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              {/* Left Content */}
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex items-center space-x-1.5 text-sm font-bold text-slate-900">
                    <Calendar className="w-4 h-4 text-blue-700" />
                    <span>{formatDateDisplay(visit.date)}</span>
                  </span>
                  {visit.time && (
                    <span className="flex items-center space-x-1 text-xs text-slate-500">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{visit.time}</span>
                    </span>
                  )}
                  <span
                    className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      isDraft
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {isDraft ? <FileEdit className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                    <span>{isDraft ? 'Borrador' : 'Finalizada'}</span>
                  </span>
                </div>

                {/* Reason for visit */}
                {visit.reasonForVisit && (
                  <p className="text-sm font-medium text-slate-800">
                    <span className="text-slate-500 font-normal">Motivo:</span> {visit.reasonForVisit}
                  </p>
                )}

                {/* Diagnoses chips */}
                {visit.diagnoses && visit.diagnoses.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {visit.diagnoses.map((diag, i) => (
                      <span
                        key={i}
                        className="inline-block bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md text-xs font-medium border border-slate-200"
                      >
                        {diag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                <Link
                  href={`/patients/${patient.id}/visits/${visit.id}/edit`}
                  className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Editar</span>
                </Link>
                <Link
                  href={`/patients/${patient.id}/visits/${visit.id}/print`}
                  className="flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-xs transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Imprimir</span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

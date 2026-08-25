'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  FileText, 
  Calendar, 
  Printer, 
  Edit3, 
  ChevronRight, 
  Loader2, 
  Clock,
  Eye
} from 'lucide-react';
import { ClinicalVisit, Patient } from '@/types';
import { formatDateDisplay } from '@/lib/utils';
import { PrintPreviewModal } from '@/components/print/PrintPreviewModal';

interface VisitHistoryListProps {
  patient: Patient;
  visits: ClinicalVisit[];
  loading?: boolean;
}

export const VisitHistoryList: React.FC<VisitHistoryListProps> = ({
  patient,
  visits,
  loading = false,
}) => {
  const [selectedVisitForPrint, setSelectedVisitForPrint] = useState<ClinicalVisit | null>(null);

  if (loading) {
    return (
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm text-center text-slate-400">
        <Loader2 className="w-8 h-8 mx-auto animate-spin mb-2 text-emerald-700" />
        <p className="text-sm">Cargando historial de consultas...</p>
      </div>
    );
  }

  if (visits.length === 0) {
    return (
      <div className="bg-white p-8 sm:p-12 rounded-xl border border-slate-200 shadow-sm text-center space-y-3">
        <FileText className="w-12 h-12 mx-auto text-slate-300" />
        <h3 className="text-base font-semibold text-slate-800">
          No hay evoluciones registradas para este paciente
        </h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Comienza redactando la primera evolución clínica para imprimirla sobre la hoja CORDES.
        </p>
        <Link
          href={`/patients/${patient.id}/visits/new`}
          className="inline-flex items-center space-x-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs rounded-lg shadow-sm transition-colors cursor-pointer"
        >
          <span>Redactar primera evolución</span>
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden space-y-0">
        
        {/* Header bar */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h3 className="text-xs sm:text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-emerald-700" />
            <span>Historial Clínico ({visits.length} consultas)</span>
          </h3>
        </div>

        {/* Responsive Visit Cards List */}
        <div className="divide-y divide-slate-100">
          {visits.map((visit) => (
            <div
              key={visit.id}
              className="p-4 sm:p-5 hover:bg-emerald-50/30 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3.5"
            >
              {/* Left Column: Date, Reason, Illness & Diagnoses */}
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm sm:text-base font-bold text-slate-900 flex items-center space-x-1.5">
                    <Calendar className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{formatDateDisplay(visit.date)}</span>
                  </span>

                  {visit.time && (
                    <span className="text-xs text-slate-400 flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{visit.time}</span>
                    </span>
                  )}

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      visit.status === 'final'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {visit.status === 'final' ? 'Finalizada' : 'Borrador'}
                  </span>
                </div>

                {visit.reasonForVisit && (
                  <p className="text-xs sm:text-sm text-slate-700 break-words">
                    <strong className="text-slate-900">Motivo:</strong> {visit.reasonForVisit}
                  </p>
                )}

                {visit.diagnoses && visit.diagnoses.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                    {visit.diagnoses.map((diag, i) => (
                      <span
                        key={i}
                        className="text-[11px] bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded-md border border-slate-200 break-words"
                      >
                        {diag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Actions */}
              <div className="flex items-center gap-2 pt-2 md:pt-0 shrink-0 self-end md:self-center">
                <Link
                  href={`/patients/${patient.id}/visits/${visit.id}/edit`}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 rounded-lg transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Editar</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setSelectedVisitForPrint(visit)}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Imprimir</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Print Preview Modal */}
      {selectedVisitForPrint && (
        <PrintPreviewModal
          isOpen={Boolean(selectedVisitForPrint)}
          onClose={() => setSelectedVisitForPrint(null)}
          visit={selectedVisitForPrint}
        />
      )}
    </>
  );
};

'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Patient, ClinicalVisit, PrintCalibration } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { getPatientById } from '@/services/patients';
import { getVisitById } from '@/services/visits';
import { PrintAnverso } from '@/components/print/PrintAnverso';
import { PrintReverso } from '@/components/print/PrintReverso';
import { PrintCalibrationModal } from '@/components/print/PrintCalibrationModal';
import { PrintOverflowWarning } from '@/components/print/PrintOverflowWarning';
import { calculatePrintOverflow } from '@/services/print-engine';
import { getStoredCalibration } from '@/lib/print-calibration';
import { 
  Printer, 
  ArrowLeft, 
  Sliders, 
  HelpCircle, 
  Info, 
  Loader2,
  RotateCw
} from 'lucide-react';
import { formatPatientFullName } from '@/lib/utils';

export default function PrintVisitPage() {
  const params = useParams();
  const router = useRouter();
  const patientId = params?.id as string;
  const visitId = params?.visitId as string;

  const { profile } = useAuth();
  const isSupport = profile?.role === 'support';

  const [patient, setPatient] = useState<Patient | null>(null);
  const [visit, setVisit] = useState<ClinicalVisit | null>(null);
  const [loading, setLoading] = useState(true);

  const [printMode, setPrintMode] = useState<'anverso' | 'reverso'>('anverso');
  const [showBackground, setShowBackground] = useState(false);
  const [calibration, setCalibration] = useState<PrintCalibration>(getStoredCalibration());
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    if (!patientId || !visitId) return;

    Promise.all([getPatientById(patientId), getVisitById(patientId, visitId)])
      .then(([p, v]) => {
        if (!p || !v) {
          router.push(`/patients/${patientId}`);
          return;
        }
        setPatient(p);
        setVisit(v);
      })
      .finally(() => setLoading(false));
  }, [patientId, visitId, router]);

  if (loading || !patient || !visit) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-400 space-y-3">
        <Loader2 className="w-8 h-8 text-emerald-700 animate-spin" />
        <p className="text-sm font-medium">Cargando formato de impresión...</p>
      </div>
    );
  }

  const overflow = calculatePrintOverflow(visit, printMode);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      
      {/* Top Action Bar (Hidden in Print) */}
      <div className="no-print bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Link
            href={`/patients/${patient.id}`}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title="Volver al historial"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase block">
              Imprimir Evolución de {formatPatientFullName(patient)}
            </span>
            <span className="text-base font-bold text-slate-900 block">
              Consulta del {visit.date} {visit.time ? `(${visit.time})` : ''}
            </span>
          </div>
        </div>

        {/* Cara a Imprimir Selector */}
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold text-slate-600 hidden sm:inline">
            Cara a imprimir:
          </span>
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setPrintMode('anverso')}
              className={`px-4 py-2 text-xs font-bold rounded-md transition-all cursor-pointer ${
                printMode === 'anverso'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ANVERSO
            </button>
            <button
              type="button"
              onClick={() => setPrintMode('reverso')}
              className={`px-4 py-2 text-xs font-bold rounded-md transition-all cursor-pointer ${
                printMode === 'reverso'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              REVERSO
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setShowHelp(!showHelp)}
            className="p-2 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
            title="Instrucciones de configuración de impresora"
          >
            <HelpCircle className="w-5 h-5" />
          </button>

          {isSupport && (
            <button
              type="button"
              onClick={() => setIsCalibrating(true)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <Sliders className="w-4 h-4 text-purple-700" />
              <span>Calibrar (mm)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center space-x-2 px-6 py-2 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-bold text-sm rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir {printMode.toUpperCase()}</span>
          </button>
        </div>
      </div>

      {/* Clear Reverso Face Orientation Reminder */}
      {printMode === 'reverso' && (
        <div className="no-print p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-center space-x-2.5 font-medium animate-in fade-in duration-150">
          <RotateCw className="w-4 h-4 text-blue-700 shrink-0" />
          <span>Coloque la hoja física con el reverso orientado para impresión en la bandeja de la impresora.</span>
        </div>
      )}

      {/* Overflow Banner */}
      <PrintOverflowWarning
        overflow={overflow}
        currentMode={printMode}
        onSwitchMode={(m) => setPrintMode(m)}
      />

      {/* Guidance Info Banner */}
      {showHelp && (
        <div className="no-print p-4 bg-emerald-50/90 border border-emerald-200 rounded-xl text-xs text-emerald-950 space-y-2 animate-in fade-in duration-150">
          <div className="flex items-center justify-between font-bold text-sm">
            <span className="flex items-center space-x-1.5">
              <Info className="w-4 h-4 text-emerald-700" />
              <span>Ajustes recomendados en la ventana de impresión:</span>
            </span>
            <button
              onClick={() => setShowHelp(false)}
              className="text-emerald-700 hover:text-emerald-900 font-bold"
            >
              &times;
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pt-1 font-medium">
            <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
              <span className="text-slate-500 block text-[10px] uppercase">Papel</span>
              <span className="font-bold text-slate-900">Folio 8.5 × 13 pulg.</span>
            </div>
            <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
              <span className="text-slate-500 block text-[10px] uppercase">Escala</span>
              <span className="font-bold text-slate-900">100 %</span>
            </div>
            <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
              <span className="text-slate-500 block text-[10px] uppercase">Márgenes</span>
              <span className="font-bold text-slate-900">Ninguno</span>
            </div>
            <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
              <span className="text-slate-500 block text-[10px] uppercase">Encabezados</span>
              <span className="font-bold text-slate-900">Desactivados</span>
            </div>
          </div>
        </div>
      )}

      {/* Guide Toggle */}
      <div className="no-print flex items-center justify-between px-2 text-xs text-slate-600">
        <label className="inline-flex items-center space-x-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showBackground}
            onChange={(e) => setShowBackground(e.target.checked)}
            className="rounded text-emerald-700 focus:ring-emerald-600 w-4 h-4 border-slate-300"
          />
          <span className="font-medium text-slate-700">
            Mostrar fondo de guía preimpreso en pantalla (no saldrá en la impresión física)
          </span>
        </label>
        {isSupport && (
          <span className="text-slate-400 font-mono text-[11px]">
            Calibración: X={calibration[printMode].offsetXmm}mm, Y={calibration[printMode].offsetYmm}mm
          </span>
        )}
      </div>

      {/* Sheet Canvas Preview Container */}
      <div className="flex justify-center p-4 sm:p-8 bg-slate-200/70 rounded-2xl border border-slate-300 shadow-inner overflow-x-auto print:p-0 print:bg-white print:border-none print:shadow-none print:rounded-none">
        <div className="bg-white shadow-2xl print:shadow-none rounded-xs border border-slate-300 print:border-none">
          {printMode === 'anverso' ? (
            <PrintAnverso
              visit={visit}
              calibration={calibration}
              showBackground={showBackground}
            />
          ) : (
            <PrintReverso
              visit={visit}
              calibration={calibration}
              showBackground={showBackground}
            />
          )}
        </div>
      </div>

      {/* Calibration Submodal */}
      {isSupport && (
        <PrintCalibrationModal
          isOpen={isCalibrating}
          onClose={() => setIsCalibrating(false)}
          onCalibrationChanged={(newCal) => setCalibration(newCal)}
        />
      )}
    </div>
  );
}

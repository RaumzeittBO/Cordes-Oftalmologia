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
  RotateCw,
  ZoomIn,
  ZoomOut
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
  const [zoomScale, setZoomScale] = useState<number>(0.55);

  useEffect(() => {
    if (!patientId || !visitId) return;

    if (typeof window !== 'undefined') {
      const w = window.innerWidth;
      if (w < 480) setZoomScale(0.38);
      else if (w < 768) setZoomScale(0.55);
      else if (w < 1024) setZoomScale(0.75);
      else setZoomScale(0.95);
    }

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
      <div className="no-print bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3 min-w-0">
          <Link
            href={`/patients/${patient.id}`}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
            title="Volver al historial"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="min-w-0">
            <span className="text-xs font-semibold text-slate-500 uppercase block truncate">
              {formatPatientFullName(patient)}
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-900 block truncate">
              Consulta del {visit.date} {visit.time ? `(${visit.time})` : ''}
            </span>
          </div>
        </div>

        {/* Cara a Imprimir Selector */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setPrintMode('anverso')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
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
              className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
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
              className="hidden sm:inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <Sliders className="w-4 h-4 text-purple-700" />
              <span>Calibrar</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center space-x-2 px-5 py-2 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-bold text-xs sm:text-sm rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir</span>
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
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-medium text-[11px]">
            <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
              <span className="text-slate-500 block text-[9px] uppercase">Papel</span>
              <span className="font-bold text-slate-900">Folio 8.5 × 13"</span>
            </div>
            <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
              <span className="text-slate-500 block text-[9px] uppercase">Escala</span>
              <span className="font-bold text-slate-900">100 % (Real)</span>
            </div>
            <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
              <span className="text-slate-500 block text-[9px] uppercase">Márgenes</span>
              <span className="font-bold text-slate-900">Ninguno</span>
            </div>
            <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
              <span className="text-slate-500 block text-[9px] uppercase">Encabezados</span>
              <span className="font-bold text-slate-900">Desactivados</span>
            </div>
          </div>
        </div>
      )}

      {/* View Zoom Options */}
      <div className="no-print flex flex-wrap items-center justify-between px-2 text-xs text-slate-600 gap-2">
        <label className="inline-flex items-center space-x-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showBackground}
            onChange={(e) => setShowBackground(e.target.checked)}
            className="rounded text-emerald-700 focus:ring-emerald-600 w-4 h-4 border-slate-300"
          />
          <span className="font-medium text-slate-700 text-xs">
            Mostrar fondo de guía preimpreso en pantalla
          </span>
        </label>

        {/* Visual Zoom Controls */}
        <div className="flex items-center space-x-1.5 bg-white px-2 py-1 rounded-lg border border-slate-200">
          <span className="text-[10px] text-slate-500 font-bold uppercase hidden xs:inline">Vista:</span>
          <button
            type="button"
            onClick={() => setZoomScale(Math.max(0.25, zoomScale - 0.1))}
            className="p-1 text-slate-600 hover:text-emerald-700 cursor-pointer"
            title="Reducir zoom visual"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono font-bold text-slate-700 w-10 text-center">
            {Math.round(zoomScale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoomScale(Math.min(1.2, zoomScale + 0.1))}
            className="p-1 text-slate-600 hover:text-emerald-700 cursor-pointer"
            title="Aumentar zoom visual"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Sheet Canvas Preview Container */}
      <div className="flex justify-center p-2 sm:p-6 bg-slate-200/70 rounded-2xl border border-slate-300 shadow-inner overflow-auto print:p-0 print:bg-white print:border-none print:shadow-none print:rounded-none min-w-0">
        <div 
          className="print-preview-viewport origin-top transition-transform duration-100 bg-white shadow-2xl print:shadow-none rounded-xs border border-slate-300 print:border-none print:transform-none"
          style={{
            transform: `scale(${zoomScale})`,
            transformOrigin: 'top center',
            marginBottom: `${(1 - zoomScale) * -600}px`,
          }}
        >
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

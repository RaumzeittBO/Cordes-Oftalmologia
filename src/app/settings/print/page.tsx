'use client';

import React, { useState, useEffect } from 'react';
import { 
  Printer, 
  Sliders, 
  RotateCcw, 
  CheckCircle2,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { PrintCalibration, ClinicalVisit } from '@/types';
import { getStoredCalibration, saveCalibration, DEFAULT_CALIBRATION } from '@/lib/print-calibration';
import { PrintAnverso } from '@/components/print/PrintAnverso';
import { PrintReverso } from '@/components/print/PrintReverso';
import { getTodayDateString } from '@/lib/utils';

export default function CalibrationSettingsPage() {
  const [calibration, setCalibration] = useState<PrintCalibration>(DEFAULT_CALIBRATION);
  const [activeSide, setActiveSide] = useState<'anverso' | 'reverso'>('anverso');
  const [showBackground, setShowBackground] = useState(true);
  const [savedMsg, setSavedMsg] = useState(false);
  const [zoomScale, setZoomScale] = useState<number>(0.55);

  useEffect(() => {
    setCalibration(getStoredCalibration());
    if (typeof window !== 'undefined') {
      const w = window.innerWidth;
      if (w < 480) setZoomScale(0.38);
      else if (w < 768) setZoomScale(0.55);
      else if (w < 1024) setZoomScale(0.75);
      else setZoomScale(0.95);
    }
  }, []);

  const adjust = (
    side: 'anverso' | 'reverso',
    axis: 'offsetXmm' | 'offsetYmm',
    delta: number
  ) => {
    const current = calibration[side][axis];
    const updated = {
      ...calibration,
      [side]: {
        ...calibration[side],
        [axis]: Math.round((current + delta) * 10) / 10,
      },
    };
    setCalibration(updated);
    saveCalibration(updated);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  const handleReset = () => {
    setCalibration(DEFAULT_CALIBRATION);
    saveCalibration(DEFAULT_CALIBRATION);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  // Sample mock visit for calibration testing
  const sampleVisit: ClinicalVisit = {
    id: 'calib-test',
    patientId: 'calib-pat',
    date: getTodayDateString(),
    time: '10:30',
    reasonForVisit: 'CONTROL Y PRUEBA DE ALINEACIÓN',
    currentIllness: 'Paciente acude para calibración de hoja preimpresa CORDES.',
    history: {
      pathological: 'Niega',
      ocular: 'Niega',
      family: 'Niega',
    },
    visualAcuity: {
      uncorrected: { od: '20', oi: '20' },
      corrected: { od: '20', oi: '20' },
    },
    refraction: {
      od: { acuity: '20', sphere: '+1.00', cylinder: '-0.50', axis: '155' },
      oi: { acuity: '20', sphere: '+1.00', cylinder: '-0.50', axis: '175' },
      add: '1.50',
      toleranceNote: 'Tolera bien, no marea.',
    },
    biomicroscopy: {
      od: 'Córnea clara, cámara formada, reflejo pupilar positivo, cristalino claro.',
      oi: 'Córnea clara, cámara formada, reflejo pupilar positivo, cristalino claro.',
    },
    iop: { od: '14', oi: '15' },
    fundus: {
      od: 'Papila bordes netos, excavación 0,3. Mácula acorde a la edad. Retina aplicada.',
      oi: 'Papila bordes netos, excavación 0,3. Mácula acorde a la edad. Retina aplicada.',
    },
    diagnoses: ['Hipermetropía', 'Astigmatismo'],
    treatments: [
      {
        id: 'c-t1',
        code1: 'S',
        code2: '1',
        code3: '18',
        name: 'Lagrimas artif. Sol. Oft.',
        indication: '1 gota c/4 hs',
        eye: 'AO',
        days: '30 días',
        route: 'oftálmica',
      },
    ],
    additionalTreatmentInstructions: ['Control según evolución'],
    status: 'final',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="no-print bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 text-purple-700 rounded-xl flex items-center justify-center font-bold shrink-0">
              <Sliders className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Calibración de Impresión (Estación)
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Ajuste milimétrico (X/Y) por cada impresora física de la doctora
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center space-x-2 px-4 sm:px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Hoja de Prueba</span>
            </button>
          </div>
        </div>

        {savedMsg && (
          <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-lg border border-emerald-200 flex items-center space-x-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Calibración guardada localmente en este navegador.</span>
          </div>
        )}

        {/* Tab & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveSide('anverso')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                activeSide === 'anverso'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Calibrar ANVERSO
            </button>
            <button
              type="button"
              onClick={() => setActiveSide('reverso')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                activeSide === 'reverso'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Calibrar REVERSO
            </button>
          </div>

          <label className="inline-flex items-center space-x-2 cursor-pointer select-none text-xs text-slate-700 font-medium">
            <input
              type="checkbox"
              checked={showBackground}
              onChange={(e) => setShowBackground(e.target.checked)}
              className="rounded text-emerald-700 focus:ring-emerald-600 w-4 h-4 border-slate-300"
            />
            <span>Mostrar plantilla física como fondo</span>
          </label>
        </div>
      </div>

      {/* Control Box */}
      <div className="no-print bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-xs sm:text-sm font-bold text-slate-900 uppercase">
            Ajustes para {activeSide.toUpperCase()}
          </span>
          <span className="text-xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-md self-start sm:self-auto">
            Offset X: {calibration[activeSide].offsetXmm > 0 ? `+${calibration[activeSide].offsetXmm}` : calibration[activeSide].offsetXmm} mm | Offset Y: {calibration[activeSide].offsetYmm > 0 ? `+${calibration[activeSide].offsetYmm}` : calibration[activeSide].offsetYmm} mm
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {/* Eje X */}
          <div className="p-3.5 sm:p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">
              Desplazamiento Horizontal (Eje X)
            </label>
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => adjust(activeSide, 'offsetXmm', -1)}
                className="flex-1 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                -1 mm (←)
              </button>
              <button
                onClick={() => adjust(activeSide, 'offsetXmm', -0.5)}
                className="flex-1 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                -0.5 mm
              </button>
              <button
                onClick={() => adjust(activeSide, 'offsetXmm', 0.5)}
                className="flex-1 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                +0.5 mm
              </button>
              <button
                onClick={() => adjust(activeSide, 'offsetXmm', 1)}
                className="flex-1 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                +1 mm (→)
              </button>
            </div>
          </div>

          {/* Eje Y */}
          <div className="p-3.5 sm:p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">
              Desplazamiento Vertical (Eje Y)
            </label>
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => adjust(activeSide, 'offsetYmm', -1)}
                className="flex-1 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                -1 mm (↑)
              </button>
              <button
                onClick={() => adjust(activeSide, 'offsetYmm', -0.5)}
                className="flex-1 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                -0.5 mm
              </button>
              <button
                onClick={() => adjust(activeSide, 'offsetYmm', 0.5)}
                className="flex-1 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                +0.5 mm
              </button>
              <button
                onClick={() => adjust(activeSide, 'offsetYmm', 1)}
                className="flex-1 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                +1 mm (↓)
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          {/* Zoom controls */}
          <div className="flex items-center space-x-1.5 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200">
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

          <button
            onClick={handleReset}
            className="flex items-center space-x-1 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restablecer a 0 mm</span>
          </button>
        </div>
      </div>

      {/* Canvas View Container */}
      <div className="flex justify-center p-2 sm:p-6 bg-slate-200/70 rounded-2xl border border-slate-300 shadow-inner overflow-auto print:p-0 print:bg-white print:border-none print:shadow-none print:rounded-none min-w-0">
        <div 
          className="print-preview-viewport origin-top transition-transform duration-100 bg-white shadow-2xl print:shadow-none rounded-xs border border-slate-300 print:border-none print:transform-none"
          style={{
            transform: `scale(${zoomScale})`,
            transformOrigin: 'top center',
            marginBottom: `${(1 - zoomScale) * -600}px`,
          }}
        >
          {activeSide === 'anverso' ? (
            <PrintAnverso
              visit={sampleVisit}
              calibration={calibration}
              showBackground={showBackground}
            />
          ) : (
            <PrintReverso
              visit={sampleVisit}
              calibration={calibration}
              showBackground={showBackground}
            />
          )}
        </div>
      </div>

    </div>
  );
}

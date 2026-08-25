'use client';

import React, { useState, useEffect } from 'react';
import { 
  Printer, 
  Sliders, 
  RotateCcw, 
  Check, 
  ArrowUp, 
  ArrowDown, 
  ArrowLeft, 
  ArrowRight, 
  HelpCircle, 
  Info,
  CheckCircle2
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

  useEffect(() => {
    setCalibration(getStoredCalibration());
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
      <div className="no-print bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center font-bold">
              <Sliders className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Calibración de Impresión de la Estación
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Ajuste milimétrico (X/Y) por cada impresora física de la doctora
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-lg shadow-sm transition-colors cursor-pointer"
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
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveSide('anverso')}
              className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
                activeSide === 'anverso'
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Calibrar ANVERSO
            </button>
            <button
              type="button"
              onClick={() => setActiveSide('reverso')}
              className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
                activeSide === 'reverso'
                  ? 'bg-blue-700 text-white shadow-xs'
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
              className="rounded text-blue-700 focus:ring-blue-600 w-4 h-4 border-slate-300"
            />
            <span>Mostrar plantilla física como fondo en pantalla</span>
          </label>
        </div>
      </div>

      {/* Control Box */}
      <div className="no-print bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-slate-900 uppercase">
            Ajustes para {activeSide.toUpperCase()}
          </span>
          <span className="text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-md">
            Offset X: {calibration[activeSide].offsetXmm > 0 ? `+${calibration[activeSide].offsetXmm}` : calibration[activeSide].offsetXmm} mm | Offset Y: {calibration[activeSide].offsetYmm > 0 ? `+${calibration[activeSide].offsetYmm}` : calibration[activeSide].offsetYmm} mm
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Eje X */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">
              Desplazamiento Horizontal (Eje X)
            </label>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => adjust(activeSide, 'offsetXmm', -1)}
                className="flex-1 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100"
              >
                -1 mm (← Izq)
              </button>
              <button
                onClick={() => adjust(activeSide, 'offsetXmm', -0.5)}
                className="flex-1 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100"
              >
                -0.5 mm
              </button>
              <button
                onClick={() => adjust(activeSide, 'offsetXmm', 0.5)}
                className="flex-1 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100"
              >
                +0.5 mm
              </button>
              <button
                onClick={() => adjust(activeSide, 'offsetXmm', 1)}
                className="flex-1 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100"
              >
                +1 mm (Der →)
              </button>
            </div>
          </div>

          {/* Eje Y */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">
              Desplazamiento Vertical (Eje Y)
            </label>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => adjust(activeSide, 'offsetYmm', -1)}
                className="flex-1 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100"
              >
                -1 mm (↑ Arriba)
              </button>
              <button
                onClick={() => adjust(activeSide, 'offsetYmm', -0.5)}
                className="flex-1 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100"
              >
                -0.5 mm
              </button>
              <button
                onClick={() => adjust(activeSide, 'offsetYmm', 0.5)}
                className="flex-1 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100"
              >
                +0.5 mm
              </button>
              <button
                onClick={() => adjust(activeSide, 'offsetYmm', 1)}
                className="flex-1 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100"
              >
                +1 mm (↓ Abajo)
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleReset}
            className="flex items-center space-x-1 px-4 py-2 text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restablecer ambos a 0 mm</span>
          </button>
        </div>
      </div>

      {/* Canvas View */}
      <div className="flex justify-center p-4 sm:p-8 bg-slate-200/70 rounded-2xl border border-slate-300 shadow-inner overflow-x-auto print:p-0 print:bg-white print:border-none print:shadow-none print:rounded-none">
        <div className="bg-white shadow-2xl print:shadow-none rounded-xs border border-slate-300 print:border-none">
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

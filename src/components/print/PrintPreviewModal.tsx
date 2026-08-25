'use client';

import React, { useState, useEffect } from 'react';
import { 
  Printer, 
  X, 
  Sliders, 
  Info, 
  HelpCircle,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Maximize2
} from 'lucide-react';
import { ClinicalVisit, PrintCalibration } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { PrintAnverso } from './PrintAnverso';
import { PrintReverso } from './PrintReverso';
import { PrintCalibrationModal } from './PrintCalibrationModal';
import { PrintOverflowWarning } from './PrintOverflowWarning';
import { calculatePrintOverflow } from '@/services/print-engine';
import { getStoredCalibration } from '@/lib/print-calibration';

interface PrintPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  visit: ClinicalVisit;
  initialMode?: 'anverso' | 'reverso';
}

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  isOpen,
  onClose,
  visit,
  initialMode = 'anverso',
}) => {
  const { profile } = useAuth();
  const isSupport = profile?.role === 'support';

  const [printMode, setPrintMode] = useState<'anverso' | 'reverso'>(initialMode);
  const [showBackground, setShowBackground] = useState(false);
  const [calibration, setCalibration] = useState<PrintCalibration>(getStoredCalibration());
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [zoomScale, setZoomScale] = useState<number>(0.55); // Default scaled for mobile & tablet preview

  useEffect(() => {
    if (isOpen) {
      setCalibration(getStoredCalibration());
      setPrintMode(initialMode);
      // Auto adjust zoom based on screen width
      if (typeof window !== 'undefined') {
        const w = window.innerWidth;
        if (w < 480) setZoomScale(0.38);
        else if (w < 768) setZoomScale(0.55);
        else if (w < 1024) setZoomScale(0.75);
        else setZoomScale(0.95);
      }
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const overflow = calculatePrintOverflow(visit, printMode);

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print:p-0 print:bg-white print:static print:inset-auto">
        <div className="bg-slate-100 rounded-2xl shadow-2xl w-full max-w-5xl overflow-hidden border border-slate-700/30 flex flex-col max-h-[96dvh] print:max-h-none print:border-none print:shadow-none print:w-auto print:bg-white">
          
          {/* Top Modal Controls Header (Hidden in Print) */}
          <div className="no-print bg-white px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
                <Printer className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                  Impresión Física CORDES
                </h3>
                <p className="text-[11px] text-slate-500 font-medium hidden xs:block">
                  Folio (8.5 × 13") • Calibración milimétrica
                </p>
              </div>
            </div>

            {/* Cara Selector Tabs */}
            <div className="flex items-center space-x-1.5">
              <div className="flex items-center bg-slate-100 p-0.5 sm:p-1 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setPrintMode('anverso')}
                  className={`px-3 sm:px-4 py-1 sm:py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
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
                  className={`px-3 sm:px-4 py-1 sm:py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                    printMode === 'reverso'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  REVERSO
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={() => setShowHelp(!showHelp)}
                className="p-1.5 sm:p-2 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                title="Instrucciones de configuración de la impresora"
              >
                <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Support Calibration Button */}
              {isSupport && (
                <button
                  type="button"
                  onClick={() => setIsCalibrating(true)}
                  className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  <Sliders className="w-4 h-4 text-purple-700" />
                  <span>Calibrar</span>
                </button>
              )}

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center space-x-1.5 px-3.5 sm:px-5 py-1.5 sm:py-2 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-bold text-xs sm:text-sm rounded-lg shadow-sm transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir</span>
              </button>
              
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 sm:p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Guidance Banner / Alerts (Hidden in Print) */}
          <div className="no-print px-4 sm:px-6 pt-2.5 space-y-2.5 shrink-0">
            
            {/* Clear Reverso Face Orientation Reminder */}
            {printMode === 'reverso' && (
              <div className="p-2.5 sm:p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-center space-x-2.5 font-medium animate-in fade-in duration-150">
                <RotateCw className="w-4 h-4 text-blue-700 shrink-0" />
                <span>Coloque la hoja física con el reverso orientado para impresión en la bandeja de la impresora.</span>
              </div>
            )}

            {/* Overflow Warning */}
            <PrintOverflowWarning
              overflow={overflow}
              currentMode={printMode}
              onSwitchMode={(mode) => setPrintMode(mode)}
            />

            {/* Help instructions box */}
            {showHelp && (
              <div className="p-3.5 bg-emerald-50/90 border border-emerald-200 rounded-xl text-xs text-emerald-950 space-y-2 animate-in fade-in duration-150">
                <div className="flex items-center justify-between font-bold text-xs sm:text-sm">
                  <span className="flex items-center space-x-1.5">
                    <Info className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Configuración en el Diálogo de Impresión:</span>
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
                    <span className="font-bold text-slate-900">Folio (8.5 × 13")</span>
                  </div>
                  <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
                    <span className="text-slate-500 block text-[9px] uppercase">Escala</span>
                    <span className="font-bold text-slate-900">100% (Real)</span>
                  </div>
                  <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
                    <span className="text-slate-500 block text-[9px] uppercase">Márgenes</span>
                    <span className="font-bold text-slate-900">Ninguno (0)</span>
                  </div>
                  <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
                    <span className="text-slate-500 block text-[9px] uppercase">Encabezados</span>
                    <span className="font-bold text-slate-900">Desactivados</span>
                  </div>
                </div>
              </div>
            )}

            {/* View options & Zoom bar */}
            <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 gap-2 py-0.5">
              <label className="inline-flex items-center space-x-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showBackground}
                  onChange={(e) => setShowBackground(e.target.checked)}
                  className="rounded text-emerald-700 focus:ring-emerald-600 w-3.5 h-3.5 border-slate-300"
                />
                <span className="text-[11px] sm:text-xs font-medium text-slate-700">
                  Mostrar fondo de guía preimpreso en pantalla
                </span>
              </label>

              {/* Visual Zoom Controls for Screen Preview */}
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
                <button
                  type="button"
                  onClick={() => setZoomScale(1.0)}
                  className="px-1.5 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 rounded cursor-pointer"
                  title="Tamaño 100%"
                >
                  1:1
                </button>
              </div>
            </div>
          </div>

          {/* Sheet Preview Container (Visual Zoom Scaling on Screen, 100% Real on Print) */}
          <div className="flex-1 overflow-auto p-2 sm:p-6 flex justify-center bg-slate-300/70 print:p-0 print:bg-white print:overflow-visible min-w-0">
            <div 
              className="print-preview-viewport origin-top transition-transform duration-100 shadow-2xl print:shadow-none bg-white rounded-xs border border-slate-300 print:border-none print:transform-none"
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

        </div>
      </div>

      {/* Calibration Sub-Modal */}
      {isSupport && (
        <PrintCalibrationModal
          isOpen={isCalibrating}
          onClose={() => setIsCalibrating(false)}
          onCalibrationChanged={(newCal) => setCalibration(newCal)}
        />
      )}
    </>
  );
};

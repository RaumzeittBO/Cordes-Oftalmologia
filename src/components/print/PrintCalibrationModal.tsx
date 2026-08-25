'use client';

import React, { useState, useEffect } from 'react';
import { Sliders, Check, RotateCcw, X } from 'lucide-react';
import { PrintCalibration } from '@/types';
import { getStoredCalibration, saveCalibration, DEFAULT_CALIBRATION } from '@/lib/print-calibration';

interface PrintCalibrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCalibrationChanged?: (calibration: PrintCalibration) => void;
}

export const PrintCalibrationModal: React.FC<PrintCalibrationModalProps> = ({
  isOpen,
  onClose,
  onCalibrationChanged,
}) => {
  const [calibration, setCalibration] = useState<PrintCalibration>(DEFAULT_CALIBRATION);

  useEffect(() => {
    if (isOpen) {
      setCalibration(getStoredCalibration());
    }
  }, [isOpen]);

  if (!isOpen) return null;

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
    onCalibrationChanged?.(updated);
  };

  const handleReset = () => {
    setCalibration(DEFAULT_CALIBRATION);
    saveCalibration(DEFAULT_CALIBRATION);
    onCalibrationChanged?.(DEFAULT_CALIBRATION);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-4 sm:p-6 space-y-4 border border-slate-100 animate-in fade-in zoom-in duration-150 max-h-[92dvh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
          <div className="flex items-center space-x-2">
            <Sliders className="w-5 h-5 text-emerald-700" />
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Calibración de Impresión (Local)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-xl font-bold p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-500">
          Ajusta milimétricamente la posición del texto para compensar el arrastre del papel de tu impresora.
        </p>

        <div className="space-y-4 overflow-y-auto flex-1 pr-1">
          
          {/* ANVERSO */}
          <div className="p-3.5 sm:p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-800 uppercase bg-emerald-100 px-2.5 py-0.5 rounded">
                ANVERSO
              </span>
              <span className="text-xs font-mono font-bold text-slate-700">
                X: {calibration.anverso.offsetXmm > 0 ? `+${calibration.anverso.offsetXmm}` : calibration.anverso.offsetXmm}mm | Y: {calibration.anverso.offsetYmm > 0 ? `+${calibration.anverso.offsetYmm}` : calibration.anverso.offsetYmm}mm
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Eje X */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 block">
                  Horizontal (X)
                </label>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => adjust('anverso', 'offsetXmm', -1)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    -1
                  </button>
                  <button
                    onClick={() => adjust('anverso', 'offsetXmm', -0.5)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    -0.5
                  </button>
                  <button
                    onClick={() => adjust('anverso', 'offsetXmm', 0.5)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    +0.5
                  </button>
                  <button
                    onClick={() => adjust('anverso', 'offsetXmm', 1)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    +1
                  </button>
                </div>
              </div>

              {/* Eje Y */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 block">
                  Vertical (Y)
                </label>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => adjust('anverso', 'offsetYmm', -1)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    -1
                  </button>
                  <button
                    onClick={() => adjust('anverso', 'offsetYmm', -0.5)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    -0.5
                  </button>
                  <button
                    onClick={() => adjust('anverso', 'offsetYmm', 0.5)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    +0.5
                  </button>
                  <button
                    onClick={() => adjust('anverso', 'offsetYmm', 1)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    +1
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* REVERSO */}
          <div className="p-3.5 sm:p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-800 uppercase bg-emerald-100 px-2.5 py-0.5 rounded">
                REVERSO
              </span>
              <span className="text-xs font-mono font-bold text-slate-700">
                X: {calibration.reverso.offsetXmm > 0 ? `+${calibration.reverso.offsetXmm}` : calibration.reverso.offsetXmm}mm | Y: {calibration.reverso.offsetYmm > 0 ? `+${calibration.reverso.offsetYmm}` : calibration.reverso.offsetYmm}mm
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Eje X */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 block">
                  Horizontal (X)
                </label>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => adjust('reverso', 'offsetXmm', -1)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    -1
                  </button>
                  <button
                    onClick={() => adjust('reverso', 'offsetXmm', -0.5)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    -0.5
                  </button>
                  <button
                    onClick={() => adjust('reverso', 'offsetXmm', 0.5)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    +0.5
                  </button>
                  <button
                    onClick={() => adjust('reverso', 'offsetXmm', 1)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    +1
                  </button>
                </div>
              </div>

              {/* Eje Y */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 block">
                  Vertical (Y)
                </label>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => adjust('reverso', 'offsetYmm', -1)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    -1
                  </button>
                  <button
                    onClick={() => adjust('reverso', 'offsetYmm', -0.5)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    -0.5
                  </button>
                  <button
                    onClick={() => adjust('reverso', 'offsetYmm', 0.5)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    +0.5
                  </button>
                  <button
                    onClick={() => adjust('reverso', 'offsetYmm', 1)}
                    className="flex-1 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    +1
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 shrink-0">
          <button
            onClick={handleReset}
            className="flex items-center space-x-1 px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restablecer (0 mm)</span>
          </button>
          <button
            onClick={onClose}
            className="flex items-center space-x-1.5 px-5 py-2 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-xs sm:text-sm font-bold rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Guardar Ajustes</span>
          </button>
        </div>

      </div>
    </div>
  );
};

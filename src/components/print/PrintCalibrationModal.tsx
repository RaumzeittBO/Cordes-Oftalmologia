'use client';

import React, { useState, useEffect } from 'react';
import { Sliders, Check, RotateCcw, X, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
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
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCalibration(getStoredCalibration());
      setSaved(false);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-5 border border-slate-100 animate-in fade-in zoom-in duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <Sliders className="w-5 h-5 text-blue-700" />
            <h3 className="text-lg font-bold text-slate-900">
              Calibración de Impresión (Estación Local)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-xl font-bold p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-500">
          Ajusta milimétricamente la posición del texto para compensar la alimentación física del papel de tu impresora. Los cambios se guardan localmente en este navegador.
        </p>

        {/* ANVERSO */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-700 uppercase bg-blue-100 px-2.5 py-1 rounded">
              ANVERSO
            </span>
            <span className="text-xs font-mono text-slate-600">
              X: {calibration.anverso.offsetXmm > 0 ? `+${calibration.anverso.offsetXmm}` : calibration.anverso.offsetXmm} mm | Y: {calibration.anverso.offsetYmm > 0 ? `+${calibration.anverso.offsetYmm}` : calibration.anverso.offsetYmm} mm
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Eje X (Horizontal) */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-600 block">
                Horizontal (X)
              </label>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => adjust('anverso', 'offsetXmm', -1)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 1mm izquierda"
                >
                  -1mm
                </button>
                <button
                  onClick={() => adjust('anverso', 'offsetXmm', -0.5)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 0.5mm izquierda"
                >
                  -0.5
                </button>
                <button
                  onClick={() => adjust('anverso', 'offsetXmm', 0.5)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 0.5mm derecha"
                >
                  +0.5
                </button>
                <button
                  onClick={() => adjust('anverso', 'offsetXmm', 1)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 1mm derecha"
                >
                  +1mm
                </button>
              </div>
            </div>

            {/* Eje Y (Vertical) */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-600 block">
                Vertical (Y)
              </label>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => adjust('anverso', 'offsetYmm', -1)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 1mm arriba"
                >
                  -1mm
                </button>
                <button
                  onClick={() => adjust('anverso', 'offsetYmm', -0.5)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 0.5mm arriba"
                >
                  -0.5
                </button>
                <button
                  onClick={() => adjust('anverso', 'offsetYmm', 0.5)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 0.5mm abajo"
                >
                  +0.5
                </button>
                <button
                  onClick={() => adjust('anverso', 'offsetYmm', 1)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 1mm abajo"
                >
                  +1mm
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* REVERSO */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-700 uppercase bg-blue-100 px-2.5 py-1 rounded">
              REVERSO
            </span>
            <span className="text-xs font-mono text-slate-600">
              X: {calibration.reverso.offsetXmm > 0 ? `+${calibration.reverso.offsetXmm}` : calibration.reverso.offsetXmm} mm | Y: {calibration.reverso.offsetYmm > 0 ? `+${calibration.reverso.offsetYmm}` : calibration.reverso.offsetYmm} mm
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Eje X */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-600 block">
                Horizontal (X)
              </label>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => adjust('reverso', 'offsetXmm', -1)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 1mm izquierda"
                >
                  -1mm
                </button>
                <button
                  onClick={() => adjust('reverso', 'offsetXmm', -0.5)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 0.5mm izquierda"
                >
                  -0.5
                </button>
                <button
                  onClick={() => adjust('reverso', 'offsetXmm', 0.5)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 0.5mm derecha"
                >
                  +0.5
                </button>
                <button
                  onClick={() => adjust('reverso', 'offsetXmm', 1)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 1mm derecha"
                >
                  +1mm
                </button>
              </div>
            </div>

            {/* Eje Y */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-600 block">
                Vertical (Y)
              </label>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => adjust('reverso', 'offsetYmm', -1)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 1mm arriba"
                >
                  -1mm
                </button>
                <button
                  onClick={() => adjust('reverso', 'offsetYmm', -0.5)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 0.5mm arriba"
                >
                  -0.5
                </button>
                <button
                  onClick={() => adjust('reverso', 'offsetYmm', 0.5)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 0.5mm abajo"
                >
                  +0.5
                </button>
                <button
                  onClick={() => adjust('reverso', 'offsetYmm', 1)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold hover:bg-slate-100"
                  title="Mover 1mm abajo"
                >
                  +1mm
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            onClick={handleReset}
            className="flex items-center space-x-1 px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restablecer (0 mm)</span>
          </button>
          <button
            onClick={onClose}
            className="flex items-center space-x-1.5 px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>Listo</span>
          </button>
        </div>
      </div>
    </div>
  );
};

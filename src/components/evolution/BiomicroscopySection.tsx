'use client';

import React from 'react';
import { Microscope, Copy, Sparkles } from 'lucide-react';
import { Biomicroscopy } from '@/types';

interface BiomicroscopySectionProps {
  value?: Biomicroscopy;
  biomicroscopy?: Biomicroscopy;
  onChange: (value: Biomicroscopy) => void;
}

const NORMAL_TEMPLATE = 'Córnea clara, cámara formada, reflejo pupilar positivo, cristalino claro.';

export const BiomicroscopySection: React.FC<BiomicroscopySectionProps> = ({
  value,
  biomicroscopy: propBio,
  onChange,
}) => {
  const currentVal = value || propBio || { od: '', oi: '' };

  const applyTemplate = (eye: 'od' | 'oi' | 'both') => {
    if (eye === 'od') {
      onChange({ ...currentVal, od: NORMAL_TEMPLATE });
    } else if (eye === 'oi') {
      onChange({ ...currentVal, oi: NORMAL_TEMPLATE });
    } else {
      onChange({ od: NORMAL_TEMPLATE, oi: NORMAL_TEMPLATE });
    }
  };

  const copyODtoOI = () => {
    onChange({ ...currentVal, oi: currentVal.od });
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2">
          <Microscope className="w-4 h-4 text-emerald-700" />
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider">
            Biomicroscopía
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => applyTemplate('both')}
            className="inline-flex items-center space-x-1 text-xs text-emerald-800 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 font-semibold px-2.5 py-1 rounded transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            <span>Plantilla normal (AO)</span>
          </button>
          <button
            type="button"
            onClick={copyODtoOI}
            disabled={!currentVal.od}
            className="inline-flex items-center space-x-1 text-xs text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 font-semibold px-2.5 py-1 rounded transition-colors cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copiar OD → OI</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* OD */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-emerald-800 uppercase bg-emerald-50 px-2 py-0.5 rounded">
              OD (Ojo Derecho)
            </label>
            <button
              type="button"
              onClick={() => applyTemplate('od')}
              className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
            >
              Plantilla OD
            </button>
          </div>
          <textarea
            rows={2}
            value={currentVal.od}
            onChange={(e) => onChange({ ...currentVal, od: e.target.value })}
            placeholder="Hallazgos biomicroscópicos OD..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none transition-all resize-y min-w-0"
          />
        </div>

        {/* OI */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-emerald-800 uppercase bg-emerald-50 px-2 py-0.5 rounded">
              OI (Ojo Izquierdo)
            </label>
            <button
              type="button"
              onClick={() => applyTemplate('oi')}
              className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
            >
              Plantilla OI
            </button>
          </div>
          <textarea
            rows={2}
            value={currentVal.oi}
            onChange={(e) => onChange({ ...currentVal, oi: e.target.value })}
            placeholder="Hallazgos biomicroscópicos OI..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none transition-all resize-y min-w-0"
          />
        </div>
      </div>
    </div>
  );
};

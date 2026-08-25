'use client';

import React from 'react';
import { Microscope, Copy, Sparkles } from 'lucide-react';
import { Biomicroscopy } from '@/types';

interface BiomicroscopySectionProps {
  biomicroscopy: Biomicroscopy;
  onChange: (value: Biomicroscopy) => void;
}

const NORMAL_TEMPLATE = 'Córnea clara, cámara formada, reflejo pupilar positivo, cristalino claro.';

export const BiomicroscopySection: React.FC<BiomicroscopySectionProps> = ({
  biomicroscopy,
  onChange,
}) => {
  const applyTemplate = (eye: 'od' | 'oi' | 'both') => {
    if (eye === 'od') {
      onChange({ ...biomicroscopy, od: NORMAL_TEMPLATE });
    } else if (eye === 'oi') {
      onChange({ ...biomicroscopy, oi: NORMAL_TEMPLATE });
    } else {
      onChange({ od: NORMAL_TEMPLATE, oi: NORMAL_TEMPLATE });
    }
  };

  const copyODtoOI = () => {
    onChange({ ...biomicroscopy, oi: biomicroscopy.od });
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2">
          <Microscope className="w-5 h-5 text-blue-700" />
          <h3 className="text-base font-bold text-slate-900">Biomicroscopía</h3>
        </div>
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => applyTemplate('both')}
            className="inline-flex items-center space-x-1 text-xs text-blue-700 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 font-medium px-2.5 py-1 rounded transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Usar plantilla normal (AO)</span>
          </button>
          <button
            type="button"
            onClick={copyODtoOI}
            disabled={!biomicroscopy.od}
            className="inline-flex items-center space-x-1 text-xs text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 font-medium px-2.5 py-1 rounded transition-colors"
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
            <label className="text-xs font-bold text-blue-700 uppercase bg-blue-50 px-2 py-0.5 rounded">
              OD (Ojo Derecho)
            </label>
            <button
              type="button"
              onClick={() => applyTemplate('od')}
              className="text-[11px] text-blue-600 hover:underline"
            >
              Plantilla OD
            </button>
          </div>
          <textarea
            rows={3}
            value={biomicroscopy.od}
            onChange={(e) => onChange({ ...biomicroscopy, od: e.target.value })}
            placeholder="Hallazgos biomicroscópicos OD..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all resize-y"
          />
        </div>

        {/* OI */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-blue-700 uppercase bg-blue-50 px-2 py-0.5 rounded">
              OI (Ojo Izquierdo)
            </label>
            <button
              type="button"
              onClick={() => applyTemplate('oi')}
              className="text-[11px] text-blue-600 hover:underline"
            >
              Plantilla OI
            </button>
          </div>
          <textarea
            rows={3}
            value={biomicroscopy.oi}
            onChange={(e) => onChange({ ...biomicroscopy, oi: e.target.value })}
            placeholder="Hallazgos biomicroscópicos OI..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all resize-y"
          />
        </div>
      </div>
    </div>
  );
};

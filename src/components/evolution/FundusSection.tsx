'use client';

import React from 'react';
import { Eye, Copy, Sparkles } from 'lucide-react';
import { Fundus } from '@/types';

interface FundusSectionProps {
  value?: Fundus;
  fundus?: Fundus;
  onChange: (value: Fundus) => void;
}

const TEMPLATE_03 =
  'Papila bordes netos, excavación 0,3. Mácula acorde a la edad. Relación arteriovenosa conservada. Retina aplicada. Periferia sin lesiones';
const TEMPLATE_05 =
  'Papila bordes netos, excavación 0,5. Mácula acorde a la edad. Relación arteriovenosa conservada. Retina aplicada. Periferia sin lesiones';

export const FundusSection: React.FC<FundusSectionProps> = ({
  value,
  fundus: propFundus,
  onChange,
}) => {
  const currentVal = value || propFundus || { od: '', oi: '' };

  const applyTemplate = (template: string, eye: 'od' | 'oi' | 'both') => {
    if (eye === 'od') {
      onChange({ ...currentVal, od: template });
    } else if (eye === 'oi') {
      onChange({ ...currentVal, oi: template });
    } else {
      onChange({ ...currentVal, od: template, oi: template });
    }
  };

  const copyODtoOI = () => {
    onChange({ ...currentVal, oi: currentVal.od });
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2">
          <Eye className="w-4 h-4 text-emerald-700" />
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider">
            Fondo de Ojos
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => applyTemplate(TEMPLATE_03, 'both')}
            className="inline-flex items-center space-x-1 text-xs text-emerald-800 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 font-semibold px-2 py-1 rounded transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            <span>Normal (Exc. 0.3 AO)</span>
          </button>
          <button
            type="button"
            onClick={() => applyTemplate(TEMPLATE_05, 'both')}
            className="inline-flex items-center space-x-1 text-xs text-emerald-800 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 font-semibold px-2 py-1 rounded transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            <span>Normal (Exc. 0.5 AO)</span>
          </button>
          <button
            type="button"
            onClick={copyODtoOI}
            disabled={!currentVal.od}
            className="inline-flex items-center space-x-1 text-xs text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 font-semibold px-2 py-1 rounded transition-colors cursor-pointer"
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
            <div className="space-x-1">
              <button
                type="button"
                onClick={() => applyTemplate(TEMPLATE_03, 'od')}
                className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
              >
                0.3
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => applyTemplate(TEMPLATE_05, 'od')}
                className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
              >
                0.5
              </button>
            </div>
          </div>
          <textarea
            rows={2}
            value={currentVal.od}
            onChange={(e) => onChange({ ...currentVal, od: e.target.value })}
            placeholder="Hallazgos fondo de ojos OD..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none transition-all resize-y min-w-0"
          />
        </div>

        {/* OI */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-emerald-800 uppercase bg-emerald-50 px-2 py-0.5 rounded">
              OI (Ojo Izquierdo)
            </label>
            <div className="space-x-1">
              <button
                type="button"
                onClick={() => applyTemplate(TEMPLATE_03, 'oi')}
                className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
              >
                0.3
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => applyTemplate(TEMPLATE_05, 'oi')}
                className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
              >
                0.5
              </button>
            </div>
          </div>
          <textarea
            rows={2}
            value={currentVal.oi}
            onChange={(e) => onChange({ ...currentVal, oi: e.target.value })}
            placeholder="Hallazgos fondo de ojos OI..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none transition-all resize-y min-w-0"
          />
        </div>
      </div>
    </div>
  );
};

'use client';

import React from 'react';
import { Eye } from 'lucide-react';
import { VisualAcuity } from '@/types';

interface VisualAcuitySectionProps {
  value?: VisualAcuity;
  visualAcuity?: VisualAcuity;
  onChange: (value: VisualAcuity) => void;
}

export const VisualAcuitySection: React.FC<VisualAcuitySectionProps> = ({
  value,
  visualAcuity,
  onChange,
}) => {
  const currentVal = value || visualAcuity || {
    uncorrected: { od: '', oi: '' },
    corrected: { od: '', oi: '' },
  };

  const updateField = (
    type: 'uncorrected' | 'corrected',
    eye: 'od' | 'oi',
    val: string
  ) => {
    onChange({
      ...currentVal,
      [type]: {
        ...currentVal[type],
        [eye]: val,
      },
    });
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
        <Eye className="w-4 h-4 text-emerald-700" />
        <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider">
          Agudeza Visual
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Sin corrección Card */}
        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
          <span className="text-xs font-bold text-slate-700 uppercase block border-b border-slate-200/80 pb-1.5">
            Sin Corrección
          </span>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">OD (Ojo Derecho)</label>
              <div className="flex items-center space-x-1">
                <span className="text-xs font-bold text-slate-500 shrink-0">20 /</span>
                <input
                  type="text"
                  value={currentVal.uncorrected.od}
                  onChange={(e) => updateField('uncorrected', 'od', e.target.value)}
                  placeholder="20, 40..."
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">OI (Ojo Izquierdo)</label>
              <div className="flex items-center space-x-1">
                <span className="text-xs font-bold text-slate-500 shrink-0">20 /</span>
                <input
                  type="text"
                  value={currentVal.uncorrected.oi}
                  onChange={(e) => updateField('uncorrected', 'oi', e.target.value)}
                  placeholder="20, 40..."
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Con corrección Card */}
        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
          <span className="text-xs font-bold text-slate-700 uppercase block border-b border-slate-200/80 pb-1.5">
            Con Corrección
          </span>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">OD (Ojo Derecho)</label>
              <div className="flex items-center space-x-1">
                <span className="text-xs font-bold text-slate-500 shrink-0">20 /</span>
                <input
                  type="text"
                  value={currentVal.corrected.od}
                  onChange={(e) => updateField('corrected', 'od', e.target.value)}
                  placeholder="20, 25..."
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">OI (Ojo Izquierdo)</label>
              <div className="flex items-center space-x-1">
                <span className="text-xs font-bold text-slate-500 shrink-0">20 /</span>
                <input
                  type="text"
                  value={currentVal.corrected.oi}
                  onChange={(e) => updateField('corrected', 'oi', e.target.value)}
                  placeholder="20, 25..."
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

'use client';

import React from 'react';
import { History } from 'lucide-react';

interface MedicalHistorySectionProps {
  history?: {
    pathological: string;
    ocular: string;
    family: string;
  };
  pathological?: string;
  ocular?: string;
  family?: string;
  onChange: any;
}

export const MedicalHistorySection: React.FC<MedicalHistorySectionProps> = ({
  history,
  pathological: pProp,
  ocular: oProp,
  family: fProp,
  onChange,
}) => {
  const currentHistory = history || {
    pathological: pProp || '',
    ocular: oProp || '',
    family: fProp || '',
  };

  const handleUpdate = (field: 'pathological' | 'ocular' | 'family', value: string) => {
    if (history) {
      onChange({ ...currentHistory, [field]: value });
    } else {
      onChange(field, value);
    }
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
        <History className="w-4 h-4 text-emerald-700" />
        <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider">
          Antecedentes
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        {/* Patológicos */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700 uppercase">
              A. Patológicos
            </label>
            <button
              type="button"
              onClick={() => handleUpdate('pathological', 'Niega')}
              className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded transition-colors cursor-pointer"
            >
              Niega
            </button>
          </div>
          <input
            type="text"
            value={currentHistory.pathological}
            onChange={(e) => handleUpdate('pathological', e.target.value)}
            placeholder="Ej: HTA, DM2 o Niega"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none text-xs sm:text-sm transition-all"
          />
        </div>

        {/* Oculares */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700 uppercase">
              A. Oculares
            </label>
            <button
              type="button"
              onClick={() => handleUpdate('ocular', 'Niega')}
              className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded transition-colors cursor-pointer"
            >
              Niega
            </button>
          </div>
          <input
            type="text"
            value={currentHistory.ocular}
            onChange={(e) => handleUpdate('ocular', e.target.value)}
            placeholder="Ej: Cx previa, Glaucoma o Niega"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none text-xs sm:text-sm transition-all"
          />
        </div>

        {/* Heredofamiliares */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700 uppercase">
              A. Heredofamiliares
            </label>
            <button
              type="button"
              onClick={() => handleUpdate('family', 'Niega')}
              className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded transition-colors cursor-pointer"
            >
              Niega
            </button>
          </div>
          <input
            type="text"
            value={currentHistory.family}
            onChange={(e) => handleUpdate('family', e.target.value)}
            placeholder="Ej: Glaucoma familiar o Niega"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none text-xs sm:text-sm transition-all"
          />
        </div>
      </div>
    </div>
  );
};

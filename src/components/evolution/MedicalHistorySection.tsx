'use client';

import React from 'react';
import { History, ShieldAlert } from 'lucide-react';

interface MedicalHistorySectionProps {
  pathological: string;
  ocular: string;
  family: string;
  onChange: (field: 'pathological' | 'ocular' | 'family', value: string) => void;
}

export const MedicalHistorySection: React.FC<MedicalHistorySectionProps> = ({
  pathological,
  ocular,
  family,
  onChange,
}) => {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
        <History className="w-5 h-5 text-blue-700" />
        <h3 className="text-base font-bold text-slate-900">Antecedentes</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Patológicos */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700 uppercase">
              A. Patológicos
            </label>
            <button
              type="button"
              onClick={() => onChange('pathological', 'Niega')}
              className="text-xs text-blue-700 hover:text-blue-800 font-medium bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded transition-colors"
            >
              Niega
            </button>
          </div>
          <input
            type="text"
            value={pathological}
            onChange={(e) => onChange('pathological', e.target.value)}
            placeholder="Ej: HTA, DM2 o Niega"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none text-sm transition-all"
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
              onClick={() => onChange('ocular', 'Niega')}
              className="text-xs text-blue-700 hover:text-blue-800 font-medium bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded transition-colors"
            >
              Niega
            </button>
          </div>
          <input
            type="text"
            value={ocular}
            onChange={(e) => onChange('ocular', e.target.value)}
            placeholder="Ej: Cx previa, Glaucoma o Niega"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none text-sm transition-all"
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
              onClick={() => onChange('family', 'Niega')}
              className="text-xs text-blue-700 hover:text-blue-800 font-medium bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded transition-colors"
            >
              Niega
            </button>
          </div>
          <input
            type="text"
            value={family}
            onChange={(e) => onChange('family', e.target.value)}
            placeholder="Ej: Glaucoma familiar o Niega"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none text-sm transition-all"
          />
        </div>
      </div>
    </div>
  );
};

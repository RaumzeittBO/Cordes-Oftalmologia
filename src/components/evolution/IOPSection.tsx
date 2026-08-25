'use client';

import React from 'react';
import { Gauge } from 'lucide-react';
import { IOP } from '@/types';

interface IOPSectionProps {
  value?: IOP;
  iop?: IOP;
  onChange: (value: IOP) => void;
}

export const IOPSection: React.FC<IOPSectionProps> = ({ value, iop: propIOP, onChange }) => {
  const currentVal = value || propIOP || { od: '', oi: '' };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
        <Gauge className="w-4 h-4 text-emerald-700" />
        <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider">
          PIO (Presión Intraocular)
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {/* OD */}
        <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
          <span className="text-xs font-bold text-emerald-800 uppercase bg-emerald-100 px-2.5 py-1 rounded">
            OD
          </span>
          <div className="flex items-center space-x-2 flex-1">
            <input
              type="text"
              value={currentVal.od}
              onChange={(e) => onChange({ ...currentVal, od: e.target.value })}
              placeholder="Ej: 14"
              className="w-24 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            />
            <span className="text-xs sm:text-sm font-semibold text-slate-600">mmHg</span>
          </div>
        </div>

        {/* OI */}
        <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
          <span className="text-xs font-bold text-emerald-800 uppercase bg-emerald-100 px-2.5 py-1 rounded">
            OI
          </span>
          <div className="flex items-center space-x-2 flex-1">
            <input
              type="text"
              value={currentVal.oi}
              onChange={(e) => onChange({ ...currentVal, oi: e.target.value })}
              placeholder="Ej: 15"
              className="w-24 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            />
            <span className="text-xs sm:text-sm font-semibold text-slate-600">mmHg</span>
          </div>
        </div>
      </div>
    </div>
  );
};

'use client';

import React from 'react';
import { Gauge } from 'lucide-react';
import { IOP } from '@/types';

interface IOPSectionProps {
  iop: IOP;
  onChange: (value: IOP) => void;
}

export const IOPSection: React.FC<IOPSectionProps> = ({ iop, onChange }) => {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
        <Gauge className="w-5 h-5 text-blue-700" />
        <h3 className="text-base font-bold text-slate-900">PIO (Presión Intraocular)</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* OD */}
        <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
          <span className="text-xs font-bold text-blue-700 uppercase bg-blue-100 px-2 py-1 rounded">
            OD
          </span>
          <div className="flex items-center space-x-2 flex-1">
            <input
              type="text"
              value={iop.od}
              onChange={(e) => onChange({ ...iop, od: e.target.value })}
              placeholder="Ej: 14"
              className="w-24 px-3 py-1.5 bg-white border border-slate-300 rounded text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-blue-600 focus:outline-none"
            />
            <span className="text-sm font-semibold text-slate-600">mmHg</span>
          </div>
        </div>

        {/* OI */}
        <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
          <span className="text-xs font-bold text-blue-700 uppercase bg-blue-100 px-2 py-1 rounded">
            OI
          </span>
          <div className="flex items-center space-x-2 flex-1">
            <input
              type="text"
              value={iop.oi}
              onChange={(e) => onChange({ ...iop, oi: e.target.value })}
              placeholder="Ej: 15"
              className="w-24 px-3 py-1.5 bg-white border border-slate-300 rounded text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-blue-600 focus:outline-none"
            />
            <span className="text-sm font-semibold text-slate-600">mmHg</span>
          </div>
        </div>
      </div>
    </div>
  );
};

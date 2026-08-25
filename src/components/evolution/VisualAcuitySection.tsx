'use client';

import React from 'react';
import { Eye } from 'lucide-react';
import { VisualAcuity } from '@/types';

interface VisualAcuitySectionProps {
  visualAcuity: VisualAcuity;
  onChange: (value: VisualAcuity) => void;
}

export const VisualAcuitySection: React.FC<VisualAcuitySectionProps> = ({
  visualAcuity,
  onChange,
}) => {
  const updateField = (
    type: 'uncorrected' | 'corrected',
    eye: 'od' | 'oi',
    val: string
  ) => {
    onChange({
      ...visualAcuity,
      [type]: {
        ...visualAcuity[type],
        [eye]: val,
      },
    });
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
        <Eye className="w-5 h-5 text-blue-700" />
        <h3 className="text-base font-bold text-slate-900">Agudeza Visual</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-600">
              <th className="py-2.5 px-3 font-semibold text-xs uppercase w-1/3">Condición</th>
              <th className="py-2.5 px-3 font-semibold text-xs uppercase w-1/3">OD (Ojo Derecho)</th>
              <th className="py-2.5 px-3 font-semibold text-xs uppercase w-1/3">OI (Ojo Izquierdo)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {/* Sin corrección */}
            <tr>
              <td className="py-3 px-3 font-medium text-slate-700">Sin corrección</td>
              <td className="py-3 px-3">
                <div className="flex items-center space-x-1.5">
                  <span className="text-slate-500 font-semibold text-sm">20 /</span>
                  <input
                    type="text"
                    value={visualAcuity.uncorrected.od}
                    onChange={(e) => updateField('uncorrected', 'od', e.target.value)}
                    placeholder="20, 25, 40..."
                    className="w-24 px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none text-sm font-medium"
                  />
                </div>
              </td>
              <td className="py-3 px-3">
                <div className="flex items-center space-x-1.5">
                  <span className="text-slate-500 font-semibold text-sm">20 /</span>
                  <input
                    type="text"
                    value={visualAcuity.uncorrected.oi}
                    onChange={(e) => updateField('uncorrected', 'oi', e.target.value)}
                    placeholder="20, 25, 40..."
                    className="w-24 px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none text-sm font-medium"
                  />
                </div>
              </td>
            </tr>

            {/* Con corrección */}
            <tr>
              <td className="py-3 px-3 font-medium text-slate-700">Con corrección</td>
              <td className="py-3 px-3">
                <div className="flex items-center space-x-1.5">
                  <span className="text-slate-500 font-semibold text-sm">20 /</span>
                  <input
                    type="text"
                    value={visualAcuity.corrected.od}
                    onChange={(e) => updateField('corrected', 'od', e.target.value)}
                    placeholder="20, 25, 40..."
                    className="w-24 px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none text-sm font-medium"
                  />
                </div>
              </td>
              <td className="py-3 px-3">
                <div className="flex items-center space-x-1.5">
                  <span className="text-slate-500 font-semibold text-sm">20 /</span>
                  <input
                    type="text"
                    value={visualAcuity.corrected.oi}
                    onChange={(e) => updateField('corrected', 'oi', e.target.value)}
                    placeholder="20, 25, 40..."
                    className="w-24 px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none text-sm font-medium"
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

'use client';

import React from 'react';
import { Glasses, Sparkles } from 'lucide-react';
import { Refraction } from '@/types';

interface RefractionSectionProps {
  value?: Refraction;
  refraction?: Refraction;
  onChange: (value: Refraction) => void;
}

export const RefractionSection: React.FC<RefractionSectionProps> = ({
  value,
  refraction: propRefraction,
  onChange,
}) => {
  const currentVal = value || propRefraction || {
    od: { acuity: '', sphere: '', cylinder: '', axis: '' },
    oi: { acuity: '', sphere: '', cylinder: '', axis: '' },
    add: '',
    toleranceNote: '',
  };

  const updateEye = (
    eye: 'od' | 'oi',
    field: 'acuity' | 'sphere' | 'cylinder' | 'axis',
    val: string
  ) => {
    onChange({
      ...currentVal,
      [eye]: {
        ...currentVal[eye],
        [field]: val,
      },
    });
  };

  const updateField = (field: 'add' | 'toleranceNote', val: string) => {
    onChange({
      ...currentVal,
      [field]: val,
    });
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
      <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
        <Glasses className="w-4 h-4 text-emerald-700" />
        <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider">
          Refracción / Lentes Lejos y Cerca
        </h3>
      </div>

      {/* Lentes Lejos Grid */}
      <div className="space-y-3">
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Lentes Lejos (OD / OI)
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* OD Card */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
            <span className="text-xs font-bold text-emerald-800 uppercase bg-emerald-100 px-2 py-0.5 rounded">
              OD (Ojo Derecho)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">AV 20/</label>
                <input
                  type="text"
                  value={currentVal.od.acuity}
                  onChange={(e) => updateEye('od', 'acuity', e.target.value)}
                  placeholder="20"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Esf.</label>
                <input
                  type="text"
                  value={currentVal.od.sphere}
                  onChange={(e) => updateEye('od', 'sphere', e.target.value)}
                  placeholder="+1.00"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Cil.</label>
                <input
                  type="text"
                  value={currentVal.od.cylinder}
                  onChange={(e) => updateEye('od', 'cylinder', e.target.value)}
                  placeholder="-0.50"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Eje (°)</label>
                <input
                  type="text"
                  value={currentVal.od.axis}
                  onChange={(e) => updateEye('od', 'axis', e.target.value)}
                  placeholder="155"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* OI Card */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
            <span className="text-xs font-bold text-emerald-800 uppercase bg-emerald-100 px-2 py-0.5 rounded">
              OI (Ojo Izquierdo)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">AV 20/</label>
                <input
                  type="text"
                  value={currentVal.oi.acuity}
                  onChange={(e) => updateEye('oi', 'acuity', e.target.value)}
                  placeholder="20"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Esf.</label>
                <input
                  type="text"
                  value={currentVal.oi.sphere}
                  onChange={(e) => updateEye('oi', 'sphere', e.target.value)}
                  placeholder="+1.00"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Cil.</label>
                <input
                  type="text"
                  value={currentVal.oi.cylinder}
                  onChange={(e) => updateEye('oi', 'cylinder', e.target.value)}
                  placeholder="-0.50"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Eje (°)</label>
                <input
                  type="text"
                  value={currentVal.oi.axis}
                  onChange={(e) => updateEye('oi', 'axis', e.target.value)}
                  placeholder="175"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Cerca & Tolerancia */}
      <div className="pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
            Cerca: ADD +
          </label>
          <div className="flex items-center space-x-2">
            <span className="text-slate-500 font-semibold text-sm">ADD +</span>
            <input
              type="text"
              value={currentVal.add}
              onChange={(e) => updateField('add', e.target.value)}
              placeholder="Ej: 1.50, 2.00..."
              className="w-36 px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none text-sm font-medium"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-semibold text-slate-700 uppercase">
              Nota de Tolerancia
            </label>
            <button
              type="button"
              onClick={() => updateField('toleranceNote', 'Tolera bien, no marea.')}
              className="inline-flex items-center space-x-1 text-xs text-emerald-700 hover:text-emerald-800 font-medium bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>Tolera bien, no marea.</span>
            </button>
          </div>
          <input
            type="text"
            value={currentVal.toleranceNote}
            onChange={(e) => updateField('toleranceNote', e.target.value)}
            placeholder="Ej: Tolera bien, no marea."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none text-sm"
          />
        </div>
      </div>
    </div>
  );
};

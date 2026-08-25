'use client';

import React from 'react';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { OverflowResult } from '@/services/print-engine';

interface PrintOverflowWarningProps {
  overflow: OverflowResult;
  currentMode: 'anverso' | 'reverso';
  onSwitchMode: (mode: 'anverso' | 'reverso') => void;
}

export const PrintOverflowWarning: React.FC<PrintOverflowWarningProps> = ({
  overflow,
  currentMode,
  onSwitchMode,
}) => {
  if (!overflow.hasOverflow) return null;

  return (
    <div className="no-print p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-xl shadow-xs space-y-2">
      <div className="flex items-start space-x-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1 flex-1">
          <h4 className="text-sm font-bold text-amber-900">
            Advertencia de Desbordamiento de Espacio
          </h4>
          <p className="text-xs text-amber-800 leading-relaxed">
            {overflow.message}
          </p>
          {currentMode === 'anverso' && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onSwitchMode('reverso')}
                className="inline-flex items-center space-x-1 text-xs font-bold text-amber-900 bg-amber-200/70 hover:bg-amber-200 px-3 py-1.5 rounded-md transition-colors"
              >
                <span>Cambiar e imprimir en REVERSO</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

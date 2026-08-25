'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Stethoscope, Plus, X, Search } from 'lucide-react';
import { DiagnosisCatalogItem } from '@/types';
import { getDiagnosisCatalog, recordDiagnosisUsage } from '@/services/diagnoses';
import { normalizeText } from '@/lib/utils';

interface DiagnosisSelectorProps {
  diagnoses: string[];
  onChange: (diagnoses: string[]) => void;
}

export const DiagnosisSelector: React.FC<DiagnosisSelectorProps> = ({
  diagnoses,
  onChange,
}) => {
  const [catalog, setCatalog] = useState<DiagnosisCatalogItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getDiagnosisCatalog().then(setCatalog).catch(console.error);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const normSearch = normalizeText(searchTerm);
  const filteredCatalog = catalog.filter((item) => {
    if (!normSearch) return true;
    return normalizeText(item.name).includes(normSearch);
  });

  const addDiagnosis = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;

    if (!diagnoses.includes(trimmed)) {
      const updated = [...diagnoses, trimmed];
      onChange(updated);
      recordDiagnosisUsage(trimmed);
    }
    setSearchTerm('');
    setIsOpen(false);
  };

  const removeDiagnosis = (indexToRemove: number) => {
    const updated = diagnoses.filter((_, i) => i !== indexToRemove);
    onChange(updated);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCatalog.length > 0 && normSearch) {
        addDiagnosis(filteredCatalog[0].name);
      } else if (searchTerm.trim()) {
        addDiagnosis(searchTerm.trim());
      }
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
        <Stethoscope className="w-5 h-5 text-blue-700" />
        <h3 className="text-base font-bold text-slate-900">Diagnóstico(s)</h3>
      </div>

      {/* Selected Diagnoses Chips */}
      {diagnoses.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {diagnoses.map((diag, index) => (
            <span
              key={index}
              className="inline-flex items-center space-x-1.5 bg-blue-50 text-blue-800 border border-blue-200 px-3 py-1.5 rounded-lg text-sm font-semibold shadow-2xs"
            >
              <span>{diag}</span>
              <button
                type="button"
                onClick={() => removeDiagnosis(index)}
                className="text-blue-500 hover:text-blue-800 hover:bg-blue-200/50 p-0.5 rounded transition-colors"
                title="Eliminar diagnóstico"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Search and Add Input */}
      <div className="relative" ref={dropdownRef}>
        <div className="flex items-center space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              onKeyDown={handleKeyDown}
              placeholder="Buscar o escribir diagnóstico (ej: Hipermetropía, Astigmatismo...)"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none text-sm transition-all"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              if (searchTerm.trim()) {
                addDiagnosis(searchTerm.trim());
              }
            }}
            className="flex items-center space-x-1 px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-medium text-sm rounded-lg shadow-xs transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar</span>
          </button>
        </div>

        {/* Dropdown Suggestions */}
        {isOpen && filteredCatalog.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-56 overflow-y-auto z-30 divide-y divide-slate-100">
            {filteredCatalog.slice(0, 10).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => addDiagnosis(item.name)}
                className="w-full text-left px-4 py-2.5 text-sm text-slate-800 hover:bg-blue-50/70 hover:text-blue-800 flex items-center justify-between transition-colors"
              >
                <span className="font-medium">{item.name}</span>
                {item.usageCount > 0 && (
                  <span className="text-[11px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                    Usado {item.usageCount} veces
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

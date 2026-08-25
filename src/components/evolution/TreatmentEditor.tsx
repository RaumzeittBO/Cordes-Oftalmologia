'use client';

import React, { useState, useEffect, useRef } from 'react';
import Fuse from 'fuse.js';
import { 
  Pill, 
  Plus, 
  Trash2, 
  ChevronUp, 
  ChevronDown, 
  Search, 
  FileText, 
  Sparkles,
} from 'lucide-react';
import { Medication, TreatmentItem, TreatmentTemplate } from '@/types';
import { getMedications } from '@/services/medications';
import { getTreatmentTemplates } from '@/services/templates';

interface TreatmentEditorProps {
  treatments: TreatmentItem[];
  instructions?: string[];
  onChangeTreatments?: (treatments: TreatmentItem[]) => void;
  onTreatmentsChange?: (treatments: TreatmentItem[]) => void;
  onChangeInstructions?: (instructions: string[]) => void;
  onInstructionsChange?: (instructions: string[]) => void;
}

const COMMON_EYE_OPTIONS = [
  { value: '', label: 'No aplica / Vacío' },
  { value: 'AO', label: 'AO (Ambos Ojos)' },
  { value: 'OD', label: 'OD (Ojo Derecho)' },
  { value: 'OI', label: 'OI (Ojo Izquierdo)' },
];

const COMMON_ROUTES = [
  'oftálmica',
  'oral',
  'Intramuscular',
  'EV',
  'tópica',
];

const COMMON_DAYS = [
  '3 días',
  '5 días',
  '7 días',
  '10 días',
  '14 días',
  '20 días',
  '30 días',
  '40 días',
];

export const TreatmentEditor: React.FC<TreatmentEditorProps> = ({
  treatments,
  instructions = [],
  onChangeTreatments,
  onTreatmentsChange,
  onChangeInstructions,
  onInstructionsChange,
}) => {
  const setTreatments = onTreatmentsChange || onChangeTreatments || (() => {});
  const setInstructions = onInstructionsChange || onChangeInstructions || (() => {});

  const [catalog, setCatalog] = useState<Medication[]>([]);
  const [templates, setTemplates] = useState<TreatmentTemplate[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isTemplateMenuOpen, setIsTemplateMenuOpen] = useState(false);

  const searchBoxRef = useRef<HTMLDivElement>(null);
  const templateMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getMedications().then(setCatalog).catch(console.error);
    getTreatmentTemplates().then(setTemplates).catch(console.error);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
      if (templateMenuRef.current && !templateMenuRef.current.contains(e.target as Node)) {
        setIsTemplateMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Configure Fuse for fuzzy search
  const fuse = new Fuse(catalog.filter((m) => m.active), {
    keys: ['name', 'code1', 'code2', 'code3'],
    threshold: 0.35,
    ignoreLocation: true,
  });

  const searchResults = searchQuery.trim()
    ? fuse.search(searchQuery).map((r) => r.item)
    : catalog.filter((m) => m.active).slice(0, 15);

  const addMedicationFromCatalog = (med: Medication) => {
    const newItem: TreatmentItem = {
      id: `treat-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      code1: med.code1 || '',
      code2: med.code2 || '',
      code3: med.code3 || '',
      name: med.name,
      indication: med.defaultIndication || '',
      eye: med.defaultEye || '',
      days: med.defaultDays || '',
      route: med.defaultRoute || '',
    };
    setTreatments([...treatments, newItem]);
    setSearchQuery('');
    setIsSearchOpen(false);
  };

  const addCustomMedication = () => {
    const newItem: TreatmentItem = {
      id: `treat-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: searchQuery.trim() || 'Nuevo medicamento',
      indication: '',
      eye: '',
      days: '',
      route: 'oftálmica',
    };
    setTreatments([...treatments, newItem]);
    setSearchQuery('');
    setIsSearchOpen(false);
  };

  const updateTreatmentItem = (index: number, field: keyof TreatmentItem, val: string) => {
    const updated = [...treatments];
    updated[index] = { ...updated[index], [field]: val };
    setTreatments(updated);
  };

  const removeTreatmentItem = (index: number) => {
    setTreatments(treatments.filter((_, i) => i !== index));
  };

  const moveTreatment = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= treatments.length) return;
    const updated = [...treatments];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setTreatments(updated);
  };

  // Non-pharmacological instructions
  const addInstruction = () => {
    setInstructions([...instructions, '']);
  };

  const updateInstruction = (index: number, val: string) => {
    const updated = [...instructions];
    updated[index] = val;
    setInstructions(updated);
  };

  const removeInstruction = (index: number) => {
    setInstructions(instructions.filter((_, i) => i !== index));
  };

  // Apply legacy treatment template
  const applyTemplate = (template: TreatmentTemplate) => {
    const clonedMeds = template.medications.map((m) => ({
      ...m,
      id: `treat-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    }));
    setTreatments([...treatments, ...clonedMeds]);
    if (template.instructions && template.instructions.length > 0) {
      setInstructions([...instructions, ...template.instructions]);
    }
    setIsTemplateMenuOpen(false);
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2">
          <Pill className="w-4 h-4 text-emerald-700" />
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider">
            Tratamiento e Indicaciones
          </h3>
        </div>

        {/* Template Selector Dropdown */}
        <div className="relative self-start sm:self-auto" ref={templateMenuRef}>
          <button
            type="button"
            onClick={() => setIsTemplateMenuOpen(!isTemplateMenuOpen)}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs rounded-lg transition-colors border border-emerald-200 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            <span>Usar Plantilla de Tratamiento</span>
          </button>

          {isTemplateMenuOpen && (
            <div className="absolute left-0 sm:left-auto sm:right-0 mt-1 w-72 sm:w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-40 p-2 space-y-1 max-w-[calc(100vw-32px)]">
              <p className="text-[10px] font-bold text-slate-400 px-3 py-1 uppercase tracking-wider">
                Plantillas Heredadas CORDES
              </p>
              {templates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-slate-800 hover:bg-emerald-50 hover:text-emerald-900 rounded-lg transition-colors space-y-0.5 cursor-pointer"
                >
                  <p className="font-semibold">{tpl.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {tpl.medications.map((m) => m.name).join(', ')}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Medication Search Box */}
      <div className="relative" ref={searchBoxRef}>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              placeholder="Buscar medicamento por nombre o código..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none text-xs sm:text-sm transition-all"
            />
          </div>
          <button
            type="button"
            onClick={addCustomMedication}
            className="flex items-center justify-center space-x-1 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-semibold text-xs sm:text-sm rounded-lg shadow-2xs transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Agregar libre</span>
          </button>
        </div>

        {/* Dropdown Suggestions */}
        {isSearchOpen && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-2xl max-h-60 overflow-y-auto z-30 divide-y divide-slate-100 max-w-full">
            {searchResults.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500">
                <p>No se encontró medicamento en el catálogo.</p>
                <button
                  type="button"
                  onClick={addCustomMedication}
                  className="mt-1 text-emerald-700 font-semibold hover:underline cursor-pointer"
                >
                  Agregar como medicamento manual
                </button>
              </div>
            ) : (
              searchResults.map((med) => (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => addMedicationFromCatalog(med)}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50/70 text-xs sm:text-sm flex items-center justify-between transition-colors cursor-pointer"
                >
                  <div className="min-w-0 pr-2">
                    <span className="font-semibold text-slate-900 block truncate">{med.name}</span>
                    <span className="text-[11px] text-slate-500 block truncate">
                      {med.defaultIndication && `${med.defaultIndication} • `}
                      {med.defaultDays && `${med.defaultDays} • `}
                      {med.defaultRoute}
                    </span>
                  </div>
                  {(med.code1 || med.code2 || med.code3) && (
                    <span className="text-[11px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200 shrink-0">
                      {[med.code1, med.code2, med.code3].filter(Boolean).join(' / ')}
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Selected Medications Cards List */}
      <div className="space-y-3">
        {treatments.length === 0 ? (
          <div className="p-6 border-2 border-dashed border-slate-200 rounded-xl text-center text-slate-400 text-xs sm:text-sm">
            <Pill className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="font-medium text-slate-600">No se han agregado medicamentos</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Busca arriba para seleccionar medicamentos del catálogo o utiliza una plantilla.
            </p>
          </div>
        ) : (
          treatments.map((item, index) => {
            const codeDisplay = [item.code1, item.code2, item.code3].filter(Boolean).join(' / ');
            return (
              <div
                key={item.id}
                className="p-3.5 sm:p-4 bg-slate-50 rounded-xl border border-slate-200 shadow-2xs space-y-3 relative group"
              >
                {/* Header row: Index + Name + Code + Actions */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2 min-w-0 flex-1">
                    <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0">
                      {index + 1}
                    </span>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => updateTreatmentItem(index, 'name', e.target.value)}
                      className="font-bold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-emerald-600 focus:outline-none text-xs sm:text-sm px-1 py-0.5 transition-colors min-w-0 flex-1"
                    />
                    {codeDisplay && (
                      <span className="text-[10px] font-mono bg-white text-slate-600 px-1.5 py-0.5 rounded border border-slate-200 shrink-0 hidden sm:inline">
                        {codeDisplay}
                      </span>
                    )}
                  </div>

                  {/* Reorder and Delete Actions */}
                  <div className="flex items-center space-x-1 shrink-0">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveTreatment(index, 'up')}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded hover:bg-slate-200 transition-colors"
                      title="Mover arriba"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === treatments.length - 1}
                      onClick={() => moveTreatment(index, 'down')}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded hover:bg-slate-200 transition-colors"
                      title="Mover abajo"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeTreatmentItem(index)}
                      className="p-1 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors ml-1 cursor-pointer"
                      title="Eliminar medicamento"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Treatment Card Editable Fields (Grid on Tablet/Desktop, Stacked on Mobile) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 pt-1">
                  {/* Indicación */}
                  <div className="space-y-1">
                    <label className="block text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase">
                      Indicación / Dosis
                    </label>
                    <input
                      type="text"
                      value={item.indication}
                      onChange={(e) => updateTreatmentItem(index, 'indication', e.target.value)}
                      placeholder="Ej: 1 gota c/4 hs"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    />
                  </div>

                  {/* Ojo */}
                  <div className="space-y-1">
                    <label className="block text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase">
                      Ojo
                    </label>
                    <select
                      value={item.eye || ''}
                      onChange={(e) => updateTreatmentItem(index, 'eye', e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    >
                      {COMMON_EYE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Duración */}
                  <div className="space-y-1">
                    <label className="block text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase">
                      Duración / Días
                    </label>
                    <input
                      type="text"
                      list={`days-list-${index}`}
                      value={item.days || ''}
                      onChange={(e) => updateTreatmentItem(index, 'days', e.target.value)}
                      placeholder="Ej: 30 días"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    />
                    <datalist id={`days-list-${index}`}>
                      {COMMON_DAYS.map((d) => (
                        <option key={d} value={d} />
                      ))}
                    </datalist>
                  </div>

                  {/* Vía */}
                  <div className="space-y-1">
                    <label className="block text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase">
                      Vía
                    </label>
                    <input
                      type="text"
                      list={`routes-list-${index}`}
                      value={item.route || ''}
                      onChange={(e) => updateTreatmentItem(index, 'route', e.target.value)}
                      placeholder="Ej: oftálmica"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    />
                    <datalist id={`routes-list-${index}`}>
                      {COMMON_ROUTES.map((r) => (
                        <option key={r} value={r} />
                      ))}
                    </datalist>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Non-pharmacological Instructions Section */}
      <div className="pt-4 border-t border-slate-200 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
            <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Indicaciones No Farmacológicas</span>
          </h4>
          <button
            type="button"
            onClick={addInstruction}
            className="inline-flex items-center space-x-1 text-xs text-emerald-700 hover:text-emerald-800 font-semibold bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded transition-colors self-start sm:self-auto cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Agregar indicación libre</span>
          </button>
        </div>

        {instructions.length > 0 && (
          <div className="space-y-2">
            {instructions.map((inst, idx) => (
              <div key={idx} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={inst}
                  onChange={(e) => updateInstruction(idx, e.target.value)}
                  placeholder="Ej: Limpieza, Prevención de contagios, frío local, Control 40 días..."
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeInstruction(idx)}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                  title="Eliminar indicación"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

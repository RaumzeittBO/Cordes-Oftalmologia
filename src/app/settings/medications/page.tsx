'use client';

import React, { useState, useEffect } from 'react';
import { 
  Pill, 
  Search, 
  Plus, 
  Edit, 
  Check, 
  X, 
  CheckCircle2, 
  Loader2, 
  Database
} from 'lucide-react';
import { Medication } from '@/types';
import { 
  getMedications, 
  createMedication, 
  updateMedication, 
  toggleMedicationActive, 
  seedMedicationsToFirestore 
} from '@/services/medications';
import { normalizeText } from '@/lib/utils';

export default function MedicationsPage() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medication | null>(null);
  const [name, setName] = useState('');
  const [code1, setCode1] = useState('');
  const [code2, setCode2] = useState('');
  const [code3, setCode3] = useState('');
  const [defaultIndication, setDefaultIndication] = useState('');
  const [defaultEye, setDefaultEye] = useState('');
  const [defaultDays, setDefaultDays] = useState('');
  const [defaultRoute, setDefaultRoute] = useState('oftálmica');
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const list = await getMedications();
      setMedications(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const normSearch = normalizeText(search);
  const filtered = medications.filter((m) => {
    if (!normSearch) return true;
    const full = `${m.name} ${m.code1 || ''} ${m.code2 || ''} ${m.code3 || ''}`;
    return normalizeText(full).includes(normSearch);
  });

  const openCreateModal = () => {
    setEditingMed(null);
    setName('');
    setCode1('');
    setCode2('');
    setCode3('');
    setDefaultIndication('');
    setDefaultEye('');
    setDefaultDays('30 días');
    setDefaultRoute('oftálmica');
    setActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (med: Medication) => {
    setEditingMed(med);
    setName(med.name);
    setCode1(med.code1 || '');
    setCode2(med.code2 || '');
    setCode3(med.code3 || '');
    setDefaultIndication(med.defaultIndication || '');
    setDefaultEye(med.defaultEye || '');
    setDefaultDays(med.defaultDays || '');
    setDefaultRoute(med.defaultRoute || 'oftálmica');
    setActive(med.active);
    setIsModalOpen(true);
  };

  const handleSaveMed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    try {
      if (editingMed) {
        await updateMedication(editingMed.id, {
          name: name.trim(),
          code1: code1.trim(),
          code2: code2.trim(),
          code3: code3.trim(),
          defaultIndication: defaultIndication.trim(),
          defaultEye: defaultEye.trim(),
          defaultDays: defaultDays.trim(),
          defaultRoute: defaultRoute.trim(),
          active,
        });
      } else {
        await createMedication({
          name: name.trim(),
          code1: code1.trim(),
          code2: code2.trim(),
          code3: code3.trim(),
          defaultIndication: defaultIndication.trim(),
          defaultEye: defaultEye.trim(),
          defaultDays: defaultDays.trim(),
          defaultRoute: defaultRoute.trim(),
          active,
        });
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
      alert('Error al guardar medicamento');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (med: Medication) => {
    try {
      await toggleMedicationActive(med.id, !med.active);
      setMedications(
        medications.map((m) =>
          m.id === med.id ? { ...m, active: !m.active } : m
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleSyncSeed = async () => {
    if (!confirm('¿Deseas sincronizar los 58 medicamentos base del Excel en Firestore?')) {
      return;
    }
    setSyncing(true);
    setStatusMsg('');
    try {
      const count = await seedMedicationsToFirestore();
      setStatusMsg(`Se sincronizaron exitosamente ${count} medicamentos base en Firestore.`);
      loadData();
    } catch (err) {
      console.error(err);
      setStatusMsg('Error al sincronizar datos en Firestore.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      
      {/* Header Bar */}
      <div className="bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-100 text-emerald-800 rounded-xl flex items-center justify-center font-bold shrink-0">
              <Pill className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Catálogo de Medicamentos
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                {medications.length} medicamentos en catálogo (Base Excel cordes.xlsx)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleSyncSeed}
              disabled={syncing}
              className="inline-flex items-center space-x-1.5 px-3 sm:px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer border border-slate-200"
              title="Sembrar los 58 medicamentos del Excel en Firestore"
            >
              {syncing ? (
                <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
              ) : (
                <Database className="w-4 h-4 text-emerald-700" />
              )}
              <span>Sincronizar base</span>
            </button>
            <button
              onClick={openCreateModal}
              className="inline-flex items-center space-x-1.5 px-4 sm:px-5 py-2 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-bold text-xs rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Nuevo Medicamento</span>
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-lg border border-emerald-200 flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, código o presentación..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none text-xs sm:text-sm transition-all"
          />
        </div>
      </div>

      {/* Medication List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">
            <Loader2 className="w-8 h-8 mx-auto animate-spin mb-3 text-emerald-700" />
            <p>Cargando catálogo...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <p>No se encontraron medicamentos.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm divide-y divide-slate-100">
                <thead className="bg-slate-50/70 text-slate-600">
                  <tr>
                    <th className="py-3 px-4 font-semibold text-xs uppercase">Código</th>
                    <th className="py-3 px-4 font-semibold text-xs uppercase">Medicamento</th>
                    <th className="py-3 px-4 font-semibold text-xs uppercase">Indicación</th>
                    <th className="py-3 px-4 font-semibold text-xs uppercase">Vía / Días</th>
                    <th className="py-3 px-4 font-semibold text-xs uppercase text-center">Estado</th>
                    <th className="py-3 px-4 font-semibold text-xs uppercase text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((med) => {
                    const codeDisplay = [med.code1, med.code2, med.code3].filter(Boolean).join(' / ');
                    return (
                      <tr
                        key={med.id}
                        className={`hover:bg-emerald-50/40 transition-colors ${
                          !med.active ? 'opacity-50 bg-slate-50/50' : ''
                        }`}
                      >
                        <td className="py-3 px-4 font-mono text-xs text-slate-500 font-semibold whitespace-nowrap">
                          {codeDisplay || '-'}
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-900">
                          {med.name}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600">
                          {med.defaultIndication || '-'}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                          {med.defaultRoute || 'oftálmica'} {med.defaultDays ? `• ${med.defaultDays}` : ''}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(med)}
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold cursor-pointer ${
                              med.active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {med.active ? 'Activo' : 'Inactivo'}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => openEditModal(med)}
                            className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-md transition-colors cursor-pointer"
                            title="Editar plantilla de medicamento"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile / Tablet Cards View */}
            <div className="md:hidden divide-y divide-slate-100">
              {filtered.map((med) => {
                const codeDisplay = [med.code1, med.code2, med.code3].filter(Boolean).join(' / ');
                return (
                  <div
                    key={med.id}
                    className={`p-4 space-y-2 hover:bg-emerald-50/30 transition-colors ${
                      !med.active ? 'opacity-60 bg-slate-50/50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <span className="font-bold text-sm text-slate-900 block break-words">
                          {med.name}
                        </span>
                        {codeDisplay && (
                          <span className="text-[11px] font-mono font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 inline-block">
                            {codeDisplay}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(med)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                            med.active
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {med.active ? 'Activo' : 'Inactivo'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(med)}
                          className="p-1.5 text-slate-600 hover:text-emerald-800 hover:bg-emerald-50 rounded-lg cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 space-y-0.5">
                      {med.defaultIndication && (
                        <p><strong className="text-slate-800">Dosis:</strong> {med.defaultIndication}</p>
                      )}
                      <p className="text-slate-500 text-[11px]">
                        {med.defaultRoute || 'oftálmica'} {med.defaultDays ? `• ${med.defaultDays}` : ''}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Create / Edit Medication Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-4 sm:p-6 space-y-4 border border-slate-100 animate-in fade-in zoom-in duration-150 max-h-[92dvh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center space-x-2">
                <Pill className="w-5 h-5 text-emerald-700" />
                <span>{editingMed ? 'Editar Medicamento' : 'Nuevo Medicamento'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold p-1 cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveMed} className="space-y-4 overflow-y-auto flex-1 pr-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Nombre del Medicamento *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Lagrimas artif. Sol. Oft."
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none text-xs sm:text-sm font-medium"
                />
              </div>

              {/* Codes */}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Código 1</label>
                  <input
                    type="text"
                    value={code1}
                    onChange={(e) => setCode1(e.target.value)}
                    placeholder="S"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Código 2</label>
                  <input
                    type="text"
                    value={code2}
                    onChange={(e) => setCode2(e.target.value)}
                    placeholder="1"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Código 3</label>
                  <input
                    type="text"
                    value={code3}
                    onChange={(e) => setCode3(e.target.value)}
                    placeholder="18"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs text-slate-900"
                  />
                </div>
              </div>

              {/* Indication */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Indicación por Defecto
                </label>
                <input
                  type="text"
                  value={defaultIndication}
                  onChange={(e) => setDefaultIndication(e.target.value)}
                  placeholder="Ej: 1 gota c/4 hs"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none text-xs sm:text-sm"
                />
              </div>

              {/* Route & Days */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Vía de Administración
                  </label>
                  <input
                    type="text"
                    value={defaultRoute}
                    onChange={(e) => setDefaultRoute(e.target.value)}
                    placeholder="oftálmica, oral..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Duración / Días
                  </label>
                  <input
                    type="text"
                    value={defaultDays}
                    onChange={(e) => setDefaultDays(e.target.value)}
                    placeholder="Ej: 30 días"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm"
                  />
                </div>
              </div>

              {/* Status */}
              <div className="pt-2">
                <label className="inline-flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                    className="rounded text-emerald-700 w-4 h-4 border-slate-300"
                  />
                  <span className="text-xs sm:text-sm font-medium text-slate-700">Medicamento Activo en el catálogo</span>
                </label>
              </div>

              <div className="pt-3 flex items-center justify-end space-x-3 border-t border-slate-100 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center space-x-2 px-5 py-2 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-xs font-bold rounded-lg shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Guardar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

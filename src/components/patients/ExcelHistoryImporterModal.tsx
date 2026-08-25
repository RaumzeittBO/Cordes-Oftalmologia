'use client';

import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { 
  FileSpreadsheet, 
  Upload, 
  X, 
  Check, 
  Search, 
  AlertCircle, 
  Loader2, 
  CheckCircle2
} from 'lucide-react';
import { ClinicalVisit, Patient, TreatmentItem } from '@/types';
import { searchPatients, createPatient } from '@/services/patients';
import { createVisit } from '@/services/visits';
import { getTodayDateString, formatPatientFullName } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

interface ExcelHistoryImporterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ExcelHistoryImporterModal: React.FC<ExcelHistoryImporterModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { isTestMode } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState('');

  // Extracted data
  const [anversoVisit, setAnversoVisit] = useState<Partial<ClinicalVisit> | null>(null);
  const [reversoVisit, setReversoVisit] = useState<Partial<ClinicalVisit> | null>(null);

  // Selected import options
  const [importAnverso, setImportAnverso] = useState(true);
  const [importReverso, setImportReverso] = useState(false);

  // Target Patient
  const [patientSearch, setPatientSearch] = useState('');
  const [matchedPatients, setMatchedPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isCreatingNewPatient, setIsCreatingNewPatient] = useState(false);
  const [newFirstNames, setNewFirstNames] = useState('');
  const [newPaternal, setNewPaternal] = useState('');
  const [newMaternal, setNewMaternal] = useState('');

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (patientSearch.trim()) {
      searchPatients(patientSearch, isTestMode).then(setMatchedPatients);
    } else {
      searchPatients('', isTestMode).then(setMatchedPatients);
    }
  }, [patientSearch, isTestMode]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (!uploadedFile) return;

    setFile(uploadedFile);
    setParsing(true);
    setParseError('');
    setAnversoVisit(null);
    setReversoVisit(null);

    try {
      const buffer = await uploadedFile.arrayBuffer();
      const wb = XLSX.read(buffer, { type: 'array', cellDates: true });

      const cellVal = (ws: XLSX.WorkSheet, coord: string): string => {
        const c = ws[coord];
        if (!c || c.v === undefined || c.v === null) return '';
        if (c.t === 'd' || c.v instanceof Date) {
          const d = new Date(c.v);
          return d.toISOString().split('T')[0];
        }
        return String(c.v).trim();
      };

      // 1. Parse ANVERSO
      if (wb.Sheets['ANVERSO']) {
        const ws = wb.Sheets['ANVERSO'];
        const dateRaw = cellVal(ws, 'A2') || getTodayDateString();
        const reason = cellVal(ws, 'D2') || cellVal(ws, 'B2') ? (cellVal(ws, 'D2') || 'Control') : '';
        const illness = cellVal(ws, 'D3') || '';
        const path = cellVal(ws, 'C8') || cellVal(ws, 'D8') || '';
        const ocul = cellVal(ws, 'C10') || cellVal(ws, 'D10') || '';
        const fam = cellVal(ws, 'C12') || cellVal(ws, 'D12') || '';

        const uncorrOD = cellVal(ws, 'E14') || cellVal(ws, 'D14').replace('20/', '').trim();
        const uncorrOI = cellVal(ws, 'E15') || cellVal(ws, 'D15').replace('20/', '').trim();
        const corrOD = cellVal(ws, 'K14') || cellVal(ws, 'J14').replace('OD 20/', '').trim();
        const corrOI = cellVal(ws, 'K15') || cellVal(ws, 'J15').replace('OI 20/', '').trim();

        const refrOdAc = cellVal(ws, 'E17') || '';
        const refrOdSph = cellVal(ws, 'H17') || '';
        const refrOdCyl = cellVal(ws, 'J17') || '';
        const refrOdAx = cellVal(ws, 'L17') || '';

        const refrOiAc = cellVal(ws, 'E18') || '';
        const refrOiSph = cellVal(ws, 'H18') || '';
        const refrOiCyl = cellVal(ws, 'J18') || '';
        const refrOiAx = cellVal(ws, 'L18') || '';

        const addVal = cellVal(ws, 'D19') || cellVal(ws, 'B19').replace('Cerca: ADD +', '').trim();
        const tolNote = cellVal(ws, 'G19') || '';

        const bioOD = cellVal(ws, 'D20') || '';
        const bioOI = cellVal(ws, 'D22') || '';

        const pioOD = cellVal(ws, 'D24') || cellVal(ws, 'C24').replace('OD', '').trim();
        const pioOI = cellVal(ws, 'D25') || cellVal(ws, 'C25').replace('OI', '').trim();

        const fundOD = cellVal(ws, 'D26') || '';
        const fundOI = cellVal(ws, 'D29') || '';

        const diagRaw = cellVal(ws, 'C32') || cellVal(ws, 'D32') || '';
        const diags = diagRaw
          ? diagRaw.split(/[\.,;]+/).map((s) => s.trim()).filter(Boolean)
          : [];

        // Parse treatments
        const treatments: TreatmentItem[] = [];
        const instructions: string[] = [];

        for (let r = 34; r <= 45; r++) {
          const c1 = cellVal(ws, `C${r}`);
          const c2 = cellVal(ws, `D${r}`);
          const c3 = cellVal(ws, `E${r}`);
          const name = cellVal(ws, `F${r}`) || cellVal(ws, `D${r}`);
          const ind = cellVal(ws, `H${r}`) || cellVal(ws, `J${r}`);
          const eye = cellVal(ws, `L${r}`) || cellVal(ws, `K${r}`);
          const days = cellVal(ws, `M${r}`);

          if (name && (c1 || c2 || c3 || ind)) {
            treatments.push({
              id: `imp-${r}`,
              code1: c1,
              code2: c2,
              code3: c3,
              name: name,
              indication: ind,
              eye: eye,
              days: days,
              route: 'oftálmica',
            });
          } else if (c1 && !c2 && !ind) {
            instructions.push(c1);
          }
        }

        setAnversoVisit({
          date: dateRaw.length === 10 ? dateRaw : getTodayDateString(),
          reasonForVisit: reason,
          currentIllness: illness,
          history: { pathological: path, ocular: ocul, family: fam },
          visualAcuity: {
            uncorrected: { od: uncorrOD, oi: uncorrOI },
            corrected: { od: corrOD, oi: corrOI },
          },
          refraction: {
            od: { acuity: refrOdAc, sphere: refrOdSph, cylinder: refrOdCyl, axis: refrOdAx },
            oi: { acuity: refrOiAc, sphere: refrOiSph, cylinder: refrOiCyl, axis: refrOiAx },
            add: addVal,
            toleranceNote: tolNote,
          },
          biomicroscopy: { od: bioOD, oi: bioOI },
          iop: { od: pioOD, oi: pioOI },
          fundus: { od: fundOD, oi: fundOI },
          diagnoses: diags,
          treatments: treatments,
          additionalTreatmentInstructions: instructions,
          status: 'final',
        });
      }

      // 2. Parse REVERSO
      if (wb.Sheets['REVERSO']) {
        const ws = wb.Sheets['REVERSO'];
        const dateRaw = cellVal(ws, 'A2') || getTodayDateString();
        const reason = cellVal(ws, 'D2') || 'CICLOPLEJIA';
        const illness = cellVal(ws, 'D3') || '';

        const refrOdAc = cellVal(ws, 'E5') || '';
        const refrOdSph = cellVal(ws, 'H5') || '';
        const refrOdCyl = cellVal(ws, 'J5') || '';
        const refrOdAx = cellVal(ws, 'L5') || '';

        const refrOiAc = cellVal(ws, 'E6') || '';
        const refrOiSph = cellVal(ws, 'H6') || '';
        const refrOiCyl = cellVal(ws, 'J6') || '';
        const refrOiAx = cellVal(ws, 'L6') || '';

        const tolNote = cellVal(ws, 'G7') || '';
        const bioOD = cellVal(ws, 'D9') || '';
        const bioOI = cellVal(ws, 'D11') || '';
        const fundusAO = cellVal(ws, 'D14') || '';
        const diagRaw = cellVal(ws, 'C18') || '';
        const diags = diagRaw
          ? diagRaw.split(/[\.,;]+/).map((s) => s.trim()).filter(Boolean)
          : [];

        const instructions: string[] = [];
        for (let r = 20; r <= 30; r++) {
          const val = cellVal(ws, `C${r}`) || cellVal(ws, `D${r}`);
          if (val) instructions.push(val);
        }

        setReversoVisit({
          date: dateRaw.length === 10 ? dateRaw : getTodayDateString(),
          reasonForVisit: reason,
          currentIllness: illness,
          history: { pathological: '', ocular: '', family: '' },
          visualAcuity: { uncorrected: { od: '', oi: '' }, corrected: { od: '', oi: '' } },
          refraction: {
            od: { acuity: refrOdAc, sphere: refrOdSph, cylinder: refrOdCyl, axis: refrOdAx },
            oi: { acuity: refrOiAc, sphere: refrOiSph, cylinder: refrOiCyl, axis: refrOiAx },
            add: '',
            toleranceNote: tolNote,
          },
          biomicroscopy: { od: bioOD, oi: bioOI },
          iop: { od: '', oi: '' },
          fundus: { od: '', oi: '', ao: fundusAO },
          diagnoses: diags,
          treatments: [],
          additionalTreatmentInstructions: instructions,
          status: 'final',
        });
      }
    } catch (err: any) {
      console.error(err);
      setParseError(err.message || 'Error al procesar el archivo Excel.');
    } finally {
      setParsing(false);
    }
  };

  const handleExecuteImport = async () => {
    let targetPatient = selectedPatient;

    if (isCreatingNewPatient) {
      if (!newFirstNames.trim() || !newPaternal.trim()) {
        alert('Por favor completa Nombres y Apellido Paterno para crear el paciente.');
        return;
      }
      try {
        targetPatient = await createPatient(
          {
            firstNames: newFirstNames.trim(),
            paternalSurname: newPaternal.trim(),
            maternalSurname: newMaternal.trim(),
          },
          isTestMode
        );
      } catch (err) {
        alert('Error al crear paciente.');
        return;
      }
    }

    if (!targetPatient) {
      alert('Debes seleccionar o crear un paciente para asociar la historia clínica.');
      return;
    }

    if (!importAnverso && !importReverso) {
      alert('Selecciona al menos una hoja (ANVERSO o REVERSO) para importar.');
      return;
    }

    setSaving(true);
    try {
      if (importAnverso && anversoVisit) {
        await createVisit(targetPatient.id, anversoVisit as any);
      }
      if (importReverso && reversoVisit) {
        await createVisit(targetPatient.id, reversoVisit as any);
      }

      setSuccessMsg('¡Historia clínica importada con éxito a la ficha del paciente!');
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 1200);
    } catch (err: any) {
      console.error(err);
      alert('Error al guardar la evolución en Firestore: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-4 sm:p-6 space-y-4 sm:space-y-5 border border-slate-100 animate-in fade-in zoom-in duration-150 max-h-[92dvh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                Importar Historia desde Excel
              </h3>
              <p className="text-xs text-slate-500 font-medium hidden xs:block">
                Lee y analiza hojas ANVERSO y REVERSO con vista previa
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-xl font-bold p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="space-y-4 overflow-y-auto flex-1 pr-1">
          
          {/* Step 1: File Upload */}
          <div className="border-2 border-dashed border-slate-300 hover:border-emerald-600 rounded-xl p-4 sm:p-6 text-center space-y-2.5 transition-colors bg-slate-50/50">
            <Upload className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-700 mx-auto" />
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-800 break-words">
                {file ? file.name : 'Selecciona el archivo Excel del paciente (.xlsx)'}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Compatible con la estructura de evolución CORDES
              </p>
            </div>
            <label className="inline-flex items-center space-x-2 px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-semibold text-xs rounded-lg shadow-2xs transition-colors cursor-pointer">
              <span>Examinar archivo</span>
              <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {parsing && (
            <div className="p-4 text-center text-xs text-slate-500 flex items-center justify-center space-x-2">
              <Loader2 className="w-4 h-4 text-emerald-700 animate-spin" />
              <span>Analizando celdas y estructura clínica del Excel...</span>
            </div>
          )}

          {parseError && (
            <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs flex items-center space-x-2 border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {/* Step 2: Extracted Data Preview */}
          {(anversoVisit || reversoVisit) && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Evoluciones Detectadas en el Excel
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Anverso Card */}
                {anversoVisit && (
                  <div className={`p-3.5 rounded-xl border transition-all ${
                    importAnverso
                      ? 'bg-emerald-50/50 border-emerald-300 ring-1 ring-emerald-400'
                      : 'bg-slate-50 border-slate-200 opacity-60'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <label className="inline-flex items-center space-x-2 cursor-pointer font-bold text-xs text-emerald-900">
                        <input
                          type="checkbox"
                          checked={importAnverso}
                          onChange={(e) => setImportAnverso(e.target.checked)}
                          className="rounded text-emerald-700 focus:ring-emerald-600 w-4 h-4"
                        />
                        <span>ANVERSO (Principal)</span>
                      </label>
                      <span className="text-[11px] font-mono text-slate-500">
                        {anversoVisit.date}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-slate-700">
                      <p><span className="font-semibold text-slate-900">Motivo:</span> {anversoVisit.reasonForVisit || '-'}</p>
                      {anversoVisit.currentIllness && (
                        <p className="truncate"><span className="font-semibold text-slate-900">Enfermedad:</span> {anversoVisit.currentIllness}</p>
                      )}
                      <p><span className="font-semibold text-slate-900">Diagnósticos:</span> {anversoVisit.diagnoses?.join(', ') || 'Ninguno'}</p>
                      <p><span className="font-semibold text-slate-900">Medicamentos:</span> {anversoVisit.treatments?.length || 0} detectados</p>
                    </div>
                  </div>
                )}

                {/* Reverso Card */}
                {reversoVisit && (
                  <div className={`p-3.5 rounded-xl border transition-all ${
                    importReverso
                      ? 'bg-emerald-50/50 border-emerald-300 ring-1 ring-emerald-400'
                      : 'bg-slate-50 border-slate-200 opacity-60'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <label className="inline-flex items-center space-x-2 cursor-pointer font-bold text-xs text-emerald-900">
                        <input
                          type="checkbox"
                          checked={importReverso}
                          onChange={(e) => setImportReverso(e.target.checked)}
                          className="rounded text-emerald-700 focus:ring-emerald-600 w-4 h-4"
                        />
                        <span>REVERSO (Segunda cara)</span>
                      </label>
                      <span className="text-[11px] font-mono text-slate-500">
                        {reversoVisit.date}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-slate-700">
                      <p><span className="font-semibold text-slate-900">Motivo:</span> {reversoVisit.reasonForVisit || '-'}</p>
                      <p><span className="font-semibold text-slate-900">Diagnósticos:</span> {reversoVisit.diagnoses?.join(', ') || 'Ninguno'}</p>
                      <p><span className="font-semibold text-slate-900">Indicaciones:</span> {reversoVisit.additionalTreatmentInstructions?.length || 0} líneas</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Step 3: Assign Patient */}
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  ¿A qué paciente pertenece esta historia?
                </h4>

                <div className="flex items-center space-x-4 text-xs font-semibold">
                  <label className="inline-flex items-center space-x-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="patientMode"
                      checked={!isCreatingNewPatient}
                      onChange={() => setIsCreatingNewPatient(false)}
                      className="text-emerald-700 focus:ring-emerald-600"
                    />
                    <span>Buscar paciente existente</span>
                  </label>

                  <label className="inline-flex items-center space-x-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="patientMode"
                      checked={isCreatingNewPatient}
                      onChange={() => setIsCreatingNewPatient(true)}
                      className="text-emerald-700 focus:ring-emerald-600"
                    />
                    <span>Crear nuevo paciente</span>
                  </label>
                </div>

                {!isCreatingNewPatient ? (
                  <div className="space-y-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={patientSearch}
                        onChange={(e) => setPatientSearch(e.target.value)}
                        placeholder="Buscar por nombre o apellidos..."
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                      />
                    </div>

                    <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 bg-white">
                      {matchedPatients.length === 0 ? (
                        <p className="p-3 text-xs text-slate-400 text-center">No se encontraron pacientes.</p>
                      ) : (
                        matchedPatients.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setSelectedPatient(p)}
                            className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer ${
                              selectedPatient?.id === p.id
                                ? 'bg-emerald-100 text-emerald-900 font-bold'
                                : 'hover:bg-slate-50 text-slate-800'
                            }`}
                          >
                            <span>{formatPatientFullName(p)}</span>
                            {selectedPatient?.id === p.id && <Check className="w-4 h-4 text-emerald-700" />}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Ap. Paterno *</label>
                      <input
                        type="text"
                        value={newPaternal}
                        onChange={(e) => setNewPaternal(e.target.value)}
                        placeholder="Ej: Canelas"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Ap. Materno</label>
                      <input
                        type="text"
                        value={newMaternal}
                        onChange={(e) => setNewMaternal(e.target.value)}
                        placeholder="Ej: Tardio"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nombres *</label>
                      <input
                        type="text"
                        value={newFirstNames}
                        onChange={(e) => setNewFirstNames(e.target.value)}
                        placeholder="Ej: Carlos Alberto"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-semibold flex items-center space-x-2 border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="pt-3 flex items-center justify-between border-t border-slate-100 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            Cancelar
          </button>

          {(anversoVisit || reversoVisit) && (
            <button
              type="button"
              disabled={saving || (!selectedPatient && !isCreatingNewPatient)}
              onClick={handleExecuteImport}
              className="flex items-center space-x-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-bold text-xs rounded-lg shadow-sm disabled:opacity-50 transition-colors cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>Importar e Incorporar al Historial</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

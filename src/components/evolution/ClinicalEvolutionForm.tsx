'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Save, 
  CheckCircle2, 
  Clock, 
  Printer, 
  Eye as EyeIcon, 
  ArrowLeft, 
  AlertCircle,
  FileEdit,
  Loader2,
  Calendar
} from 'lucide-react';
import { ClinicalVisit, Patient } from '@/types';
import { createVisit, updateVisit } from '@/services/visits';
import { getTodayDateString, formatPatientFullName } from '@/lib/utils';
import { MedicalHistorySection } from './MedicalHistorySection';
import { VisualAcuitySection } from './VisualAcuitySection';
import { RefractionSection } from './RefractionSection';
import { BiomicroscopySection } from './BiomicroscopySection';
import { IOPSection } from './IOPSection';
import { FundusSection } from './FundusSection';
import { DiagnosisSelector } from './DiagnosisSelector';
import { TreatmentEditor } from './TreatmentEditor';
import { PrintPreviewModal } from '@/components/print/PrintPreviewModal';

interface ClinicalEvolutionFormProps {
  patient: Patient;
  initialVisit?: ClinicalVisit;
}

export const ClinicalEvolutionForm: React.FC<ClinicalEvolutionFormProps> = ({
  patient,
  initialVisit,
}) => {
  const router = useRouter();

  // Form State
  const [date, setDate] = useState(initialVisit?.date || getTodayDateString());
  const [time, setTime] = useState(initialVisit?.time || '');
  const [reasonForVisit, setReasonForVisit] = useState(initialVisit?.reasonForVisit || '');
  const [currentIllness, setCurrentIllness] = useState(initialVisit?.currentIllness || '');
  
  const [history, setHistory] = useState(
    initialVisit?.history || { pathological: '', ocular: '', family: '' }
  );

  const [visualAcuity, setVisualAcuity] = useState(
    initialVisit?.visualAcuity || {
      uncorrected: { od: '', oi: '' },
      corrected: { od: '', oi: '' },
    }
  );

  const [refraction, setRefraction] = useState(
    initialVisit?.refraction || {
      od: { acuity: '', sphere: '', cylinder: '', axis: '' },
      oi: { acuity: '', sphere: '', cylinder: '', axis: '' },
      add: '',
      toleranceNote: '',
    }
  );

  const [biomicroscopy, setBiomicroscopy] = useState(
    initialVisit?.biomicroscopy || { od: '', oi: '' }
  );

  const [iop, setIop] = useState(
    initialVisit?.iop || { od: '', oi: '' }
  );

  const [fundus, setFundus] = useState(
    initialVisit?.fundus || { od: '', oi: '', ao: '' }
  );

  const [diagnoses, setDiagnoses] = useState<string[]>(
    initialVisit?.diagnoses || []
  );

  const [treatments, setTreatments] = useState(
    initialVisit?.treatments || []
  );

  const [instructions, setInstructions] = useState<string[]>(
    initialVisit?.additionalTreatmentInstructions || []
  );

  const [status, setStatus] = useState<'draft' | 'final'>(
    initialVisit?.status || 'draft'
  );

  // UI state
  const [isSaving, setIsSaving] = useState(false);
  const [savedVisitId, setSavedVisitId] = useState<string | undefined>(initialVisit?.id);
  const [isDirty, setIsDirty] = useState(false);
  const [saveStatusText, setSaveStatusText] = useState<'Guardado' | 'Cambios pendientes' | 'Guardando...'>('Guardado');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [printMode, setPrintMode] = useState<'anverso' | 'reverso'>('anverso');

  // Mark dirty when inputs change
  useEffect(() => {
    setIsDirty(true);
    setSaveStatusText('Cambios pendientes');
  }, [
    date,
    time,
    reasonForVisit,
    currentIllness,
    history,
    visualAcuity,
    refraction,
    biomicroscopy,
    iop,
    fundus,
    diagnoses,
    treatments,
    instructions,
  ]);

  // Prevent accidental navigation when dirty
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const currentVisitData: Omit<ClinicalVisit, 'id' | 'patientId' | 'createdAt' | 'updatedAt'> = {
    date,
    time,
    reasonForVisit,
    currentIllness,
    history,
    visualAcuity,
    refraction,
    biomicroscopy,
    iop,
    fundus,
    diagnoses,
    treatments,
    additionalTreatmentInstructions: instructions.filter((i) => i.trim().length > 0),
    status,
  };

  const handleSave = async (newStatus: 'draft' | 'final') => {
    setIsSaving(true);
    setSaveStatusText('Guardando...');
    try {
      if (savedVisitId) {
        await updateVisit(patient.id, savedVisitId, {
          ...currentVisitData,
          status: newStatus,
        });
      } else {
        const created = await createVisit(patient.id, {
          ...currentVisitData,
          status: newStatus,
        });
        setSavedVisitId(created.id);
      }
      setStatus(newStatus);
      setIsDirty(false);
      setSaveStatusText('Guardado');
    } catch (err) {
      console.error('Error saving visit:', err);
      alert('Error al guardar la evolución');
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenPrintPreview = (mode: 'anverso' | 'reverso') => {
    setPrintMode(mode);
    setIsPreviewOpen(true);
  };

  const compiledVisitForPreview: ClinicalVisit = {
    id: savedVisitId || 'temp-id',
    patientId: patient.id,
    ...currentVisitData,
    createdAt: initialVisit?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 pb-20">
      {/* Sticky Top Action Bar */}
      <div className="no-print sticky top-16 z-30 bg-white/95 backdrop-blur-md p-4 rounded-xl border border-slate-200 shadow-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <Link
            href={`/patients/${patient.id}`}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            title="Volver a ficha del paciente"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase block">
              Paciente
            </span>
            <span className="text-base font-bold text-slate-900 tracking-tight block">
              {formatPatientFullName(patient)}
            </span>
          </div>

          {/* Status badge */}
          <div className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            {saveStatusText === 'Guardando...' ? (
              <Loader2 className="w-3.5 h-3.5 text-blue-600 animate-spin" />
            ) : saveStatusText === 'Guardado' ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
            )}
            <span>{saveStatusText}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Guardar Borrador</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleSave('final')}
            className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Finalizar</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenPrintPreview('anverso')}
            className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 active:bg-blue-900 rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Vista Previa / Imprimir</span>
          </button>
        </div>
      </div>

      {/* Main Clinical Form Container */}
      <div className="space-y-6">
        
        {/* Date and Time Header Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Fecha de la Consulta *
            </label>
            <div className="relative">
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none text-sm transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Hora de la Consulta (Opcional)
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none text-sm transition-all"
            />
          </div>
        </div>

        {/* Motivo de Consulta */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase">
            Motivo de Consulta
          </label>
          <input
            type="text"
            value={reasonForVisit}
            onChange={(e) => setReasonForVisit(e.target.value)}
            placeholder="Ej: Control, Cicloplejia, Ardor ocular, Disminución de agudeza visual..."
            className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none text-base transition-all"
          />
        </div>

        {/* Enfermedad Actual */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase">
            Enfermedad Actual
          </label>
          <textarea
            rows={3}
            value={currentIllness}
            onChange={(e) => setCurrentIllness(e.target.value)}
            placeholder="Descripción del cuadro clínico actual..."
            className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none text-sm transition-all resize-y"
          />
        </div>

        {/* Antecedentes */}
        <MedicalHistorySection
          pathological={history.pathological}
          ocular={history.ocular}
          family={history.family}
          onChange={(field, val) =>
            setHistory({ ...history, [field]: val })
          }
        />

        {/* Agudeza Visual */}
        <VisualAcuitySection
          visualAcuity={visualAcuity}
          onChange={setVisualAcuity}
        />

        {/* Refracción / Lentes Lejos y Cerca */}
        <RefractionSection
          refraction={refraction}
          onChange={setRefraction}
        />

        {/* Biomicroscopía */}
        <BiomicroscopySection
          biomicroscopy={biomicroscopy}
          onChange={setBiomicroscopy}
        />

        {/* PIO */}
        <IOPSection iop={iop} onChange={setIop} />

        {/* Fondo de Ojos */}
        <FundusSection fundus={fundus} onChange={setFundus} />

        {/* Diagnósticos */}
        <DiagnosisSelector diagnoses={diagnoses} onChange={setDiagnoses} />

        {/* Tratamiento e Indicaciones */}
        <TreatmentEditor
          treatments={treatments}
          instructions={instructions}
          onChangeTreatments={setTreatments}
          onChangeInstructions={setInstructions}
        />

        {/* Bottom Save / Print Action Bar */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-xs text-slate-500">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>Última modificación: {initialVisit?.updatedAt ? new Date(initialVisit.updatedAt).toLocaleString() : 'Hoy'}</span>
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => handleSave('draft')}
              className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Guardar Borrador
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => handleSave('final')}
              className="px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              Finalizar Evolución
            </button>
            <button
              type="button"
              onClick={() => handleOpenPrintPreview('anverso')}
              className="px-6 py-2.5 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              Imprimir
            </button>
          </div>
        </div>

      </div>

      {/* Print Preview and Calibration Modal */}
      <PrintPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        visit={compiledVisitForPreview}
        initialMode={printMode}
      />
    </div>
  );
};

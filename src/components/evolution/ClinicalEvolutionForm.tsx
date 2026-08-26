'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Patient, 
  ClinicalVisit, 
  VisualAcuity, 
  Refraction, 
  Biomicroscopy, 
  IOP, 
  Fundus, 
  TreatmentItem 
} from '@/types';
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
import { 
  Save, 
  Printer, 
  ArrowLeft, 
  CheckCircle2, 
  Loader2, 
  Clock, 
  Calendar,
  Eye,
  AlertCircle
} from 'lucide-react';

interface ClinicalEvolutionFormProps {
  patient: Patient;
  initialVisit?: ClinicalVisit;
}

export const ClinicalEvolutionForm: React.FC<ClinicalEvolutionFormProps> = ({
  patient,
  initialVisit,
}) => {
  const router = useRouter();
  const isEditing = Boolean(initialVisit?.id);

  // Form State
  const [date, setDate] = useState(initialVisit?.date || getTodayDateString());
  const [time, setTime] = useState(initialVisit?.time || '');
  const [reasonForVisit, setReasonForVisit] = useState(initialVisit?.reasonForVisit || '');
  const [currentIllness, setCurrentIllness] = useState(initialVisit?.currentIllness || '');

  const [history, setHistory] = useState(
    initialVisit?.history || {
      pathological: '',
      ocular: '',
      family: '',
    }
  );

  const [visualAcuity, setVisualAcuity] = useState<VisualAcuity>(
    initialVisit?.visualAcuity || {
      uncorrected: { od: '', oi: '' },
      corrected: { od: '', oi: '' },
    }
  );

  const [refraction, setRefraction] = useState<Refraction>(
    initialVisit?.refraction || {
      od: { acuity: '', sphere: '', cylinder: '', axis: '' },
      oi: { acuity: '', sphere: '', cylinder: '', axis: '' },
      add: '',
      toleranceNote: '',
    }
  );

  const [biomicroscopy, setBiomicroscopy] = useState<Biomicroscopy>(
    initialVisit?.biomicroscopy || {
      od: '',
      oi: '',
    }
  );

  const [iop, setIop] = useState<IOP>(
    initialVisit?.iop || {
      od: '',
      oi: '',
    }
  );

  const [fundus, setFundus] = useState<Fundus>(
    initialVisit?.fundus || {
      od: '',
      oi: '',
    }
  );

  const [diagnoses, setDiagnoses] = useState<string[]>(initialVisit?.diagnoses || []);
  const [treatments, setTreatments] = useState<TreatmentItem[]>(initialVisit?.treatments || []);
  const [additionalInstructions, setAdditionalInstructions] = useState<string[]>(
    initialVisit?.additionalTreatmentInstructions || []
  );

  const [status, setStatus] = useState<'draft' | 'final'>(initialVisit?.status || 'draft');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [validationMissing, setValidationMissing] = useState<string[]>([]);

  // Validation Field Errors State
  const [fieldErrors, setFieldErrors] = useState<{
    reason?: boolean;
    illness?: boolean;
    diagnoses?: boolean;
    treatments?: boolean;
  }>({});

  // Field DOM References for Auto-Scroll
  const reasonRef = useRef<HTMLInputElement>(null);
  const illnessRef = useRef<HTMLTextAreaElement>(null);
  const diagnosesRef = useRef<HTMLDivElement>(null);
  const treatmentsRef = useRef<HTMLDivElement>(null);

  // Print Preview Modal State
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const buildVisitPayload = (): Omit<ClinicalVisit, 'id' | 'patientId' | 'createdAt' | 'updatedAt'> => ({
    date,
    time: time.trim() || undefined,
    reasonForVisit: reasonForVisit.trim(),
    currentIllness: currentIllness.trim(),
    history: {
      pathological: history.pathological.trim(),
      ocular: history.ocular.trim(),
      family: history.family.trim(),
    },
    visualAcuity,
    refraction,
    biomicroscopy: {
      od: biomicroscopy.od.trim(),
      oi: biomicroscopy.oi.trim(),
    },
    iop: {
      od: iop.od.trim(),
      oi: iop.oi.trim(),
    },
    fundus: {
      od: fundus.od.trim(),
      oi: fundus.oi.trim(),
      ao: fundus.ao?.trim() || undefined,
    },
    diagnoses,
    treatments,
    additionalTreatmentInstructions: additionalInstructions,
    status,
  });

  const handleSave = async (saveStatus: 'draft' | 'final') => {
    setErrorMsg('');
    setValidationMissing([]);

    // 1. Strict Validation ONLY when Finalizing
    if (saveStatus === 'final') {
      const missing: string[] = [];
      const errors: typeof fieldErrors = {};
      let firstRef: React.RefObject<HTMLElement | null> | null = null;

      if (!reasonForVisit.trim()) {
        missing.push('Motivo de consulta');
        errors.reason = true;
        if (!firstRef) firstRef = reasonRef;
      }

      if (!currentIllness.trim()) {
        missing.push('Enfermedad actual');
        errors.illness = true;
        if (!firstRef) firstRef = illnessRef;
      }

      if (!diagnoses || diagnoses.length === 0) {
        missing.push('Diagnóstico (agrega al menos uno)');
        errors.diagnoses = true;
        if (!firstRef) firstRef = diagnosesRef;
      }

      const hasTreatments = treatments.length > 0;
      const hasInstructions = additionalInstructions.some((i) => i.trim().length > 0);
      if (!hasTreatments && !hasInstructions) {
        missing.push('Tratamiento o Indicación clínica libre');
        errors.treatments = true;
        if (!firstRef) firstRef = treatmentsRef;
      }

      if (missing.length > 0) {
        setValidationMissing(missing);
        setFieldErrors(errors);
        
        // Auto-scroll to the first invalid field
        if (firstRef && firstRef.current) {
          firstRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if ('focus' in firstRef.current && typeof firstRef.current.focus === 'function') {
            firstRef.current.focus();
          }
        }
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        ...buildVisitPayload(),
        status: saveStatus,
      };

      if (isEditing && initialVisit?.id) {
        await updateVisit(patient.id, initialVisit.id, payload);
      } else {
        await createVisit(patient.id, payload);
      }

      setStatus(saveStatus);
      router.push(`/patients/${patient.id}`);
    } catch (err: any) {
      console.error('Error saving visit:', err);
      setErrorMsg(err.message || 'Error al guardar la evolución clínica');
    } finally {
      setSaving(false);
    }
  };

  const previewVisit: ClinicalVisit = {
    id: initialVisit?.id || 'temp-preview',
    patientId: patient.id,
    ...buildVisitPayload(),
    createdAt: initialVisit?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 pb-24 sm:pb-28">
      
      {/* Top Header Card */}
      <div className="no-print bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <Link
            href={`/patients/${patient.id}`}
            className="inline-flex items-center space-x-1.5 text-xs sm:text-sm text-slate-600 hover:text-emerald-700 font-medium transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al expediente de {patient.paternalSurname}</span>
          </Link>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {isEditing ? 'Editar Evolución Clínica' : 'Nueva Evolución Clínica'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Paciente: <strong className="text-slate-800">{formatPatientFullName(patient)}</strong>
            </p>
          </div>

          {/* Date & Time Fields */}
          <div className="flex items-center gap-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Fecha
              </label>
              <div className="relative">
                <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Hora (opcional)
              </label>
              <div className="relative">
                <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Missing Validation Error Banner */}
        {validationMissing.length > 0 && (
          <div className="p-4 bg-red-50 text-red-800 text-xs rounded-xl border border-red-200 space-y-2 animate-in fade-in duration-150">
            <div className="flex items-center space-x-2 font-bold text-sm text-red-900">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              <span>No se puede finalizar la evolución. Completa los siguientes campos obligatorios:</span>
            </div>
            <ul className="list-disc list-inside space-y-1 pl-1 text-red-700 font-medium">
              {validationMissing.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg flex items-center space-x-2 border border-red-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Main Clinical Sections Stack */}
      <div className="space-y-5">
        
        {/* Motivo y Enfermedad Actual */}
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center space-x-2 border-b border-slate-100 pb-2">
            <Eye className="w-4 h-4 text-emerald-700" />
            <span>Motivo de Consulta y Enfermedad Actual</span>
          </h3>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Motivo de Consulta *
              </label>
              <input
                ref={reasonRef}
                type="text"
                value={reasonForVisit}
                onChange={(e) => {
                  setReasonForVisit(e.target.value);
                  if (fieldErrors.reason && e.target.value.trim()) {
                    setFieldErrors((prev) => ({ ...prev, reason: false }));
                  }
                }}
                placeholder="Ej: Control, Disminución de agudeza visual, Ardor ocular..."
                className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:outline-none transition-all ${
                  fieldErrors.reason
                    ? 'border-red-400 focus:ring-red-500 bg-red-50/40 ring-1 ring-red-400'
                    : 'border-slate-300 focus:ring-emerald-600'
                }`}
              />
              {fieldErrors.reason && (
                <p className="text-[11px] font-semibold text-red-600 mt-1">
                  El motivo de consulta es obligatorio para finalizar.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Enfermedad Actual *
              </label>
              <textarea
                ref={illnessRef}
                rows={2}
                value={currentIllness}
                onChange={(e) => {
                  setCurrentIllness(e.target.value);
                  if (fieldErrors.illness && e.target.value.trim()) {
                    setFieldErrors((prev) => ({ ...prev, illness: false }));
                  }
                }}
                placeholder="Descripción del cuadro clínico del paciente..."
                className={`w-full px-3.5 py-2 bg-slate-50 border rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:outline-none transition-all ${
                  fieldErrors.illness
                    ? 'border-red-400 focus:ring-red-500 bg-red-50/40 ring-1 ring-red-400'
                    : 'border-slate-300 focus:ring-emerald-600'
                }`}
              />
              {fieldErrors.illness && (
                <p className="text-[11px] font-semibold text-red-600 mt-1">
                  La descripción del cuadro o enfermedad actual es obligatoria para finalizar.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Antecedentes */}
        <MedicalHistorySection history={history} onChange={setHistory} />

        {/* Agudeza Visual */}
        <VisualAcuitySection value={visualAcuity} onChange={setVisualAcuity} />

        {/* Refracción / Lentes Lejos */}
        <RefractionSection value={refraction} onChange={setRefraction} />

        {/* Biomicroscopía */}
        <BiomicroscopySection value={biomicroscopy} onChange={setBiomicroscopy} />

        {/* Presión Intraocular (PIO) */}
        <IOPSection value={iop} onChange={setIop} />

        {/* Fondo de Ojos */}
        <FundusSection value={fundus} onChange={setFundus} />

        {/* Diagnósticos */}
        <div ref={diagnosesRef} className={fieldErrors.diagnoses ? 'ring-2 ring-red-400 rounded-xl' : ''}>
          <DiagnosisSelector 
            value={diagnoses} 
            onChange={(d) => {
              setDiagnoses(d);
              if (fieldErrors.diagnoses && d.length > 0) {
                setFieldErrors((prev) => ({ ...prev, diagnoses: false }));
              }
            }} 
          />
          {fieldErrors.diagnoses && (
            <p className="text-[11px] font-semibold text-red-600 px-4 py-1">
              Debes registrar al menos un diagnóstico para finalizar la evolución.
            </p>
          )}
        </div>

        {/* Tratamiento e Indicaciones */}
        <div ref={treatmentsRef} className={fieldErrors.treatments ? 'ring-2 ring-red-400 rounded-xl' : ''}>
          <TreatmentEditor
            treatments={treatments}
            instructions={additionalInstructions}
            onTreatmentsChange={(t) => {
              setTreatments(t);
              if (fieldErrors.treatments && (t.length > 0 || additionalInstructions.some((i) => i.trim()))) {
                setFieldErrors((prev) => ({ ...prev, treatments: false }));
              }
            }}
            onInstructionsChange={(ins) => {
              setAdditionalInstructions(ins);
              if (fieldErrors.treatments && (treatments.length > 0 || ins.some((i) => i.trim()))) {
                setFieldErrors((prev) => ({ ...prev, treatments: false }));
              }
            }}
          />
          {fieldErrors.treatments && (
            <p className="text-[11px] font-semibold text-red-600 px-4 py-1">
              Debes registrar al menos un medicamento o una indicación clínica libre para finalizar.
            </p>
          )}
        </div>
      </div>

      {/* Floating Bottom Responsive Action Bar */}
      <div className="no-print fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-xl px-3 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          
          <button
            type="button"
            onClick={() => router.push(`/patients/${patient.id}`)}
            className="px-3 sm:px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            Cancelar
          </button>

          <div className="flex items-center space-x-2 shrink-0">
            {/* Print Preview Button */}
            <button
              type="button"
              onClick={() => setIsPreviewOpen(true)}
              className="flex items-center space-x-1.5 px-3 sm:px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm rounded-lg border border-slate-200 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 text-emerald-700" />
              <span className="hidden xs:inline">Vista Previa /</span>
              <span>Imprimir</span>
            </button>

            {/* Save as Draft */}
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('draft')}
              className="flex items-center space-x-1.5 px-3 sm:px-4 py-2.5 bg-slate-700 hover:bg-slate-800 active:bg-slate-900 text-white font-semibold text-xs sm:text-sm rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
              title="Guarda la evolución sin exigir campos obligatorios para continuar más tarde"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Guardar Borrador</span>
            </button>

            {/* Save as Final */}
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('final')}
              className="flex items-center space-x-1.5 px-3.5 sm:px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-bold text-xs sm:text-sm rounded-lg shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
              title="Valida que todos los campos requeridos estén completos y finaliza la evolución"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>Finalizar Evolución</span>
            </button>
          </div>

        </div>
      </div>

      {/* Print Preview Modal */}
      <PrintPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        visit={previewVisit}
      />
    </div>
  );
};

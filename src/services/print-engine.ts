import { ClinicalVisit, PrintCalibration } from '@/types';
import { formatDateDisplay } from '@/lib/utils';

export interface OverflowResult {
  hasOverflow: boolean;
  totalLinesNeeded: number;
  maxLinesAllowed: number;
  overflowSection?: string;
  message?: string;
}

/**
 * Calculates if a clinical visit exceeds available physical lines on ANVERSO or REVERSO.
 */
export function calculatePrintOverflow(
  visit: ClinicalVisit,
  mode: 'anverso' | 'reverso'
): OverflowResult {
  const maxLinesAllowed = mode === 'anverso' ? 44 : 44;

  let currentLine = 2; // Starts at Row 2

  // Motivo de consulta (Row 2)
  currentLine += 1;

  // Enfermedad actual
  if (visit.currentIllness?.trim()) {
    const illnessLen = visit.currentIllness.length;
    const lines = Math.max(1, Math.ceil(illnessLen / 55));
    currentLine += lines;
  }

  // ANVERSO has antecedents and visual acuity
  if (mode === 'anverso') {
    if (visit.history?.pathological?.trim()) currentLine += 1;
    if (visit.history?.ocular?.trim()) currentLine += 1;
    if (visit.history?.family?.trim()) currentLine += 1;

    // Visual acuity
    if (visit.visualAcuity?.uncorrected?.od || visit.visualAcuity?.uncorrected?.oi) {
      currentLine += 2;
    }
  }

  // Refraction / Lentes lejos
  const hasRefraction =
    visit.refraction?.od?.acuity ||
    visit.refraction?.od?.sphere ||
    visit.refraction?.oi?.acuity ||
    visit.refraction?.oi?.sphere;
  if (hasRefraction) {
    currentLine += 2; // OD and OI
    if (visit.refraction?.add || visit.refraction?.toleranceNote) {
      currentLine += 1; // Cerca / ADD
    }
  }

  // Biomicroscopy
  if (visit.biomicroscopy?.od?.trim()) {
    const lines = Math.max(1, Math.ceil(visit.biomicroscopy.od.length / 55));
    currentLine += lines;
  }
  if (visit.biomicroscopy?.oi?.trim()) {
    const lines = Math.max(1, Math.ceil(visit.biomicroscopy.oi.length / 55));
    currentLine += lines;
  }

  // PIO (Anverso)
  if (mode === 'anverso' && (visit.iop?.od?.trim() || visit.iop?.oi?.trim())) {
    currentLine += 2;
  }

  // Fondo de ojos
  if (visit.fundus?.od?.trim()) {
    const lines = Math.max(1, Math.ceil(visit.fundus.od.length / 55));
    currentLine += lines;
  }
  if (visit.fundus?.oi?.trim()) {
    const lines = Math.max(1, Math.ceil(visit.fundus.oi.length / 55));
    currentLine += lines;
  }
  if (visit.fundus?.ao?.trim()) {
    const lines = Math.max(1, Math.ceil(visit.fundus.ao.length / 55));
    currentLine += lines;
  }

  // Diagnósticos
  if (visit.diagnoses && visit.diagnoses.length > 0) {
    const diagText = visit.diagnoses.join('. ');
    const lines = Math.max(1, Math.ceil(diagText.length / 60));
    currentLine += lines;
  }

  // Tratamiento
  const treatmentsCount = (visit.treatments || []).length;
  const instructionsCount = (visit.additionalTreatmentInstructions || []).length;
  currentLine += treatmentsCount + instructionsCount;

  const hasOverflow = currentLine > maxLinesAllowed;

  return {
    hasOverflow,
    totalLinesNeeded: currentLine,
    maxLinesAllowed,
    message: hasOverflow
      ? `El contenido requiere aproximadamente ${currentLine} líneas y supera el espacio disponible (${maxLinesAllowed} líneas) en el ${mode.toUpperCase()}. Se recomienda continuar o imprimir en el reverso.`
      : undefined,
  };
}

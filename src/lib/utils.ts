import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function normalizeText(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function formatPatientFullName(patient: {
  firstNames?: string;
  paternalSurname?: string;
  maternalSurname?: string;
  spouseSurname?: string;
}): string {
  const parts: string[] = [];
  if (patient.paternalSurname?.trim()) parts.push(patient.paternalSurname.trim());
  if (patient.maternalSurname?.trim()) parts.push(patient.maternalSurname.trim());
  if (patient.spouseSurname?.trim()) parts.push(`de ${patient.spouseSurname.trim()}`);
  if (patient.firstNames?.trim()) parts.push(patient.firstNames.trim());
  return parts.join(' ') || 'Paciente sin nombre';
}

export function formatDateDisplay(dateString: string): string {
  if (!dateString) return '';
  // dateString is YYYY-MM-DD
  const parts = dateString.split('-');
  if (parts.length === 3) {
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  }
  return dateString;
}

export function calculateAge(birthDateString?: string): number | null {
  if (!birthDateString) return null;
  const parts = birthDateString.split('-');
  if (parts.length !== 3) return null;
  const birth = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age >= 0 ? age : null;
}

export function getTodayDateString(): string {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

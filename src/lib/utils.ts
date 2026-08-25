import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Normalizes text for search: removes accents/diacritics, lowercases, removes excessive whitespace
 */
export function normalizeText(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Formats a patient's full name
 */
export function formatPatientFullName(patient: {
  firstNames: string;
  paternalSurname: string;
  maternalSurname?: string;
}): string {
  const parts = [
    patient.paternalSurname,
    patient.maternalSurname,
    patient.firstNames
  ].filter(Boolean);
  return parts.join(' ').trim();
}

/**
 * Formats a date string YYYY-MM-DD into a localized friendly date e.g. "25/08/2026"
 */
export function formatDateDisplay(dateStr?: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

/**
 * Gets today's date in YYYY-MM-DD
 */
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

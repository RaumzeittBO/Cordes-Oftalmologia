import { PrintCalibration } from '@/types';

const STORAGE_KEY = 'cordes-print-calibration';

export const DEFAULT_CALIBRATION: PrintCalibration = {
  anverso: {
    offsetXmm: 0,
    offsetYmm: 0,
  },
  reverso: {
    offsetXmm: 0,
    offsetYmm: 0,
  },
};

export function getStoredCalibration(): PrintCalibration {
  if (typeof window === 'undefined') {
    return DEFAULT_CALIBRATION;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CALIBRATION;
    const parsed = JSON.parse(raw);
    return {
      anverso: {
        offsetXmm: typeof parsed.anverso?.offsetXmm === 'number' ? parsed.anverso.offsetXmm : 0,
        offsetYmm: typeof parsed.anverso?.offsetYmm === 'number' ? parsed.anverso.offsetYmm : 0,
      },
      reverso: {
        offsetXmm: typeof parsed.reverso?.offsetXmm === 'number' ? parsed.reverso.offsetXmm : 0,
        offsetYmm: typeof parsed.reverso?.offsetYmm === 'number' ? parsed.reverso.offsetYmm : 0,
      },
    };
  } catch (err) {
    console.error('Error reading calibration from localStorage:', err);
    return DEFAULT_CALIBRATION;
  }
}

export function saveCalibration(calibration: PrintCalibration): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(calibration));
  } catch (err) {
    console.error('Error saving calibration to localStorage:', err);
  }
}

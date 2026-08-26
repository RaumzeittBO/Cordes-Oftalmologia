import { Patient, ClinicalVisit } from '@/types';
import { normalizeText, formatPatientFullName } from '@/lib/utils';

const TEST_PATIENTS_KEY = 'cordes-support-test-patients';

interface TestStorageData {
  patients: Patient[];
  visits: Record<string, ClinicalVisit[]>; // patientId -> visits
}

function getStorage(): TestStorageData {
  if (typeof window === 'undefined') return { patients: [], visits: {} };
  try {
    const raw = localStorage.getItem(TEST_PATIENTS_KEY);
    if (!raw) return { patients: [], visits: {} };
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading test storage:', err);
    return { patients: [], visits: {} };
  }
}

function saveStorage(data: TestStorageData): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(TEST_PATIENTS_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Error saving test storage:', err);
  }
}

export function getTestPatients(searchQuery?: string): Patient[] {
  const data = getStorage();
  if (!searchQuery?.trim()) return data.patients;

  const norm = normalizeText(searchQuery);
  return data.patients.filter((p) => {
    const full = normalizeText(p.normalizedFullName || formatPatientFullName(p));
    const insNum = normalizeText(p.insuranceNumber || '');
    const cardNum = normalizeText(p.insuredCardNumber || '');
    return full.includes(norm) || insNum.includes(norm) || cardNum.includes(norm);
  });
}

export function getTestPatientById(id: string): Patient | null {
  const data = getStorage();
  return data.patients.find((p) => p.id === id) || null;
}

export function createTestPatient(data: Partial<Patient> & {
  firstNames: string;
  paternalSurname: string;
  maternalSurname?: string;
}): Patient {
  const store = getStorage();
  const now = new Date().toISOString();
  const id = `test-pat-${Date.now()}`;
  const fullName = formatPatientFullName(data);

  const patient: Patient = {
    id,
    firstNames: data.firstNames.trim(),
    paternalSurname: data.paternalSurname.trim(),
    maternalSurname: (data.maternalSurname || '').trim(),
    spouseSurname: (data.spouseSurname || '').trim(),
    birthDate: data.birthDate || '',
    affiliationType: data.affiliationType || 'insured',
    insuranceNumber: (data.insuranceNumber || '').trim(),
    insuredCardNumber: (data.insuredCardNumber || '').trim(),
    insuredHolderName: (data.insuredHolderName || '').trim(),
    normalizedFullName: normalizeText(fullName),
    createdAt: now,
    updatedAt: now,
    isTestPatient: true,
  };

  store.patients.unshift(patient);
  store.visits[id] = [];
  saveStorage(store);
  return patient;
}

export function updateTestPatient(id: string, data: Partial<Omit<Patient, 'id' | 'createdAt'>>): void {
  const store = getStorage();
  const idx = store.patients.findIndex((p) => p.id === id);
  if (idx !== -1) {
    const updated = {
      ...store.patients[idx],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    updated.normalizedFullName = normalizeText(formatPatientFullName(updated));
    store.patients[idx] = updated;
    saveStorage(store);
  }
}

export function deleteTestPatient(patientId: string): void {
  const store = getStorage();
  store.patients = store.patients.filter((p) => p.id !== patientId);
  delete store.visits[patientId];
  saveStorage(store);
}

export function getTestVisits(patientId: string): ClinicalVisit[] {
  const store = getStorage();
  const list = store.visits[patientId] || [];
  return list.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return (b.createdAt || '').localeCompare(a.createdAt || '');
  });
}

export function getTestVisitById(patientId: string, visitId: string): ClinicalVisit | null {
  const visits = getTestVisits(patientId);
  return visits.find((v) => v.id === visitId) || null;
}

export function createTestVisit(
  patientId: string,
  visitData: Omit<ClinicalVisit, 'id' | 'patientId' | 'createdAt' | 'updatedAt'>
): ClinicalVisit {
  const store = getStorage();
  const now = new Date().toISOString();
  const id = `test-visit-${Date.now()}`;

  const visit: ClinicalVisit = {
    id,
    patientId,
    ...visitData,
    createdAt: now,
    updatedAt: now,
    isTestVisit: true,
  };

  if (!store.visits[patientId]) store.visits[patientId] = [];
  store.visits[patientId].unshift(visit);
  saveStorage(store);
  return visit;
}

export function updateTestVisit(
  patientId: string,
  visitId: string,
  visitData: Partial<Omit<ClinicalVisit, 'id' | 'patientId' | 'createdAt'>>
): void {
  const store = getStorage();
  const list = store.visits[patientId] || [];
  const idx = list.findIndex((v) => v.id === visitId);
  if (idx !== -1) {
    list[idx] = {
      ...list[idx],
      ...visitData,
      updatedAt: new Date().toISOString(),
    };
    store.visits[patientId] = list;
    saveStorage(store);
  }
}

export function deleteTestVisit(patientId: string, visitId: string): void {
  const store = getStorage();
  if (store.visits[patientId]) {
    store.visits[patientId] = store.visits[patientId].filter((v) => v.id !== visitId);
    saveStorage(store);
  }
}

export function clearAllTestData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TEST_PATIENTS_KEY);
}

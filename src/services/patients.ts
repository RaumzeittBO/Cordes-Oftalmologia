import { collection, doc, getDoc, getDocs, setDoc, updateDoc, query, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Patient } from '@/types';
import { normalizeText, formatPatientFullName } from '@/lib/utils';
import { getTestPatients, getTestPatientById, createTestPatient } from './test-storage';

const PATIENTS_COLLECTION = 'patients';

export async function searchPatients(searchQuery: string, isTestMode: boolean = false): Promise<Patient[]> {
  if (isTestMode) {
    return getTestPatients(searchQuery);
  }

  try {
    const norm = normalizeText(searchQuery);
    const colRef = collection(db, PATIENTS_COLLECTION);
    const q = query(colRef, orderBy('paternalSurname'), limit(50));
    const snap = await getDocs(q);

    const results: Patient[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as Omit<Patient, 'id'>;
      const patient: Patient = { id: docSnap.id, ...data };
      if (!norm) {
        results.push(patient);
      } else {
        const full = normalizeText(patient.normalizedFullName || formatPatientFullName(patient));
        if (full.includes(norm)) {
          results.push(patient);
        }
      }
    });

    return results;
  } catch (err) {
    console.error('Error searching patients:', err);
    return [];
  }
}

export async function getPatientById(id: string, isTestMode: boolean = false): Promise<Patient | null> {
  if (id.startsWith('test-') || isTestMode) {
    const testPat = getTestPatientById(id);
    if (testPat) return testPat;
  }

  try {
    const docRef = doc(db, PATIENTS_COLLECTION, id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Patient, 'id'>) };
  } catch (err) {
    console.error('Error fetching patient by ID:', err);
    return null;
  }
}

export async function createPatient(
  data: {
    firstNames: string;
    paternalSurname: string;
    maternalSurname: string;
  },
  isTestMode: boolean = false
): Promise<Patient> {
  if (isTestMode) {
    return createTestPatient(data);
  }

  const colRef = collection(db, PATIENTS_COLLECTION);
  const newDocRef = doc(colRef);
  const now = new Date().toISOString();

  const fullName = formatPatientFullName(data);
  const patient: Patient = {
    id: newDocRef.id,
    firstNames: data.firstNames.trim(),
    paternalSurname: data.paternalSurname.trim(),
    maternalSurname: (data.maternalSurname || '').trim(),
    normalizedFullName: normalizeText(fullName),
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(newDocRef, patient);
  return patient;
}

export async function updatePatient(
  id: string,
  data: Partial<Omit<Patient, 'id' | 'createdAt'>>
): Promise<void> {
  if (id.startsWith('test-')) {
    // Handled in test storage if needed
    return;
  }
  const docRef = doc(db, PATIENTS_COLLECTION, id);
  const updateData: any = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  if (data.firstNames || data.paternalSurname || data.maternalSurname) {
    const full = `${data.paternalSurname || ''} ${data.maternalSurname || ''} ${data.firstNames || ''}`;
    updateData.normalizedFullName = normalizeText(full);
  }
  await updateDoc(docRef, updateData);
}

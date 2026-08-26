import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, orderBy, limit, writeBatch } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Patient } from '@/types';
import { normalizeText, formatPatientFullName } from '@/lib/utils';
import { 
  getTestPatients, 
  getTestPatientById, 
  createTestPatient, 
  updateTestPatient,
  deleteTestPatient 
} from './test-storage';

const PATIENTS_COLLECTION = 'patients';
const VISITS_SUBCOLLECTION = 'visits';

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
        const insNum = normalizeText(patient.insuranceNumber || '');
        const cardNum = normalizeText(patient.insuredCardNumber || '');
        if (full.includes(norm) || insNum.includes(norm) || cardNum.includes(norm)) {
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
  data: Partial<Patient> & {
    firstNames: string;
    paternalSurname: string;
    maternalSurname?: string;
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
    spouseSurname: (data.spouseSurname || '').trim(),
    birthDate: data.birthDate || '',
    affiliationType: data.affiliationType || 'insured',
    insuranceNumber: (data.insuranceNumber || '').trim(),
    insuredCardNumber: (data.insuredCardNumber || '').trim(),
    insuredHolderName: (data.insuredHolderName || '').trim(),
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
    updateTestPatient(id, data);
    return;
  }
  const docRef = doc(db, PATIENTS_COLLECTION, id);
  const updateData: any = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  
  // Update normalized name if any name part changed
  if (data.firstNames || data.paternalSurname || data.maternalSurname || data.spouseSurname !== undefined) {
    const full = `${data.paternalSurname || ''} ${data.maternalSurname || ''} ${data.spouseSurname ? 'de ' + data.spouseSurname : ''} ${data.firstNames || ''}`;
    updateData.normalizedFullName = normalizeText(full);
  }
  
  await updateDoc(docRef, updateData);
}

/**
 * Completely deletes a patient and all of their clinical visits (Cascade Delete).
 * Safe against orphan visits in Firestore subcollections.
 */
export async function deletePatient(patientId: string, isTestMode: boolean = false): Promise<void> {
  if (patientId.startsWith('test-') || isTestMode) {
    deleteTestPatient(patientId);
    return;
  }

  try {
    // 1. Query all visits under patients/{patientId}/visits
    const visitsRef = collection(db, PATIENTS_COLLECTION, patientId, VISITS_SUBCOLLECTION);
    const visitsSnap = await getDocs(visitsRef);

    // 2. Delete all visits in batches
    if (!visitsSnap.empty) {
      const batch = writeBatch(db);
      visitsSnap.forEach((visitDoc) => {
        batch.delete(visitDoc.ref);
      });
      await batch.commit();
    }

    // 3. Delete the patient document
    const patientRef = doc(db, PATIENTS_COLLECTION, patientId);
    await deleteDoc(patientRef);
  } catch (err: any) {
    console.error('Error deleting patient and visits:', err);
    throw new Error('Error al eliminar paciente y su historial: ' + (err.message || 'Error desconocido'));
  }
}

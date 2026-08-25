import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { ClinicalVisit } from '@/types';
import { getTestVisits, getTestVisitById, createTestVisit, updateTestVisit, deleteTestVisit } from './test-storage';

function getVisitsColRef(patientId: string) {
  return collection(db, 'patients', patientId, 'visits');
}

export async function getVisitsByPatientId(patientId: string): Promise<ClinicalVisit[]> {
  if (patientId.startsWith('test-')) {
    return getTestVisits(patientId);
  }

  try {
    const colRef = getVisitsColRef(patientId);
    const q = query(colRef, orderBy('date', 'desc'));
    const snap = await getDocs(q);

    const visits: ClinicalVisit[] = [];
    snap.forEach((docSnap) => {
      visits.push({ id: docSnap.id, ...(docSnap.data() as Omit<ClinicalVisit, 'id'>) });
    });

    return visits.sort((a, b) => {
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  } catch (err) {
    console.error('Error fetching visits for patient:', patientId, err);
    return [];
  }
}

export async function getVisitById(patientId: string, visitId: string): Promise<ClinicalVisit | null> {
  if (patientId.startsWith('test-') || visitId.startsWith('test-')) {
    return getTestVisitById(patientId, visitId);
  }

  try {
    const docRef = doc(db, 'patients', patientId, 'visits', visitId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<ClinicalVisit, 'id'>) };
  } catch (err) {
    console.error('Error fetching visit by ID:', visitId, err);
    return null;
  }
}

export async function createVisit(
  patientId: string,
  visitData: Omit<ClinicalVisit, 'id' | 'patientId' | 'createdAt' | 'updatedAt'>
): Promise<ClinicalVisit> {
  if (patientId.startsWith('test-')) {
    return createTestVisit(patientId, visitData);
  }

  const colRef = getVisitsColRef(patientId);
  const newDocRef = doc(colRef);
  const now = new Date().toISOString();

  const visit: ClinicalVisit = {
    id: newDocRef.id,
    patientId,
    ...visitData,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(newDocRef, visit);
  return visit;
}

export async function updateVisit(
  patientId: string,
  visitId: string,
  visitData: Partial<Omit<ClinicalVisit, 'id' | 'patientId' | 'createdAt'>>
): Promise<void> {
  if (patientId.startsWith('test-') || visitId.startsWith('test-')) {
    updateTestVisit(patientId, visitId, visitData);
    return;
  }

  const docRef = doc(db, 'patients', patientId, 'visits', visitId);
  await updateDoc(docRef, {
    ...visitData,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteVisit(patientId: string, visitId: string): Promise<void> {
  if (patientId.startsWith('test-') || visitId.startsWith('test-')) {
    deleteTestVisit(patientId, visitId);
    return;
  }

  const docRef = doc(db, 'patients', patientId, 'visits', visitId);
  await deleteDoc(docRef);
}

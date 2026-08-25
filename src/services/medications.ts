import { collection, doc, getDoc, getDocs, setDoc, updateDoc, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Medication } from '@/types';
import seedMedicationsData from '@/data/seed-medications.json';

const MEDICATIONS_COLLECTION = 'medications';

export async function getMedications(): Promise<Medication[]> {
  try {
    const colRef = collection(db, MEDICATIONS_COLLECTION);
    const snap = await getDocs(colRef);

    if (snap.empty) {
      // Return seed data as default fallback
      return seedMedicationsData as Medication[];
    }

    const list: Medication[] = [];
    snap.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...(docSnap.data() as Omit<Medication, 'id'>) });
    });

    // Sort by sourceRow or name
    return list.sort((a, b) => (a.sourceRow || 999) - (b.sourceRow || 999));
  } catch (err) {
    console.warn('Could not fetch medications from Firestore, using seed fallback:', err);
    return seedMedicationsData as Medication[];
  }
}

export async function seedMedicationsToFirestore(): Promise<number> {
  const colRef = collection(db, MEDICATIONS_COLLECTION);
  let count = 0;
  for (const item of seedMedicationsData) {
    const docRef = doc(colRef, item.id);
    await setDoc(docRef, item, { merge: true });
    count++;
  }
  return count;
}

export async function createMedication(
  data: Omit<Medication, 'id' | 'active'> & { active?: boolean }
): Promise<Medication> {
  const colRef = collection(db, MEDICATIONS_COLLECTION);
  const newDocRef = doc(colRef);

  const medication: Medication = {
    id: newDocRef.id,
    ...data,
    active: data.active !== undefined ? data.active : true,
  };

  await setDoc(newDocRef, medication);
  return medication;
}

export async function updateMedication(
  id: string,
  data: Partial<Omit<Medication, 'id'>>
): Promise<void> {
  const docRef = doc(db, MEDICATIONS_COLLECTION, id);
  await updateDoc(docRef, data);
}

export async function toggleMedicationActive(id: string, active: boolean): Promise<void> {
  const docRef = doc(db, MEDICATIONS_COLLECTION, id);
  await updateDoc(docRef, { active });
}

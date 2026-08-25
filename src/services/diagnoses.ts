import { collection, doc, getDoc, getDocs, setDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { DiagnosisCatalogItem } from '@/types';
import { normalizeText } from '@/lib/utils';
import seedDiagnosesData from '@/data/seed-diagnoses.json';

const DIAGNOSES_COLLECTION = 'diagnosisCatalog';

export async function getDiagnosisCatalog(): Promise<DiagnosisCatalogItem[]> {
  try {
    const colRef = collection(db, DIAGNOSES_COLLECTION);
    const snap = await getDocs(colRef);

    if (snap.empty) {
      return seedDiagnosesData as DiagnosisCatalogItem[];
    }

    const items: DiagnosisCatalogItem[] = [];
    snap.forEach((docSnap) => {
      items.push({ id: docSnap.id, ...(docSnap.data() as Omit<DiagnosisCatalogItem, 'id'>) });
    });

    return items.sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0));
  } catch (err) {
    console.warn('Could not fetch diagnoses from Firestore, using seed fallback:', err);
    return seedDiagnosesData as DiagnosisCatalogItem[];
  }
}

export async function recordDiagnosisUsage(diagnosisName: string): Promise<void> {
  const trimmed = diagnosisName.trim();
  if (!trimmed) return;

  const normalized = normalizeText(trimmed);
  const id = `diag-${normalized.replace(/[^a-z0-9]/g, '_')}`;

  try {
    const docRef = doc(db, DIAGNOSES_COLLECTION, id);
    const snap = await getDoc(docRef);
    const now = new Date().toISOString();

    if (snap.exists()) {
      await updateDoc(docRef, {
        usageCount: increment(1),
        lastUsedAt: now,
      });
    } else {
      const newItem: DiagnosisCatalogItem = {
        id,
        name: trimmed,
        normalizedName: normalized,
        usageCount: 1,
        lastUsedAt: now,
      };
      await setDoc(docRef, newItem);
    }
  } catch (err) {
    console.error('Error recording diagnosis usage:', err);
  }
}

export async function seedDiagnosesToFirestore(): Promise<number> {
  const colRef = collection(db, DIAGNOSES_COLLECTION);
  let count = 0;
  for (const item of seedDiagnosesData) {
    const docRef = doc(colRef, item.id);
    await setDoc(docRef, item, { merge: true });
    count++;
  }
  return count;
}

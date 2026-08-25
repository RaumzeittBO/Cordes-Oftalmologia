import { collection, doc, getDocs, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { ClinicalTemplate, TreatmentTemplate } from '@/types';
import seedClinicalTemplates from '@/data/seed-clinical-templates.json';
import seedTreatmentTemplates from '@/data/seed-treatment-templates.json';

const CLINICAL_TEMPLATES_COLLECTION = 'clinicalTemplates';
const TREATMENT_TEMPLATES_COLLECTION = 'treatmentTemplates';

export async function getClinicalTemplates(): Promise<ClinicalTemplate[]> {
  try {
    const colRef = collection(db, CLINICAL_TEMPLATES_COLLECTION);
    const snap = await getDocs(colRef);

    if (snap.empty) {
      return seedClinicalTemplates as ClinicalTemplate[];
    }

    const list: ClinicalTemplate[] = [];
    snap.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...(docSnap.data() as Omit<ClinicalTemplate, 'id'>) });
    });
    return list;
  } catch (err) {
    console.warn('Could not fetch clinical templates from Firestore, using seed fallback:', err);
    return seedClinicalTemplates as ClinicalTemplate[];
  }
}

export async function getTreatmentTemplates(): Promise<TreatmentTemplate[]> {
  try {
    const colRef = collection(db, TREATMENT_TEMPLATES_COLLECTION);
    const snap = await getDocs(colRef);

    if (snap.empty) {
      return seedTreatmentTemplates as TreatmentTemplate[];
    }

    const list: TreatmentTemplate[] = [];
    snap.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...(docSnap.data() as Omit<TreatmentTemplate, 'id'>) });
    });
    return list;
  } catch (err) {
    console.warn('Could not fetch treatment templates from Firestore, using seed fallback:', err);
    return seedTreatmentTemplates as TreatmentTemplate[];
  }
}

export async function seedAllTemplatesToFirestore(): Promise<{ clinical: number; treatment: number }> {
  let clinicalCount = 0;
  for (const ct of seedClinicalTemplates) {
    const docRef = doc(db, CLINICAL_TEMPLATES_COLLECTION, ct.id);
    await setDoc(docRef, ct, { merge: true });
    clinicalCount++;
  }

  let treatmentCount = 0;
  for (const tt of seedTreatmentTemplates) {
    const docRef = doc(db, TREATMENT_TEMPLATES_COLLECTION, tt.id);
    await setDoc(docRef, tt, { merge: true });
    treatmentCount++;
  }

  return { clinical: clinicalCount, treatment: treatmentCount };
}

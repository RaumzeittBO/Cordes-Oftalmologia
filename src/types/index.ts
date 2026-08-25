export type UserRole = 'doctor' | 'support';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  active: boolean;
  role: UserRole;
  createdAt: string;
}

export type AffiliationType = 'insured' | 'beneficiary';

export interface Patient {
  id: string;
  firstNames: string;
  paternalSurname: string;
  maternalSurname: string;
  spouseSurname?: string;
  normalizedFullName: string;

  birthDate?: string; // YYYY-MM-DD
  affiliationType?: AffiliationType; // 'insured' | 'beneficiary'
  insuranceNumber?: string; // Número de asegurado o beneficiario
  insuredCardNumber?: string; // C.I. (Cédula de identidad)
  insuredHolderName?: string; // Nombre completo del asegurado titular (si es beneficiario)

  createdAt: string;
  updatedAt: string;
  isTestPatient?: boolean;
}

export interface VisualAcuity {
  uncorrected: {
    od: string;
    oi: string;
  };
  corrected: {
    od: string;
    oi: string;
  };
}

export interface RefractionEye {
  acuity: string; // e.g. "20" for "20/20"
  sphere: string; // e.g. "+1.00", "-0.50"
  cylinder: string; // e.g. "-0.50"
  axis: string; // e.g. "155"
}

export interface Refraction {
  od: RefractionEye;
  oi: RefractionEye;
  add: string; // e.g. "1.50"
  toleranceNote: string; // e.g. "Tolera bien, no marea."
}

export interface Biomicroscopy {
  od: string;
  oi: string;
}

export interface IOP {
  od: string; // e.g. "14" (unit mmHg is fixed in physical form)
  oi: string; // e.g. "15"
}

export interface Fundus {
  od: string;
  oi: string;
  ao?: string; // used when AO is described
}

export interface TreatmentItem {
  id: string;
  code1?: string;
  code2?: string;
  code3?: string;
  name: string;
  indication: string;
  eye?: string; // OD, OI, AO, or empty
  days?: string; // e.g. "30 días", "7 días"
  route?: string; // e.g. "oftálmica", "oral", "Intramuscular", "EV"
}

export interface ClinicalVisit {
  id: string;
  patientId: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  reasonForVisit: string;
  currentIllness: string;
  history: {
    pathological: string;
    ocular: string;
    family: string;
  };
  visualAcuity: VisualAcuity;
  refraction: Refraction;
  biomicroscopy: Biomicroscopy;
  iop: IOP;
  fundus: Fundus;
  diagnoses: string[];
  treatments: TreatmentItem[];
  additionalTreatmentInstructions: string[];
  status: 'draft' | 'final';
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  isTestVisit?: boolean;
}

export interface Medication {
  id: string;
  code1?: string;
  code2?: string;
  code3?: string;
  name: string;
  defaultIndication?: string;
  defaultEye?: string;
  defaultDays?: string;
  defaultRoute?: string;
  active: boolean;
  sourceRow?: number;
}

export interface DiagnosisCatalogItem {
  id: string;
  name: string;
  normalizedName: string;
  usageCount: number;
  lastUsedAt: string;
}

export interface ClinicalTemplate {
  id: string;
  type: 'biomicroscopy' | 'fundus' | 'tolerance';
  label: string;
  text: string;
}

export interface TreatmentTemplate {
  id: string;
  name: string;
  medications: TreatmentItem[];
  instructions: string[];
}

export interface PrintCalibration {
  anverso: {
    offsetXmm: number;
    offsetYmm: number;
  };
  reverso: {
    offsetXmm: number;
    offsetYmm: number;
  };
}

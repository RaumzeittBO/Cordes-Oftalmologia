'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Patient, ClinicalVisit } from '@/types';
import { getPatientById } from '@/services/patients';
import { getVisitById } from '@/services/visits';
import { ClinicalEvolutionForm } from '@/components/evolution/ClinicalEvolutionForm';
import { Loader2 } from 'lucide-react';

export default function EditVisitPage() {
  const params = useParams();
  const router = useRouter();
  const patientId = params?.id as string;
  const visitId = params?.visitId as string;

  const [patient, setPatient] = useState<Patient | null>(null);
  const [visit, setVisit] = useState<ClinicalVisit | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!patientId || !visitId) return;

    Promise.all([getPatientById(patientId), getVisitById(patientId, visitId)])
      .then(([p, v]) => {
        if (!p || !v) {
          router.push(`/patients/${patientId}`);
          return;
        }
        setPatient(p);
        setVisit(v);
      })
      .finally(() => setLoading(false));
  }, [patientId, visitId, router]);

  if (loading || !patient || !visit) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-400 space-y-3">
        <Loader2 className="w-8 h-8 text-blue-700 animate-spin" />
        <p className="text-sm font-medium">Cargando evolución guardada...</p>
      </div>
    );
  }

  return <ClinicalEvolutionForm patient={patient} initialVisit={visit} />;
}

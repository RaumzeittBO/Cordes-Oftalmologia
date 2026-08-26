'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Patient, ClinicalVisit } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { getPatientById } from '@/services/patients';
import { getVisitsByPatientId } from '@/services/visits';
import { PatientHeader } from '@/components/patients/PatientHeader';
import { VisitHistoryList } from '@/components/patients/VisitHistoryList';
import { Loader2 } from 'lucide-react';

export default function PatientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const patientId = params?.id as string;
  const { isTestMode } = useAuth();

  const [patient, setPatient] = useState<Patient | null>(null);
  const [visits, setVisits] = useState<ClinicalVisit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!patientId) return;

    const loadData = async () => {
      setLoading(true);
      try {
        const p = await getPatientById(patientId, isTestMode);
        if (!p) {
          router.push('/');
          return;
        }
        setPatient(p);
        const v = await getVisitsByPatientId(patientId);
        setVisits(v);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [patientId, isTestMode, router]);

  if (loading || !patient) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-400 space-y-3">
        <Loader2 className="w-8 h-8 text-emerald-700 animate-spin" />
        <p className="text-sm font-medium">Cargando expediente del paciente...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      <PatientHeader 
        patient={patient} 
        lastVisit={visits[0]} 
        visitsCount={visits.length}
      />
      <VisitHistoryList patient={patient} visits={visits} loading={false} />
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Patient, ClinicalVisit } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { getPatientById } from '@/services/patients';
import { getVisitById } from '@/services/visits';
import { ClinicalEvolutionForm } from '@/components/evolution/ClinicalEvolutionForm';
import { getTodayDateString } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export default function NewVisitPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const patientId = params?.id as string;
  const copyFromId = searchParams.get('copyFrom');
  const { isTestMode } = useAuth();

  const [patient, setPatient] = useState<Patient | null>(null);
  const [copiedVisit, setCopiedVisit] = useState<ClinicalVisit | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!patientId) return;

    const load = async () => {
      setLoading(true);
      try {
        const p = await getPatientById(patientId, isTestMode);
        if (!p) {
          router.push('/');
          return;
        }
        setPatient(p);

        if (copyFromId) {
          const source = await getVisitById(patientId, copyFromId);
          if (source) {
            // Clone clinical data with new IDs and fresh date/draft status
            const cloned: ClinicalVisit = {
              ...source,
              id: '', // Will generate a new visit ID on save
              date: getTodayDateString(),
              time: '',
              status: 'draft',
              treatments: (source.treatments || []).map((t) => ({
                ...t,
                id: `treat-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
              })),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            setCopiedVisit(cloned);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [patientId, copyFromId, isTestMode, router]);

  if (loading || !patient) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-400 space-y-3">
        <Loader2 className="w-8 h-8 text-emerald-700 animate-spin" />
        <p className="text-sm font-medium">Preparando nueva evolución clínica...</p>
      </div>
    );
  }

  return <ClinicalEvolutionForm patient={patient} initialVisit={copiedVisit} />;
}

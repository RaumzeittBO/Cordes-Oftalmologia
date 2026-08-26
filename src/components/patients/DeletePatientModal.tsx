'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Trash2, 
  X, 
  AlertTriangle, 
  Loader2 
} from 'lucide-react';
import { Patient } from '@/types';
import { deletePatient } from '@/services/patients';
import { formatPatientFullName } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

interface DeletePatientModalProps {
  patient: Patient;
  visitsCount: number;
  isOpen: boolean;
  onClose: () => void;
}

export const DeletePatientModal: React.FC<DeletePatientModalProps> = ({
  patient,
  visitsCount,
  isOpen,
  onClose,
}) => {
  const router = useRouter();
  const { isTestMode } = useAuth();
  const [confirmationInput, setConfirmationInput] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const isConfirmed = confirmationInput.trim().toUpperCase() === 'ELIMINAR';

  const handleDelete = async () => {
    if (!isConfirmed) return;

    setDeleting(true);
    setError('');

    try {
      await deletePatient(patient.id, isTestMode);
      onClose();
      router.push('/');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error al eliminar el paciente.');
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-5 sm:p-6 space-y-4 border border-red-100 animate-in fade-in zoom-in duration-150">
        
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              Eliminar Paciente y su Historial
            </h3>
            <p className="text-xs text-red-600 font-semibold mt-0.5">
              Esta acción es irreversible y permanente
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Warning Body */}
        <div className="p-3.5 bg-red-50/80 rounded-xl border border-red-200 text-xs text-red-950 space-y-2">
          <p className="font-semibold">
            Se eliminará permanentemente a este paciente y todas sus evoluciones clínicas. Esta acción no se puede deshacer.
          </p>
          <div className="bg-white/80 p-2.5 rounded-lg border border-red-200 space-y-1 text-slate-800 font-medium">
            <p><strong className="text-slate-900">Paciente:</strong> {formatPatientFullName(patient)}</p>
            <p><strong className="text-slate-900">Consultas a eliminar:</strong> {visitsCount} {visitsCount === 1 ? 'evolución clínica' : 'evoluciones clínicas'}</p>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-100 text-red-800 text-xs rounded-lg font-semibold border border-red-300">
            {error}
          </div>
        )}

        {/* Typing Confirmation Requirement */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700">
            Para confirmar, escribe <span className="font-mono text-red-700 bg-red-50 px-1.5 py-0.5 rounded border border-red-200">ELIMINAR</span> a continuación:
          </label>
          <input
            type="text"
            value={confirmationInput}
            onChange={(e) => setConfirmationInput(e.target.value)}
            placeholder="ELIMINAR"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-bold text-slate-900 focus:ring-2 focus:ring-red-600 focus:outline-none tracking-wider uppercase"
            autoFocus
          />
        </div>

        {/* Footer Actions */}
        <div className="pt-3 flex items-center justify-between border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            Cancelar
          </button>
          
          <button
            type="button"
            disabled={!isConfirmed || deleting}
            onClick={handleDelete}
            className="inline-flex items-center space-x-1.5 px-4 py-2.5 bg-red-700 hover:bg-red-800 active:bg-red-900 text-white text-xs font-bold rounded-lg shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {deleting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Eliminando historial...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>Eliminar paciente y todo su historial</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

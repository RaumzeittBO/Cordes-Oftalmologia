'use client';

import React, { useState } from 'react';
import { Patient, AffiliationType } from '@/types';
import { updatePatient } from '@/services/patients';
import { 
  UserCheck, 
  X, 
  Check, 
  Loader2, 
  ShieldCheck, 
  CreditCard, 
  Calendar,
  User
} from 'lucide-react';

interface EditPatientModalProps {
  patient: Patient;
  isOpen: boolean;
  onClose: () => void;
  onPatientUpdated: (updated: Patient) => void;
}

export const EditPatientModal: React.FC<EditPatientModalProps> = ({
  patient,
  isOpen,
  onClose,
  onPatientUpdated,
}) => {
  const [firstNames, setFirstNames] = useState(patient.firstNames || '');
  const [paternalSurname, setPaternalSurname] = useState(patient.paternalSurname || '');
  const [maternalSurname, setMaternalSurname] = useState(patient.maternalSurname || '');
  const [spouseSurname, setSpouseSurname] = useState(patient.spouseSurname || '');
  const [birthDate, setBirthDate] = useState(patient.birthDate || '');
  const [affiliationType, setAffiliationType] = useState<AffiliationType>(patient.affiliationType || 'insured');
  const [insuranceNumber, setInsuranceNumber] = useState(patient.insuranceNumber || '');
  const [insuredCardNumber, setInsuredCardNumber] = useState(patient.insuredCardNumber || '');
  const [insuredHolderName, setInsuredHolderName] = useState(patient.insuredHolderName || '');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstNames.trim() || !paternalSurname.trim()) {
      setError('Nombres y Apellido Paterno son obligatorios.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const updateData = {
        firstNames: firstNames.trim(),
        paternalSurname: paternalSurname.trim(),
        maternalSurname: maternalSurname.trim(),
        spouseSurname: spouseSurname.trim(),
        birthDate: birthDate || '',
        affiliationType: affiliationType,
        insuranceNumber: insuranceNumber.trim(),
        insuredCardNumber: insuredCardNumber.trim(),
        insuredHolderName: affiliationType === 'beneficiary' ? insuredHolderName.trim() : '',
      };

      await updatePatient(patient.id, updateData);

      onPatientUpdated({
        ...patient,
        ...updateData,
      });
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error al actualizar datos del paciente');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-5 border border-slate-100 animate-in fade-in zoom-in duration-150 max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Ficha Administrativa del Paciente
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Modifica los datos personales y de afiliación al seguro CORDES
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-xl font-bold p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 text-xs bg-red-50 text-red-700 rounded-lg border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto flex-1 pr-1">
          
          {/* Section: Datos Personales */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
              <User className="w-3.5 h-3.5 text-emerald-700" />
              <span>Datos Personales</span>
            </h4>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Apellido Paterno *
                </label>
                <input
                  type="text"
                  required
                  value={paternalSurname}
                  onChange={(e) => setPaternalSurname(e.target.value)}
                  placeholder="Ej: Canelas"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Apellido Materno
                </label>
                <input
                  type="text"
                  value={maternalSurname}
                  onChange={(e) => setMaternalSurname(e.target.value)}
                  placeholder="Ej: Tardio"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 text-xs text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Apellido de Casada (opcional)
                </label>
                <input
                  type="text"
                  value={spouseSurname}
                  onChange={(e) => setSpouseSurname(e.target.value)}
                  placeholder="Ej: de Rojas"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombres *
                </label>
                <input
                  type="text"
                  required
                  value={firstNames}
                  onChange={(e) => setFirstNames(e.target.value)}
                  placeholder="Ej: Carlos Alberto"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 text-xs text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Fecha de Nacimiento
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 text-xs text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Section: Seguro CORDES */}
          <div className="pt-3 border-t border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Seguro y Afiliación CORDES</span>
            </h4>

            {/* Tipo de afiliación */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tipo de Afiliación
              </label>
              <div className="flex items-center space-x-4 text-xs font-semibold">
                <label className={`flex items-center space-x-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors ${
                  affiliationType === 'insured'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}>
                  <input
                    type="radio"
                    name="editAffiliationType"
                    checked={affiliationType === 'insured'}
                    onChange={() => setAffiliationType('insured')}
                    className="text-emerald-700 focus:ring-emerald-600"
                  />
                  <span>Asegurado Titular</span>
                </label>

                <label className={`flex items-center space-x-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors ${
                  affiliationType === 'beneficiary'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}>
                  <input
                    type="radio"
                    name="editAffiliationType"
                    checked={affiliationType === 'beneficiary'}
                    onChange={() => setAffiliationType('beneficiary')}
                    className="text-emerald-700 focus:ring-emerald-600"
                  />
                  <span>Beneficiario</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  N.º de Asegurado / Beneficiario
                </label>
                <input
                  type="text"
                  value={insuranceNumber}
                  onChange={(e) => setInsuranceNumber(e.target.value)}
                  placeholder="Ej: 123456-CB"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  N.º de Carnet (C.I.)
                </label>
                <input
                  type="text"
                  value={insuredCardNumber}
                  onChange={(e) => setInsuredCardNumber(e.target.value)}
                  placeholder="Ej: 4567890 Cbba"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 text-xs text-slate-900"
                />
              </div>
            </div>

            {/* If Beneficiary: Name of Holder */}
            {affiliationType === 'beneficiary' && (
              <div className="animate-in fade-in duration-150">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre Completo del Asegurado Titular
                </label>
                <input
                  type="text"
                  value={insuredHolderName}
                  onChange={(e) => setInsuredHolderName(e.target.value)}
                  placeholder="Ej: Mario Canelas Fernandez"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 text-xs text-slate-900"
                />
              </div>
            )}
          </div>

          <div className="pt-4 flex items-center justify-end space-x-3 border-t border-slate-100 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center space-x-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-xs font-bold rounded-lg shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>Guardar Cambios</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

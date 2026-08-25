'use client';

import React from 'react';
import { ClinicalVisit, PrintCalibration } from '@/types';
import { formatDateDisplay } from '@/lib/utils';

interface PrintReversoProps {
  visit: ClinicalVisit;
  calibration?: PrintCalibration;
  showBackground?: boolean;
}

export const PrintReverso: React.FC<PrintReversoProps> = ({
  visit,
  calibration,
  showBackground = false,
}) => {
  const offsetXmm = calibration?.reverso?.offsetXmm || 0;
  const offsetYmm = calibration?.reverso?.offsetYmm || 0;

  // Convert mm offset to pt (1 mm = 2.83465 pt)
  const offsetXpt = offsetXmm * 2.83465;
  const offsetYpt = offsetYmm * 2.83465;

  // Row heights and baseline positions in pt for REVERSO
  const TOP_MARGIN_PT = 54.0; // 0.75 in = 19.05 mm
  const LEFT_MARGIN_PT = 18.0; // 0.25 in = 6.35 mm
  const ROW1_HEIGHT_PT = 131.4; // Starts higher than Anverso!
  const ROW_HEIGHT_PT = 16.95;

  const getRowTop = (rowNum: number) => {
    return TOP_MARGIN_PT + ROW1_HEIGHT_PT + (rowNum - 2) * ROW_HEIGHT_PT + offsetYpt;
  };

  const getColLeft = (colOffsetPt: number) => {
    return LEFT_MARGIN_PT + colOffsetPt + offsetXpt;
  };

  const hasRefraction =
    visit.refraction?.od?.acuity ||
    visit.refraction?.od?.sphere ||
    visit.refraction?.od?.cylinder ||
    visit.refraction?.od?.axis ||
    visit.refraction?.oi?.acuity ||
    visit.refraction?.oi?.sphere ||
    visit.refraction?.oi?.cylinder ||
    visit.refraction?.oi?.axis;

  const hasDiagnoses = visit.diagnoses && visit.diagnoses.length > 0;
  const hasTreatments = (visit.treatments && visit.treatments.length > 0) || (visit.additionalTreatmentInstructions && visit.additionalTreatmentInstructions.length > 0);

  return (
    <div
      className="print-sheet relative font-calibri text-[11pt] leading-[16.95pt] text-black select-none"
      style={{
        width: '8.5in',
        height: '13in',
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#ffffff',
      }}
    >
      {/* Background physical template overlay for preview check (hidden in print) */}
      {showBackground && (
        <div
          className="template-background absolute inset-0 pointer-events-none opacity-20 z-0 bg-contain bg-no-repeat bg-top"
          style={{
            backgroundImage: `url('/images/reverso_template.png')`,
            display: 'block',
          }}
        />
      )}

      <div className="print-content relative z-10 w-full h-full">
        {/* ROW 2: Fecha y Motivo de Consulta */}
        <div
          className="absolute"
          style={{
            top: `${getRowTop(2)}pt`,
            left: `${getColLeft(0)}pt`,
            width: '120pt',
          }}
        >
          {formatDateDisplay(visit.date)}
        </div>

        {visit.reasonForVisit && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(2)}pt`,
                left: `${getColLeft(128)}pt`,
                width: '115pt',
              }}
            >
              Motivo de consulta:
            </div>
            <div
              className="absolute font-normal"
              style={{
                top: `${getRowTop(2)}pt`,
                left: `${getColLeft(248)}pt`,
                width: '330pt',
              }}
            >
              {visit.reasonForVisit}
            </div>
          </>
        )}

        {/* ROW 3: Enfermedad Actual */}
        {visit.currentIllness && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(3)}pt`,
                left: `${getColLeft(128)}pt`,
                width: '115pt',
              }}
            >
              Enfermedad actual:
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(3)}pt`,
                left: `${getColLeft(248)}pt`,
                width: '330pt',
                lineHeight: '16.95pt',
              }}
            >
              {visit.currentIllness}
            </div>
          </>
        )}

        {/* ROW 5-6: LENTES LEJOS CON TABLA COMPLETA, BORDES Y RELLENO GRIS */}
        {hasRefraction && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(5)}pt`,
                left: `${getColLeft(128)}pt`,
                width: '90pt',
              }}
            >
              Lentes lejos:
            </div>

            {/* Tabla Lentes Lejos Reverso */}
            <div
              className="absolute border border-black text-center"
              style={{
                top: `${getRowTop(5)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '356pt',
                height: `${ROW_HEIGHT_PT * 2}pt`,
              }}
            >
              {/* Row OD (Gray fill #d9d9d9) */}
              <div
                className="flex items-center border-b border-black font-normal"
                style={{
                  height: `${ROW_HEIGHT_PT}pt`,
                  backgroundColor: '#d9d9d9',
                }}
              >
                <div className="w-[26pt] border-r border-black">OD</div>
                <div className="w-[76pt] border-r border-black text-left pl-1">
                  20/{visit.refraction.od.acuity || ''}
                </div>
                <div className="w-[83pt] border-r border-black text-left pl-1">
                  Esf. {visit.refraction.od.sphere || ''}
                </div>
                <div className="w-[71pt] border-r border-black text-left pl-1">
                  Cil. {visit.refraction.od.cylinder || ''}
                </div>
                <div className="w-[100pt] text-left pl-1">
                  Eje {visit.refraction.od.axis || ''}
                </div>
              </div>

              {/* Row OI (White fill #ffffff) */}
              <div
                className="flex items-center font-normal"
                style={{
                  height: `${ROW_HEIGHT_PT}pt`,
                  backgroundColor: '#ffffff',
                }}
              >
                <div className="w-[26pt] border-r border-black">OI</div>
                <div className="w-[76pt] border-r border-black text-left pl-1">
                  20/{visit.refraction.oi.acuity || ''}
                </div>
                <div className="w-[83pt] border-r border-black text-left pl-1">
                  Esf. {visit.refraction.oi.sphere || ''}
                </div>
                <div className="w-[71pt] border-r border-black text-left pl-1">
                  Cil. {visit.refraction.oi.cylinder || ''}
                </div>
                <div className="w-[100pt] text-left pl-1">
                  Eje {visit.refraction.oi.axis || ''}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ROW 7: Tolera bien, no marea */}
        {visit.refraction?.toleranceNote && (
          <div
            className="absolute"
            style={{
              top: `${getRowTop(7)}pt`,
              left: `${getColLeft(324)}pt`,
              width: '250pt',
            }}
          >
            {visit.refraction.toleranceNote}
          </div>
        )}

        {/* ROW 9: Biomicroscopía OD */}
        {visit.biomicroscopy?.od && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(9)}pt`,
                left: `${getColLeft(128)}pt`,
                width: '90pt',
              }}
            >
              Biomicroscopía:
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(9)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '24pt',
              }}
            >
              OD
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(9)}pt`,
                left: `${getColLeft(248)}pt`,
                width: '330pt',
                lineHeight: '16.95pt',
              }}
            >
              {visit.biomicroscopy.od}
            </div>
          </>
        )}

        {/* ROW 11: Biomicroscopía OI */}
        {visit.biomicroscopy?.oi && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(11)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '24pt',
              }}
            >
              OI
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(11)}pt`,
                left: `${getColLeft(248)}pt`,
                width: '330pt',
                lineHeight: '16.95pt',
              }}
            >
              {visit.biomicroscopy.oi}
            </div>
          </>
        )}

        {/* ROW 14: Fondo de ojos */}
        {(visit.fundus?.od || visit.fundus?.ao) && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(14)}pt`,
                left: `${getColLeft(128)}pt`,
                width: '90pt',
              }}
            >
              Fondo de ojos:
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(14)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '24pt',
              }}
            >
              {visit.fundus.ao ? 'AO' : 'OD'}
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(14)}pt`,
                left: `${getColLeft(248)}pt`,
                width: '330pt',
                lineHeight: '16.95pt',
              }}
            >
              {visit.fundus.ao || visit.fundus.od}
            </div>
          </>
        )}

        {/* ROW 18: Diagnóstico */}
        {hasDiagnoses && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(18)}pt`,
                left: `${getColLeft(128)}pt`,
                width: '90pt',
              }}
            >
              Diagnóstico (s):
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(18)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '350pt',
                lineHeight: '16.95pt',
              }}
            >
              {visit.diagnoses.join('. ')}
            </div>
          </>
        )}

        {/* ROW 20 onwards: Tratamiento */}
        {hasTreatments && (
          <div
            className="absolute"
            style={{
              top: `${getRowTop(20)}pt`,
              left: `${getColLeft(128)}pt`,
              width: '90pt',
            }}
          >
            Tratamiento:
          </div>
        )}

        {/* Medication lines in REVERSO */}
        {(visit.treatments || []).map((t, idx) => {
          const rowNum = 20 + idx;
          return (
            <div
              key={t.id || idx}
              className="absolute flex items-baseline"
              style={{
                top: `${getRowTop(rowNum)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '355pt',
                height: `${ROW_HEIGHT_PT}pt`,
              }}
            >
              {/* Code */}
              {(t.code1 || t.code2 || t.code3) && (
                <div className="w-[50pt] shrink-0 font-normal">
                  {[t.code1, t.code2, t.code3].filter(Boolean).join(' ')}
                </div>
              )}
              {/* Medication Name */}
              <div className="w-[125pt] shrink-0 truncate pr-1">
                {t.name}
              </div>
              {/* Indication */}
              <div className="w-[100pt] shrink-0 truncate pr-1">
                {t.indication}
              </div>
              {/* Eye */}
              <div className="w-[28pt] shrink-0 text-center">
                {t.eye || ''}
              </div>
              {/* Days */}
              <div className="w-[50pt] shrink-0 text-right truncate">
                {t.days || ''}
              </div>
            </div>
          );
        })}

        {/* Additional instructions in REVERSO */}
        {(visit.additionalTreatmentInstructions || []).map((inst, idx) => {
          const rowNum = 20 + (visit.treatments || []).length + idx;
          return (
            <div
              key={idx}
              className="absolute truncate"
              style={{
                top: `${getRowTop(rowNum)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '355pt',
                height: `${ROW_HEIGHT_PT}pt`,
              }}
            >
              {inst}
            </div>
          );
        })}
      </div>
    </div>
  );
};

'use client';

import React from 'react';
import { ClinicalVisit, PrintCalibration } from '@/types';
import { formatDateDisplay } from '@/lib/utils';

interface PrintAnversoProps {
  visit: ClinicalVisit;
  calibration?: PrintCalibration;
  showBackground?: boolean;
}

export const PrintAnverso: React.FC<PrintAnversoProps> = ({
  visit,
  calibration,
  showBackground = false,
}) => {
  const offsetXmm = calibration?.anverso?.offsetXmm || 0;
  const offsetYmm = calibration?.anverso?.offsetYmm || 0;

  // Convert mm offset to pt (1 mm = 2.83465 pt)
  const offsetXpt = offsetXmm * 2.83465;
  const offsetYpt = offsetYmm * 2.83465;

  // Row heights and baseline positions in pt
  const TOP_MARGIN_PT = 53.86; // 0.748 in = 19.0 mm
  const LEFT_MARGIN_PT = 17.0;  // 0.236 in = 6.0 mm
  const ROW1_HEIGHT_PT = 202.2;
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

  const hasPIO = visit.iop?.od || visit.iop?.oi;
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
            backgroundImage: `url('/images/anverso_template.jpg')`,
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

        {/* ROW 3..6: Enfermedad Actual */}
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

        {/* ROW 8: A. Patológicos */}
        {visit.history?.pathological && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(8)}pt`,
                left: `${getColLeft(128)}pt`,
                width: '90pt',
              }}
            >
              A. Patológicos:
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(8)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '350pt',
              }}
            >
              {visit.history.pathological}
            </div>
          </>
        )}

        {/* ROW 10: A. Oculares */}
        {visit.history?.ocular && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(10)}pt`,
                left: `${getColLeft(128)}pt`,
                width: '90pt',
              }}
            >
              A. Oculares:
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(10)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '350pt',
              }}
            >
              {visit.history.ocular}
            </div>
          </>
        )}

        {/* ROW 12: A. Heredofamiliares */}
        {visit.history?.family && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(12)}pt`,
                left: `${getColLeft(128)}pt`,
                width: '115pt',
              }}
            >
              A. Heredofamiliares:
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(12)}pt`,
                left: `${getColLeft(248)}pt`,
                width: '330pt',
              }}
            >
              {visit.history.family}
            </div>
          </>
        )}

        {/* ROW 14-15: AGUDEZA VISUAL CON TABLAS, BORDES Y RELLENO GRIS */}
        {(visit.visualAcuity?.uncorrected?.od || visit.visualAcuity?.uncorrected?.oi) && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(14)}pt`,
                left: `${getColLeft(128)}pt`,
                width: '90pt',
              }}
            >
              Agudeza visual sin corrección:
            </div>

            {/* Tabla Sin Corrección */}
            <div
              className="absolute border border-black text-center"
              style={{
                top: `${getRowTop(14)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '102pt',
                height: `${ROW_HEIGHT_PT * 2}pt`,
              }}
            >
              {/* Row OD (Gray fill) */}
              <div
                className="flex items-center border-b border-black"
                style={{
                  height: `${ROW_HEIGHT_PT}pt`,
                  backgroundColor: '#d9d9d9',
                }}
              >
                <div className="w-[26pt] border-r border-black font-normal">OD</div>
                <div className="flex-1 text-left pl-1">
                  20/{visit.visualAcuity.uncorrected.od || ''}
                </div>
              </div>
              {/* Row OI (White fill) */}
              <div
                className="flex items-center"
                style={{
                  height: `${ROW_HEIGHT_PT}pt`,
                  backgroundColor: '#ffffff',
                }}
              >
                <div className="w-[26pt] border-r border-black font-normal">OI</div>
                <div className="flex-1 text-left pl-1">
                  20/{visit.visualAcuity.uncorrected.oi || ''}
                </div>
              </div>
            </div>
          </>
        )}

        {(visit.visualAcuity?.corrected?.od || visit.visualAcuity?.corrected?.oi) && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(14)}pt`,
                left: `${getColLeft(334)}pt`,
                width: '110pt',
              }}
            >
              Agudeza visual con corrección:
            </div>

            {/* Tabla Con Corrección */}
            <div
              className="absolute border border-black"
              style={{
                top: `${getRowTop(14)}pt`,
                left: `${getColLeft(451)}pt`,
                width: '107pt',
                height: `${ROW_HEIGHT_PT * 2}pt`,
              }}
            >
              {/* Row OD (Gray fill) */}
              <div
                className="flex items-center pl-2 border-b border-black font-normal"
                style={{
                  height: `${ROW_HEIGHT_PT}pt`,
                  backgroundColor: '#d9d9d9',
                }}
              >
                OD 20/{visit.visualAcuity.corrected.od || ''}
              </div>
              {/* Row OI (White fill) */}
              <div
                className="flex items-center pl-2 font-normal"
                style={{
                  height: `${ROW_HEIGHT_PT}pt`,
                  backgroundColor: '#ffffff',
                }}
              >
                OI 20/{visit.visualAcuity.corrected.oi || ''}
              </div>
            </div>
          </>
        )}

        {/* ROW 17-18: LENTES LEJOS CON TABLA COMPLETA, BORDES Y RELLENO GRIS */}
        {hasRefraction && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(17)}pt`,
                left: `${getColLeft(128)}pt`,
                width: '90pt',
              }}
            >
              Lentes lejos:
            </div>

            {/* Tabla Lentes Lejos */}
            <div
              className="absolute border border-black text-center"
              style={{
                top: `${getRowTop(17)}pt`,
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

        {/* ROW 19: Cerca: ADD + & Tolera bien */}
        {visit.refraction?.add && (
          <div
            className="absolute"
            style={{
              top: `${getRowTop(19)}pt`,
              left: `${getColLeft(128)}pt`,
              width: '180pt',
            }}
          >
            Cerca: ADD +{visit.refraction.add}
          </div>
        )}

        {visit.refraction?.toleranceNote && (
          <div
            className="absolute"
            style={{
              top: `${getRowTop(19)}pt`,
              left: `${getColLeft(324)}pt`,
              width: '250pt',
            }}
          >
            {visit.refraction.toleranceNote}
          </div>
        )}

        {/* ROW 20: Biomicroscopía OD */}
        {visit.biomicroscopy?.od && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(20)}pt`,
                left: `${getColLeft(128)}pt`,
                width: '90pt',
              }}
            >
              Biomicroscopía:
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(20)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '24pt',
              }}
            >
              OD
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(20)}pt`,
                left: `${getColLeft(248)}pt`,
                width: '330pt',
                lineHeight: '16.95pt',
              }}
            >
              {visit.biomicroscopy.od}
            </div>
          </>
        )}

        {/* ROW 22: Biomicroscopía OI */}
        {visit.biomicroscopy?.oi && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(22)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '24pt',
              }}
            >
              OI
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(22)}pt`,
                left: `${getColLeft(248)}pt`,
                width: '330pt',
                lineHeight: '16.95pt',
              }}
            >
              {visit.biomicroscopy.oi}
            </div>
          </>
        )}

        {/* ROW 24: PIO OD */}
        {hasPIO && (
          <div
            className="absolute"
            style={{
              top: `${getRowTop(24)}pt`,
              left: `${getColLeft(128)}pt`,
              width: '90pt',
            }}
          >
            PIO:
          </div>
        )}

        {visit.iop?.od && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(24)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '24pt',
              }}
            >
              OD
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(24)}pt`,
                left: `${getColLeft(255)}pt`,
                width: '70pt',
              }}
            >
              {visit.iop.od} mmHg
            </div>
          </>
        )}

        {/* ROW 25: PIO OI */}
        {visit.iop?.oi && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(25)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '24pt',
              }}
            >
              OI
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(25)}pt`,
                left: `${getColLeft(255)}pt`,
                width: '70pt',
              }}
            >
              {visit.iop.oi} mmHg
            </div>
          </>
        )}

        {/* ROW 26: Fondo de ojos OD */}
        {visit.fundus?.od && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(26)}pt`,
                left: `${getColLeft(128)}pt`,
                width: '90pt',
              }}
            >
              Fondo de ojos:
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(26)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '24pt',
              }}
            >
              OD
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(26)}pt`,
                left: `${getColLeft(248)}pt`,
                width: '330pt',
                lineHeight: '16.95pt',
              }}
            >
              {visit.fundus.od}
            </div>
          </>
        )}

        {/* ROW 29: Fondo de ojos OI */}
        {visit.fundus?.oi && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(29)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '24pt',
              }}
            >
              OI
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(29)}pt`,
                left: `${getColLeft(248)}pt`,
                width: '330pt',
                lineHeight: '16.95pt',
              }}
            >
              {visit.fundus.oi}
            </div>
          </>
        )}

        {/* ROW 32: Diagnósticos */}
        {hasDiagnoses && (
          <>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(32)}pt`,
                left: `${getColLeft(128)}pt`,
                width: '90pt',
              }}
            >
              Diagnóstico (s):
            </div>
            <div
              className="absolute"
              style={{
                top: `${getRowTop(32)}pt`,
                left: `${getColLeft(222)}pt`,
                width: '350pt',
                lineHeight: '16.95pt',
              }}
            >
              {visit.diagnoses.join('. ')}
            </div>
          </>
        )}

        {/* ROW 34 onwards: Tratamiento */}
        {hasTreatments && (
          <div
            className="absolute"
            style={{
              top: `${getRowTop(34)}pt`,
              left: `${getColLeft(128)}pt`,
              width: '90pt',
            }}
          >
            Tratamiento:
          </div>
        )}

        {/* Medication lines */}
        {(visit.treatments || []).map((t, idx) => {
          const rowNum = 34 + idx;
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
              {/* Days / Duration */}
              <div className="w-[50pt] shrink-0 text-right truncate">
                {t.days || ''}
              </div>
            </div>
          );
        })}

        {/* Additional instructions */}
        {(visit.additionalTreatmentInstructions || []).map((inst, idx) => {
          const rowNum = 34 + (visit.treatments || []).length + idx;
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

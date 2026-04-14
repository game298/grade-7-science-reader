import React, { useEffect, useRef, useState } from 'react';
import { ADVERSE_EVENTS, NABZ_PARAMS } from '../../constants';
import { usePatient } from '../../context/PatientContext';
import {
  BinaryChoiceLine,
  ScreeningCriteriaTable,
  StatementCheckboxLine,
  getVacantFieldClass,
  getVacantSelectionClass,
  negativeStatusClass,
  positiveStatusClass,
  selectionInputClass,
  useVacantFieldStyling,
} from './SelectionControls';
import { InvestigationImportPanel, LabFieldInput } from './LabImportControls';
import { useLabImport } from '../../context/LabImportContext';

const STUDY_TITLE =
  'Comparative Clinical Validation study of Unani Pharmacopoeial formulation Itrifal-e-Muqil Mullaiyan & Roghan e Babuna Qawi vs Habb-e-Suranjan & Roghan e Suranjan in Waja ul Mafasil (Rheumatoid Arthritis)';
const PROTOCOL_NO = 'WF/RA/IMM/RBQ/HS/RS/CLNVAL/CCRUM/23-24';
const PAGE_CLASS =
  'a4-page bg-white p-8 shadow-sm border border-gray-200 text-sm font-serif text-black space-y-6';
const checkboxClass = selectionInputClass;
const cellCheckboxClass =
  'flex min-h-[44px] w-full items-center gap-2 px-2 py-2 text-left transition-colors hover:bg-gray-50';

const getMappedFieldClass = getVacantFieldClass;
const getMappedSelectionClass = getVacantSelectionClass;

type RAWorkflowContextValue = {
  jointInvolvement: number | null;
  setJointInvolvement: React.Dispatch<React.SetStateAction<number | null>>;
  serology: number | null;
  setSerology: React.Dispatch<React.SetStateAction<number | null>>;
  acutePhase: number | null;
  setAcutePhase: React.Dispatch<React.SetStateAction<number | null>>;
  duration: number | null;
  setDuration: React.Dispatch<React.SetStateAction<number | null>>;
  pga: number;
  setPga: React.Dispatch<React.SetStateAction<number>>;
  esr: string;
  setEsr: React.Dispatch<React.SetStateAction<string>>;
  raFactorInput: string;
  setRaFactorInput: React.Dispatch<React.SetStateAction<string>>;
  antiCcpInput: string;
  setAntiCcpInput: React.Dispatch<React.SetStateAction<string>>;
  acrCrpInput: string;
  setAcrCrpInput: React.Dispatch<React.SetStateAction<string>>;
  acrEsrInput: string;
  setAcrEsrInput: React.Dispatch<React.SetStateAction<string>>;
  rfUpperLimit: string;
  setRfUpperLimit: React.Dispatch<React.SetStateAction<string>>;
  acpaUpperLimit: string;
  setAcpaUpperLimit: React.Dispatch<React.SetStateAction<string>>;
  crpUpperLimit: string;
  setCrpUpperLimit: React.Dispatch<React.SetStateAction<string>>;
  esrUpperLimit: string;
  setEsrUpperLimit: React.Dispatch<React.SetStateAction<string>>;
  symptomDurationValue: string;
  setSymptomDurationValue: React.Dispatch<React.SetStateAction<string>>;
  symptomDurationUnit: 'days' | 'weeks' | 'months' | 'years';
  setSymptomDurationUnit: React.Dispatch<React.SetStateAction<'days' | 'weeks' | 'months' | 'years'>>;
  jointState: Record<string, boolean>;
  setJointState: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  inclusionSelections: Record<number, 'YES' | 'NO' | ''>;
  setInclusionSelections: React.Dispatch<React.SetStateAction<Record<number, 'YES' | 'NO' | ''>>>;
  exclusionSelections: Record<number, 'YES' | 'NO' | ''>;
  setExclusionSelections: React.Dispatch<React.SetStateAction<Record<number, 'YES' | 'NO' | ''>>>;
  participationChoice: 'YES' | 'NO' | '';
  setParticipationChoice: React.Dispatch<React.SetStateAction<'YES' | 'NO' | ''>>;
  objectivesExplained: boolean;
  setObjectivesExplained: React.Dispatch<React.SetStateAction<boolean>>;
  pisProvided: boolean;
  setPisProvided: React.Dispatch<React.SetStateAction<boolean>>;
  eligibilityConfirmed: boolean;
  setEligibilityConfirmed: React.Dispatch<React.SetStateAction<boolean>>;
  mizajSelections: Record<string, string>;
  setMizajSelections: React.Dispatch<React.SetStateAction<Record<string, string>>>;
};

const RAWorkflowContext = React.createContext<RAWorkflowContextValue | null>(null);

export function RAWorkflowProvider({ children }: { children: React.ReactNode }) {
  const [jointInvolvement, setJointInvolvement] = useState<number | null>(null);
  const [serology, setSerology] = useState<number | null>(null);
  const [acutePhase, setAcutePhase] = useState<number | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [pga, setPga] = useState(0);
  const [esr, setEsr] = useState('');
  const [raFactorInput, setRaFactorInput] = useState('');
  const [antiCcpInput, setAntiCcpInput] = useState('');
  const [acrCrpInput, setAcrCrpInput] = useState('');
  const [acrEsrInput, setAcrEsrInput] = useState('');
  const [rfUpperLimit, setRfUpperLimit] = useState('');
  const [acpaUpperLimit, setAcpaUpperLimit] = useState('');
  const [crpUpperLimit, setCrpUpperLimit] = useState('');
  const [esrUpperLimit, setEsrUpperLimit] = useState('');
  const [symptomDurationValue, setSymptomDurationValue] = useState('');
  const [symptomDurationUnit, setSymptomDurationUnit] = useState<'days' | 'weeks' | 'months' | 'years'>('weeks');
  const [jointState, setJointState] = useState<Record<string, boolean>>({});
  const [inclusionSelections, setInclusionSelections] = useState<Record<number, 'YES' | 'NO' | ''>>({});
  const [exclusionSelections, setExclusionSelections] = useState<Record<number, 'YES' | 'NO' | ''>>({});
  const [participationChoice, setParticipationChoice] = useState<'YES' | 'NO' | ''>('');
  const [objectivesExplained, setObjectivesExplained] = useState(false);
  const [pisProvided, setPisProvided] = useState(false);
  const [eligibilityConfirmed, setEligibilityConfirmed] = useState(false);
  const [mizajSelections, setMizajSelections] = useState<Record<string, string>>({});

  return (
    <RAWorkflowContext.Provider
      value={{
        jointInvolvement,
        setJointInvolvement,
        serology,
        setSerology,
        acutePhase,
        setAcutePhase,
        duration,
        setDuration,
        pga,
        setPga,
        esr,
        setEsr,
        raFactorInput,
        setRaFactorInput,
        antiCcpInput,
        setAntiCcpInput,
        acrCrpInput,
        setAcrCrpInput,
        acrEsrInput,
        setAcrEsrInput,
        rfUpperLimit,
        setRfUpperLimit,
        acpaUpperLimit,
        setAcpaUpperLimit,
        crpUpperLimit,
        setCrpUpperLimit,
        esrUpperLimit,
        setEsrUpperLimit,
        symptomDurationValue,
        setSymptomDurationValue,
        symptomDurationUnit,
        setSymptomDurationUnit,
        jointState,
        setJointState,
        inclusionSelections,
        setInclusionSelections,
        exclusionSelections,
        setExclusionSelections,
        participationChoice,
        setParticipationChoice,
        objectivesExplained,
        setObjectivesExplained,
        pisProvided,
        setPisProvided,
        eligibilityConfirmed,
        setEligibilityConfirmed,
        mizajSelections,
        setMizajSelections,
      }}
    >
      {children}
    </RAWorkflowContext.Provider>
  );
}

function useRAWorkflow() {
  const context = React.useContext(RAWorkflowContext);
  if (!context) {
    throw new Error('useRAWorkflow must be used within RAWorkflowProvider');
  }
  return context;
}

const ordinal = (value: number) => {
  const rem10 = value % 10;
  const rem100 = value % 100;
  if (rem10 === 1 && rem100 !== 11) return `${value}st`;
  if (rem10 === 2 && rem100 !== 12) return `${value}nd`;
  if (rem10 === 3 && rem100 !== 13) return `${value}rd`;
  return `${value}th`;
};

const followUpWeekLabel = (index: number) => `${ordinal(index * 2)} week`;

type DerivedCriterionScore = {
  score: number | null;
  summary: string;
};

const DEFAULT_RF_ULN = '20';
const DEFAULT_ANTI_CCP_ULN = '20';
const DEFAULT_CRP_ULN = '6';
const RA_CLINICAL_ASSESSMENT_FIELDS = [
  {
    key: 'pain',
    formLabel: 'Pain',
    summaryLabel: 'Pain',
    grading: '0 No pain, 1-3 Mild, 4-6 Moderate, 7-9 Severe, 10 Worst pain',
  },
  {
    key: 'joint_tenderness',
    formLabel: 'Joint Tenderness',
    summaryLabel: 'Joint Tenderness',
    grading: '0 None, 1 Mild, 2 Moderate, 3 Severe',
  },
  {
    key: 'joint_swelling',
    formLabel: 'Joint Swelling',
    summaryLabel: 'Joint Swelling',
    grading: '0 None, 1 Mild, 2 Moderate, 3 Severe',
  },
  {
    key: 'morning_stiffness',
    formLabel: 'Early Morning Stiffness',
    summaryLabel: 'Morning Stiffness',
    grading: '0 Nil, 1 Mild (15-30 min), 2 Moderate (>30 to 60 min), 3 Severe (>60 min)',
  },
  {
    key: 'restriction_joint_movement',
    formLabel: 'Restriction of Joint movement',
    summaryLabel: 'Restriction of Joint movement',
    grading: '0 Nil, 1 Mild (>25%), 2 Moderate (25 to 50%), 3 Severe (>50%)',
  },
] as const;
const RA_DAS28_JOINT_ROWS = [
  { label: 'Shoulder', leftKey: 'shoulder-l', rightKey: 'shoulder-r' },
  { label: 'Elbow', leftKey: 'elbow-l', rightKey: 'elbow-r' },
  { label: 'Wrist', leftKey: 'wrist-l', rightKey: 'wrist-r' },
  { label: 'Metacarpophalangeal (MCP) 1', leftKey: 'mcp1-l', rightKey: 'mcp1-r' },
  { label: 'Metacarpophalangeal (MCP) 2', leftKey: 'mcp2-l', rightKey: 'mcp2-r' },
  { label: 'Metacarpophalangeal (MCP) 3', leftKey: 'mcp3-l', rightKey: 'mcp3-r' },
  { label: 'Metacarpophalangeal (MCP) 4', leftKey: 'mcp4-l', rightKey: 'mcp4-r' },
  { label: 'Metacarpophalangeal (MCP) 5', leftKey: 'mcp5-l', rightKey: 'mcp5-r' },
  { label: 'Proximal Interphalangeal (PIP) 1', leftKey: 'pip1-l', rightKey: 'pip1-r' },
  { label: 'Proximal Interphalangeal (PIP) 2', leftKey: 'pip2-l', rightKey: 'pip2-r' },
  { label: 'Proximal Interphalangeal (PIP) 3', leftKey: 'pip3-l', rightKey: 'pip3-r' },
  { label: 'Proximal Interphalangeal (PIP) 4', leftKey: 'pip4-l', rightKey: 'pip4-r' },
  { label: 'Proximal Interphalangeal (PIP) 5', leftKey: 'pip5-l', rightKey: 'pip5-r' },
  { label: 'Knee', leftKey: 'knee-l', rightKey: 'knee-r' },
] as const;

function getFirstNumericValue(value: string) {
  const match = String(value || '').match(/-?\d+(?:\.\d+)?/);
  if (!match) {
    return null;
  }
  const parsed = Number(match[0]);
  return Number.isFinite(parsed) ? parsed : null;
}

function getDefaultEsrUpperLimit(age: string, sex: string) {
  const ageValue = getFirstNumericValue(age);
  const normalizedSex = String(sex || '').trim().toLowerCase();

  if (ageValue == null) {
    if (normalizedSex === 'male') return '15';
    if (normalizedSex === 'female') return '20';
    return '20';
  }

  if (normalizedSex === 'male') {
    return ageValue < 50 ? '15' : '20';
  }

  if (normalizedSex === 'female') {
    return ageValue < 50 ? '20' : '30';
  }

  return '20';
}

function analyzeSerologyValue(value: string, upperLimit: string) {
  const raw = String(value || '').trim();
  if (!raw) {
    return { classification: 'unknown' as const, note: 'Enter screening result value.' };
  }

  if (/negative|non[-\s]?reactive|absent|nil/i.test(raw)) {
    return { classification: 'negative' as const, note: 'Reported as negative.' };
  }

  const numericValue = getFirstNumericValue(raw);
  const numericUpperLimit = getFirstNumericValue(upperLimit);

  if (numericValue != null && numericUpperLimit != null && numericUpperLimit > 0) {
    if (numericValue <= numericUpperLimit) {
      return { classification: 'negative' as const, note: `Within ULN (${numericValue}/${numericUpperLimit}).` };
    }
    if (numericValue <= numericUpperLimit * 3) {
      return { classification: 'low' as const, note: `Low-positive (${numericValue}/${numericUpperLimit} ULN).` };
    }
    return { classification: 'high' as const, note: `High-positive (${numericValue}/${numericUpperLimit} ULN).` };
  }

  if (/positive|reactive|present/i.test(raw)) {
    return {
      classification: 'low' as const,
      note: 'Reported only as positive; treated as low-positive when semiquantitative value is unavailable.',
    };
  }

  if (numericValue != null) {
    return {
      classification: 'unknown' as const,
      note: 'Using the configured system reference to classify this result.',
    };
  }

  return { classification: 'unknown' as const, note: 'Unable to auto-classify the reported value.' };
}

function analyzeAcutePhaseValue(value: string, upperLimit: string) {
  const raw = String(value || '').trim();
  if (!raw) {
    return { status: 'unknown' as const, note: 'Enter screening result value.' };
  }

  if (/abnormal|raised|elevated|high|positive|reactive/i.test(raw)) {
    return { status: 'abnormal' as const, note: 'Reported as abnormal.' };
  }

  if (/normal|within\s+normal|negative|non[-\s]?reactive/i.test(raw)) {
    return { status: 'normal' as const, note: 'Reported as normal.' };
  }

  const numericValue = getFirstNumericValue(raw);
  const numericUpperLimit = getFirstNumericValue(upperLimit);

  if (numericValue != null && numericUpperLimit != null && numericUpperLimit > 0) {
    return numericValue > numericUpperLimit
      ? { status: 'abnormal' as const, note: `Above ULN (${numericValue}/${numericUpperLimit}).` }
      : { status: 'normal' as const, note: `Within ULN (${numericValue}/${numericUpperLimit}).` };
  }

  if (numericValue != null) {
    return { status: 'unknown' as const, note: 'Using the configured system reference to classify this result.' };
  }

  return { status: 'unknown' as const, note: 'Unable to auto-classify the reported value.' };
}

function deriveSerologyScore(
  rfValue: string,
  rfUpperLimit: string,
  antiCcpValue: string,
  acpaUpperLimit: string,
) {
  const rfAssessment = analyzeSerologyValue(rfValue, rfUpperLimit);
  const acpaAssessment = analyzeSerologyValue(antiCcpValue, acpaUpperLimit);

  if (rfAssessment.classification === 'high' || acpaAssessment.classification === 'high') {
    return {
      score: 3,
      summary: 'High-positive RF or High-positive ACPA (>3 times ULN)',
      rfAssessment,
      acpaAssessment,
    };
  }

  if (rfAssessment.classification === 'low' || acpaAssessment.classification === 'low') {
    return {
      score: 2,
      summary: 'Low-positive RF or Low-positive ACPA (≤3 times ULN)',
      rfAssessment,
      acpaAssessment,
    };
  }

  if (rfAssessment.classification === 'negative' && acpaAssessment.classification === 'negative') {
    return {
      score: 0,
      summary: 'Negative RF and negative ACPA',
      rfAssessment,
      acpaAssessment,
    };
  }

  return {
    score: null,
    summary: 'Awaiting sufficient RF / Anti CCP information.',
    rfAssessment,
    acpaAssessment,
  };
}

function deriveAcutePhaseScore(
  crpValue: string,
  crpUpperLimit: string,
  esrValue: string,
  esrUpperLimit: string,
) {
  const crpAssessment = analyzeAcutePhaseValue(crpValue, crpUpperLimit);
  const esrAssessment = analyzeAcutePhaseValue(esrValue, esrUpperLimit);

  if (crpAssessment.status === 'abnormal' || esrAssessment.status === 'abnormal') {
    return {
      score: 1,
      summary: 'Abnormal CRP or abnormal ESR',
      crpAssessment,
      esrAssessment,
    };
  }

  if (crpAssessment.status === 'normal' && esrAssessment.status === 'normal') {
    return {
      score: 0,
      summary: 'Normal CRP and normal ESR',
      crpAssessment,
      esrAssessment,
    };
  }

  return {
    score: null,
    summary: 'Awaiting sufficient CRP / ESR information.',
    crpAssessment,
    esrAssessment,
  };
}

function deriveDurationScore(
  symptomDurationValue: string,
  symptomDurationUnit: 'days' | 'weeks' | 'months' | 'years',
) {
  const durationValue = getFirstNumericValue(symptomDurationValue);
  if (durationValue == null) {
    return { score: null, summary: 'Enter symptom duration.' };
  }

  const durationInWeeks =
    symptomDurationUnit === 'days'
      ? durationValue / 7
      : symptomDurationUnit === 'weeks'
        ? durationValue
        : symptomDurationUnit === 'months'
          ? durationValue * 4.345
          : durationValue * 52.143;

  return durationInWeeks >= 6
    ? { score: 1, summary: '≥6 weeks' }
    : { score: 0, summary: '<6 weeks' };
}

function getSelectedSerologySummary(score: number | null) {
  if (score === 3) return 'High-positive RF or High-positive ACPA (>3 times ULN)';
  if (score === 2) return 'Low-positive RF or Low-positive ACPA (≤3 times ULN)';
  if (score === 0) return 'Negative RF and negative ACPA';
  return 'Pending';
}

function getSelectedAcutePhaseSummary(score: number | null) {
  if (score === 1) return 'Abnormal CRP or abnormal ESR';
  if (score === 0) return 'Normal CRP and normal ESR';
  return 'Pending';
}

function getSelectedDurationSummary(score: number | null) {
  if (score === 1) return '≥6 weeks';
  if (score === 0) return '<6 weeks';
  return 'Pending';
}

function useAcrCriteriaAssessment() {
  const { data } = usePatient();
  const {
    jointInvolvement,
    serology,
    acutePhase,
    duration,
    raFactorInput,
    antiCcpInput,
    acrCrpInput,
    acrEsrInput,
    rfUpperLimit,
    acpaUpperLimit,
    crpUpperLimit,
    esrUpperLimit,
    symptomDurationValue,
    symptomDurationUnit,
  } = useRAWorkflow();
  const effectiveRfUpperLimit = rfUpperLimit || DEFAULT_RF_ULN;
  const effectiveAcpaUpperLimit = acpaUpperLimit || DEFAULT_ANTI_CCP_ULN;
  const effectiveCrpUpperLimit = crpUpperLimit || DEFAULT_CRP_ULN;
  const effectiveEsrUpperLimit = esrUpperLimit || getDefaultEsrUpperLimit(data.age, data.sex);
  const serologyAutomation = deriveSerologyScore(raFactorInput, effectiveRfUpperLimit, antiCcpInput, effectiveAcpaUpperLimit);
  const acutePhaseAutomation = deriveAcutePhaseScore(acrCrpInput, effectiveCrpUpperLimit, acrEsrInput, effectiveEsrUpperLimit);
  const durationAutomation = deriveDurationScore(symptomDurationValue, symptomDurationUnit);

  const serologyScore: DerivedCriterionScore = {
    score: serology,
    summary: getSelectedSerologySummary(serology),
  };
  const acutePhaseScore: DerivedCriterionScore = {
    score: acutePhase,
    summary: getSelectedAcutePhaseSummary(acutePhase),
  };
  const durationScore: DerivedCriterionScore = {
    score: duration,
    summary: getSelectedDurationSummary(duration),
  };

  const allScores = [jointInvolvement, serology, acutePhase, duration];
  const isComplete = allScores.every((score) => score != null);
  const totalScore = isComplete
    ? (jointInvolvement ?? 0) + (serology ?? 0) + (acutePhase ?? 0) + (duration ?? 0)
    : null;
  const isDefiniteRa = totalScore == null ? null : totalScore >= 6;

  return {
    jointScore: jointInvolvement,
    serologyScore,
    acutePhaseScore,
    durationScore,
    totalScore,
    isDefiniteRa,
    raFactorInput,
    antiCcpInput,
    acrCrpInput,
    acrEsrInput,
    effectiveRfUpperLimit,
    effectiveAcpaUpperLimit,
    effectiveCrpUpperLimit,
    effectiveEsrUpperLimit,
    serologyAutomation,
    acutePhaseAutomation,
    durationAutomation,
    symptomDurationValue,
    symptomDurationUnit,
  };
}

function AcrCriteriaSummary({
  title = 'ACR-EULAR Interpretation Summary',
}: {
  title?: string;
}) {
  const assessment = useAcrCriteriaAssessment();
  const resultBoxClass =
    assessment.isDefiniteRa == null
      ? 'border-black bg-white text-black'
      : assessment.isDefiniteRa
        ? 'border-green-700 bg-green-50 text-green-900'
        : 'border-red-700 bg-red-50 text-red-900';

  return (
    <div className={`border p-3 space-y-2 ${resultBoxClass}`}>
      <div className="font-bold">{title}</div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>Joint involvement score: <span className="font-bold">{assessment.jointScore ?? 'Pending'}</span></div>
        <div>Serology score: <span className="font-bold">{assessment.serologyScore.score ?? 'Pending'}</span></div>
        <div>Acute-phase reactants score: <span className="font-bold">{assessment.acutePhaseScore.score ?? 'Pending'}</span></div>
        <div>Duration of symptoms score: <span className="font-bold">{assessment.durationScore.score ?? 'Pending'}</span></div>
      </div>
      <div className="font-bold">
        ACR-EULAR Total Score: {assessment.totalScore == null ? 'Pending' : `${assessment.totalScore}/10`}
      </div>
      <div className="font-bold">
        Definite RA: {assessment.isDefiniteRa == null ? 'Pending' : assessment.isDefiniteRa ? 'Yes' : 'No'}
      </div>
      <div className="font-semibold">
        {assessment.isDefiniteRa == null
          ? 'Complete the remaining criteria to determine eligibility.'
          : assessment.isDefiniteRa
            ? 'Eligible to proceed for further enrollment in the protocol.'
            : 'Not eligible for further enrollment on this criterion.'}
      </div>
      <div className="text-xs leading-relaxed">
        Joint involvement: {assessment.jointScore ?? 'Pending'} | Serology: {assessment.serologyScore.summary} | Acute-phase reactants: {assessment.acutePhaseScore.summary} | Duration: {assessment.durationScore.summary}
      </div>
    </div>
  );
}

function PageShell({
  annexure,
  title,
  children,
  className = '',
  printLead,
  printFooter,
  compactContinuationLabel,
}: {
  annexure?: string;
  title: string;
  children: React.ReactNode;
  className?: string;
  printLead?: React.ReactNode;
  printFooter?: React.ReactNode;
  compactContinuationLabel?: string;
}) {
  return (
    <div className={`${PAGE_CLASS} ${className}`}>
      {printLead ? <div className="hidden print:block">{printLead}</div> : null}
      {printFooter ? <div className="hidden print:block">{printFooter}</div> : null}
      {compactContinuationLabel ? (
        <div className="flex items-center justify-between border-b border-black pb-1 text-xs font-semibold">
          <span>{compactContinuationLabel}</span>
          {annexure ? <span>{annexure}</span> : null}
        </div>
      ) : (
        <>
          {annexure ? <div className="text-right font-bold">{annexure}</div> : null}
          <h1 className="text-center font-bold text-lg">CENTRAL COUNCIL FOR RESEARCH IN UNANI MEDICINE</h1>
          <h2 className="text-center font-bold uppercase">{title}</h2>
          <h3 className="text-center font-bold leading-snug">{STUDY_TITLE}</h3>
          <div className="text-center font-semibold">Protocol No. {PROTOCOL_NO} Version: 01</div>
        </>
      )}
      {children}
    </div>
  );
}

function SignatureRow() {
  const { data, updateData } = usePatient();
  return (
    <div className="pt-12 grid grid-cols-2 gap-8">
      <div className="text-center">
        <input type="text" className="border-b border-black outline-none w-full h-12 mb-2 bg-transparent text-center" value={data.investigatorSignatureName} onChange={(event) => updateData('investigatorSignatureName', event.target.value)} />
        <div className="font-bold">Name &amp; Signature of the Investigator</div>
      </div>
      <div className="text-center">
        <input type="text" className="border-b border-black outline-none w-full h-12 mb-2 bg-transparent text-center" value={data.inchargeSignatureName} onChange={(event) => updateData('inchargeSignatureName', event.target.value)} />
        <div className="font-bold">Counter Signature of the Incharge</div>
      </div>
    </div>
  );
}

const addDaysToIsoDate = (isoDate: string, days: number) => {
  if (!isoDate) return '';
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const getNextFollowUpDate = (baselineDate: string, visitIndex: number) => {
  if (!baselineDate) return '';
  if (visitIndex >= 6) return '';
  return addDaysToIsoDate(baselineDate, (visitIndex + 1) * 14);
};

function SharedHeader({
  followUp = false,
  highlightEmpty = false,
  visitDateField,
}: {
  followUp?: boolean;
  highlightEmpty?: boolean;
  visitDateField?: string;
}) {
  const { data, updateData, getDraftValue, setDraftValue } = usePatient();
  const visitDateValue = followUp
    ? getDraftValue(visitDateField || 'ra-followup-1-date')
    : data.dateOfRegistration;
  const updateVisitDate = (value: string) => {
    if (followUp) {
      setDraftValue(visitDateField || 'ra-followup-1-date', value);
      return;
    }
    updateData('dateOfRegistration', value);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Centre Name:</span>
          <input
            type="text"
            className={highlightEmpty ? getMappedFieldClass(data.centreName, 'w-full') : 'border-b border-black outline-none w-full'}
            value={data.centreName}
            onChange={(event) => updateData('centreName', event.target.value)}
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Reg. No.:</span>
          <input
            type="text"
            className={highlightEmpty ? getMappedFieldClass(data.regNo, 'w-full') : 'border-b border-black outline-none w-full'}
            value={data.regNo}
            onChange={(event) => updateData('regNo', event.target.value)}
          />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">{followUp ? 'Date of Follow-Up:' : 'Date of Registration:'}</span>
          <input
            type="date"
            className={highlightEmpty ? getMappedFieldClass(visitDateValue, 'w-full') : 'border-b border-black outline-none w-full'}
            value={visitDateValue}
            onChange={(event) => updateVisitDate(event.target.value)}
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Date of Completion:</span>
          <input
            type="date"
            className={highlightEmpty ? getMappedFieldClass(data.dateOfCompletion, 'w-full') : 'border-b border-black outline-none w-full'}
            value={data.dateOfCompletion}
            onChange={(event) => updateData('dateOfCompletion', event.target.value)}
          />
        </label>
      </div>
    </div>
  );
}

function PatientParticulars() {
  const { data, updateData } = usePatient();

  return (
    <div className="space-y-4">
      <div className="font-bold">PATIENT&apos;S PARTICULARS</div>
      <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-4 items-center">
        <label className="flex min-w-0 items-center gap-2">
          <span className="font-bold shrink-0">Patient&apos;s Name:</span>
          <input
            type="text"
            className="border-b border-black outline-none min-w-0 w-full"
            value={data.patientName}
            onChange={(event) => updateData('patientName', event.target.value)}
          />
        </label>
        <label className="flex min-w-0 items-center gap-2">
          <span className="font-bold shrink-0">Father&apos;s / Guardian&apos;s / Husband&apos;s Name:</span>
          <input
            type="text"
            className="border-b border-black outline-none min-w-0 w-full"
            value={data.fatherName}
            onChange={(event) => updateData('fatherName', event.target.value)}
          />
        </label>
      </div>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Address:</span>
        <input
          type="text"
          className="border-b border-black outline-none w-full"
          value={data.address}
          onChange={(event) => updateData('address', event.target.value)}
        />
      </label>
      <div className="grid grid-cols-3 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Age:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.age}
            onChange={(event) => updateData('age', event.target.value)}
          />
          <span>Years</span>
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Sex:</span>
          <select
            className="border-b border-black outline-none bg-transparent w-full"
            value={data.sex}
            onChange={(event) => updateData('sex', event.target.value)}
          >
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Transgender">Transgender</option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Mobile:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.contactNo}
            onChange={(event) => updateData('contactNo', event.target.value)}
          />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Occupation:</span>
          <input type="text" className="border-b border-black outline-none w-full" />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Patient&apos;s Status:</span>
          <input type="text" className="border-b border-black outline-none w-full" placeholder="New / Known Case" />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Income group:</span>
          <input type="text" className="border-b border-black outline-none w-full" placeholder="Lower / Middle / Higher" />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Duration of Disease:</span>
          <input type="text" className="border-b border-black outline-none w-full" />
        </label>
      </div>
    </div>
  );
}

function MizajTable({
  includeEndTreatment = false,
}: {
  includeEndTreatment?: boolean;
}) {
  const { getDraftValue, data } = usePatient();
  const columns = includeEndTreatment ? ['At Baseline', 'At End of Treatment'] : ['At Baseline'];
  const mizajOptions = ['Damawi (Sanguine)', 'Balghami (Phlegmatic)', 'Safrawi (Bilious)', 'Saudawi (Melancholic)'];
  const [selectedCells, setSelectedCells] = useState<Record<string, boolean>>({});
  const parseStoredMizajMap = (value: string) => {
    if (!value) {
      return {};
    }
    try {
      const parsed = JSON.parse(value) as Record<string, string>;
      if (!parsed || typeof parsed !== 'object') {
        return {};
      }
      return Object.fromEntries(
        Object.entries(parsed).filter(([, selected]) => typeof selected === 'string' && selected.length > 0)
      );
    } catch {
      return {};
    }
  };
  const baselineMap = parseStoredMizajMap(getDraftValue('ra-baseline-mizaj-map'));
  const finalMap = parseStoredMizajMap(getDraftValue('ra-final-mizaj-map'));
  const baselineDominant =
    getDraftValue('ra-baseline-mizaj-dominant') || deriveDominantMizaj(baselineMap).dominant || data.mizaj;
  const finalDominant =
    getDraftValue('ra-final-mizaj-dominant') || deriveDominantMizaj(finalMap).dominant || data.mizaj;

  const resolveChecked = (option: string, column: string) => {
    if (column === 'At Baseline') {
      return baselineDominant === option;
    }
    if (column === 'At End of Treatment') {
      return finalDominant === option || Boolean(selectedCells[`${option}-${column}`]);
    }
    return Boolean(selectedCells[`${option}-${column}`]);
  };

  const toggleCell = (row: string, column: string) => {
      const key = `${row}-${column}`;
      setSelectedCells((current) => ({ ...current, [key]: !current[key] }));
  };

  return (
    <div className="space-y-2">
      <div className="font-bold">Assessment of Mizaj (Temperament)</div>
      <table className="w-full border-collapse border border-black">
        <thead>
          <tr>
            <th className="border border-black p-2 text-left">Mizaj (Temperament)</th>
            {columns.map((column) => (
              <th key={column} className="border border-black p-2">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {mizajOptions.map((option) => (
            <tr key={option}>
              <td className="border border-black p-2">{option}</td>
              {columns.map((column) => (
                <td key={`${option}-${column}`} className="border border-black p-2">
                  <label className="flex items-center justify-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className={checkboxClass}
                      checked={resolveChecked(option, column)}
                      onChange={() => (column === 'At Baseline' ? undefined : toggleCell(option, column))}
                      readOnly={column === 'At Baseline'}
                    />
                  </label>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="italic text-center">(The chart for assessment of Mizaj (Temperament) is attached in Annexure-VI)</div>
    </div>
  );
}

const MIZAJ_TEMPERAMENT_COLUMNS = ['Damawi (Sanguine)', 'Balghami (Phlegmatic)', 'Safrawi (Bilious)', 'Saudawi (Melancholic)'] as const;
const MIZAJ_DISPLAY_LABELS: Record<(typeof MIZAJ_TEMPERAMENT_COLUMNS)[number], string> = {
  'Damawi (Sanguine)': 'Damawi',
  'Balghami (Phlegmatic)': 'Balghami',
  'Safrawi (Bilious)': 'Safrawi',
  'Saudawi (Melancholic)': 'Saudawi',
};
const MIZAJ_TEMPERAMENT_ROWS = [
  ['Complexion', 'Ruddy (Reddish/Whitish)', 'Brown Chalky (Whitish)', 'Pale (Yellowish)', 'Purple (Blackish)'],
  ['Built', 'Muscular & Broad', 'Fatty & Broad', 'Muscular & Thin', 'Skeleton'],
  ['Touch', 'Hot & Soft', 'Cold & Soft', 'Hot & Dry', 'Cold & Dry'],
  ['Hair', 'Black & Lustery Thick, Rapid Growth', 'Black & Thin Slow Growth', 'Brown & Thin Rapid Growth', 'Brown & Thin Slow Growth'],
  ['Movement', 'Active', 'Dull', 'Hyperactive', 'Less Active'],
  ['Diet (most liked)', 'Cold & Dry', 'Hot & Dry', 'Cold & Moist', 'Hot & Moist'],
  ['Weather (most suitable)', 'Spring', 'Summer', 'Winter', 'Autumn'],
  ['Sleep', 'Normal (6-8 hours)', 'In excess', 'Inadequate', 'Insomnia'],
  ['Pulse', 'Normal in Rate (70-80/min), Large in Volume', 'Slow in Rate (60-70/min), Normal in Volume', 'Rapid in Rate (80-100/min), Normal in Volume', 'Slow in Rate (60-70/min), Less in Volume'],
  ['Emotions', 'Normal', 'Calm & Quiet', 'Angry', 'Nervous'],
] as const;

function deriveDominantMizaj(mizajSelections: Record<string, string>) {
  const counts = Object.fromEntries(MIZAJ_TEMPERAMENT_COLUMNS.map((column) => [column, 0])) as Record<(typeof MIZAJ_TEMPERAMENT_COLUMNS)[number], number>;
  Object.values(mizajSelections).forEach((value) => {
    if (value && value in counts) {
      counts[value as keyof typeof counts] += 1;
    }
  });

  let dominant = '';
  let maxCount = 0;
  MIZAJ_TEMPERAMENT_COLUMNS.forEach((column) => {
    if (counts[column] > maxCount) {
      dominant = column;
      maxCount = counts[column];
    }
  });

  const totalSelected = Object.values(mizajSelections).filter(Boolean).length;
  const topColumns = MIZAJ_TEMPERAMENT_COLUMNS.filter((column) => counts[column] === maxCount && maxCount > 0);
  const isComplete = totalSelected === MIZAJ_TEMPERAMENT_ROWS.length;
  const hasTie = topColumns.length > 1;

  return {
    dominant: isComplete && !hasTie ? dominant : '',
    counts,
    totalSelected,
    isComplete,
    hasTie,
    topColumns,
  };
}

function TemperamentAssessmentChart({
  showHeading = true,
  persistDraftKey = '',
  showImportBaselineButton = false,
  importDraftKey = 'ra-baseline-mizaj-map',
  syncWithPatientMizaj = true,
}: {
  showHeading?: boolean;
  persistDraftKey?: string;
  showImportBaselineButton?: boolean;
  importDraftKey?: string;
  syncWithPatientMizaj?: boolean;
}) {
  const { data, updateData, setDraftValue, getDraftValue } = usePatient();
  const [mizajSelections, setMizajSelections] = useState<Record<string, string>>({});
  const mizajDraftLoadedRef = useRef(false);
  const persistedDraftValue = persistDraftKey ? getDraftValue(persistDraftKey) : '';
  const importSnapshotDraftKey = importDraftKey ? `${importDraftKey}-snapshot` : '';
  const persistSnapshotDraftKey = persistDraftKey ? `${persistDraftKey}-snapshot` : '';
  const resolveStorageKey = (key: string) => key ? `ccrum-mizaj-${data.regNo || 'current'}-${key}` : '';
  const persistedLocalStorageValue = (() => {
    if (typeof window === 'undefined' || !persistDraftKey) {
      return '';
    }
    return window.localStorage.getItem(resolveStorageKey(persistDraftKey)) || '';
  })();
  const dominantDraftKey =
    persistDraftKey === 'ra-baseline-mizaj-map'
      ? 'ra-baseline-mizaj-dominant'
      : persistDraftKey === 'ra-final-mizaj-map'
        ? 'ra-final-mizaj-dominant'
        : '';
  const { dominant, counts, totalSelected, isComplete, hasTie, topColumns } = deriveDominantMizaj(mizajSelections);

  const parseStoredMizajMap = (value: string) => {
    if (!value) {
      return {};
    }
    try {
      const parsed = JSON.parse(value) as Record<string, string>;
      if (!parsed || typeof parsed !== 'object') {
        return {};
      }
      return Object.fromEntries(
        Object.entries(parsed).filter(([, selected]) => typeof selected === 'string' && selected.length > 0)
      );
    } catch {
      return {};
    }
  };

  useEffect(() => {
    if (!persistDraftKey || mizajDraftLoadedRef.current) {
      return;
    }
    mizajDraftLoadedRef.current = true;
    const storedSelections = parseStoredMizajMap(persistedDraftValue || persistedLocalStorageValue);
    setMizajSelections(storedSelections);
  }, [persistDraftKey, persistedDraftValue, persistedLocalStorageValue]);

  useEffect(() => {
    if (!persistDraftKey || !mizajDraftLoadedRef.current) {
      return;
    }
    const storedSelections = parseStoredMizajMap(persistedDraftValue || persistedLocalStorageValue);
    setMizajSelections((current) => {
      const currentSerialized = JSON.stringify(current);
      const storedSerialized = JSON.stringify(storedSelections);
      return currentSerialized === storedSerialized ? current : storedSelections;
    });
  }, [persistDraftKey, persistedDraftValue, persistedLocalStorageValue]);

  useEffect(() => {
    if (!persistDraftKey) {
      return;
    }
    if (Object.keys(mizajSelections).length === 0) {
      setDraftValue(persistDraftKey, '');
      if (persistSnapshotDraftKey) {
        setDraftValue(persistSnapshotDraftKey, '');
      }
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(resolveStorageKey(persistDraftKey));
      }
      if (dominantDraftKey) {
        setDraftValue(dominantDraftKey, '');
      }
      return;
    }
    const serializedSelections = JSON.stringify(mizajSelections);
    setDraftValue(persistDraftKey, serializedSelections);
    if (persistSnapshotDraftKey) {
      setDraftValue(persistSnapshotDraftKey, serializedSelections);
    }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(resolveStorageKey(persistDraftKey), serializedSelections);
    }
  }, [dominantDraftKey, mizajSelections, persistDraftKey, persistSnapshotDraftKey, setDraftValue]);

  useEffect(() => {
    if (!dominantDraftKey) {
      return;
    }
    setDraftValue(dominantDraftKey, dominant || '');
  }, [dominant, dominantDraftKey, setDraftValue]);

  const importBaselineMizajData = () => {
    const storedBaselineMap = importDraftKey
      ? (
          getDraftValue(importDraftKey) ||
          getDraftValue(importSnapshotDraftKey) ||
          (typeof window !== 'undefined' ? window.localStorage.getItem(resolveStorageKey(importDraftKey)) || '' : '')
        )
      : '';
    if (!storedBaselineMap) {
      alert('Baseline mizaj is not available yet.');
      return;
    }
    try {
      const parsed = JSON.parse(storedBaselineMap) as Record<string, string>;
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Invalid baseline mizaj map');
      }
      setMizajSelections(parsed);
    } catch (error) {
      console.error('Failed to import baseline mizaj data', error);
      alert('Baseline mizaj could not be imported.');
    }
  };

  useEffect(() => {
    if (!syncWithPatientMizaj) {
      return;
    }
    if (!isComplete) {
      return;
    }
    if (hasTie) {
      if (data.mizaj && !topColumns.includes(data.mizaj as (typeof MIZAJ_TEMPERAMENT_COLUMNS)[number])) {
        updateData('mizaj', '');
      }
      return;
    }
    if (dominant && data.mizaj !== dominant) {
      updateData('mizaj', dominant);
    }
  }, [data.mizaj, dominant, hasTie, isComplete, syncWithPatientMizaj, topColumns, updateData]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {showHeading ? <div className="font-bold">Assessment of Mizaj (Temperament)</div> : null}
        {showImportBaselineButton ? (
          <button
            type="button"
            className="border border-blue-700 bg-blue-50 px-3 py-1 text-sm font-bold text-blue-900"
            onClick={importBaselineMizajData}
          >
            Import Baseline Mizaj Data
          </button>
        ) : null}
      </div>
      {persistDraftKey ? (
        <div className="text-xs text-slate-600">
          Baseline mizaj selections are saved here so the 6th follow-up can import them quickly.
        </div>
      ) : null}
      <table className="w-full border-collapse border border-black text-sm">
        <thead>
          <tr>
            <th className="border border-black p-2 font-bold uppercase">Parameter</th>
            {MIZAJ_TEMPERAMENT_COLUMNS.map((temperament) => (
              <th
                key={temperament}
                className={`border border-black p-2 font-bold uppercase ${topColumns.includes(temperament) ? 'bg-amber-50' : ''}`}
              >
                {temperament.includes('Sanguine')
                  ? 'Sanguine'
                  : temperament.includes('Phlegmatic')
                    ? 'Phlegmatic'
                    : temperament.includes('Bilious')
                      ? 'Bilious'
                      : 'Melancholic'}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MIZAJ_TEMPERAMENT_ROWS.map(([parameter, sanguine, phlegmatic, bilious, melancholic]) => (
            <tr key={parameter}>
              <td className="border border-black p-2 font-bold">{parameter}</td>
              {[
                ['Damawi (Sanguine)', sanguine],
                ['Balghami (Phlegmatic)', phlegmatic],
                ['Safrawi (Bilious)', bilious],
                ['Saudawi (Melancholic)', melancholic],
              ].map(([temperament, value]) => {
                const checked = mizajSelections[parameter] === temperament;
                const temperamentKey = temperament as (typeof MIZAJ_TEMPERAMENT_COLUMNS)[number];
                return (
                  <td
                    key={`${parameter}-${temperament}`}
                    className={`border border-black p-2 align-top ${topColumns.includes(temperamentKey) ? 'bg-amber-50' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setMizajSelections((current) => ({
                          ...current,
                          [parameter]: current[parameter] === temperament ? '' : temperament,
                        }))
                      }
                      className="flex items-start gap-2 text-left"
                    >
                      <span className={`mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center border border-black text-[10px] font-bold leading-none ${checked ? 'bg-black text-white' : 'bg-white text-transparent'}`}>
                        ✓
                      </span>
                      <span>{value}</span>
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="text-center italic">
        (Maximum number of ticks in a particular column denotes the dominant temperament.)
      </div>
      <div className="text-center text-xs">
        Mizaj must be determined by maximum total ticks across all parameters, not by a single selected checkbox.
      </div>
      <div className="text-center text-xs">
        {isComplete
          ? hasTie
            ? `Tie between ${topColumns.map((column) => `${MIZAJ_DISPLAY_LABELS[column]} (${counts[column]})`).join(' and ')}. Please review and manually resolve the final Mizaj.`
            : `Tick totals: Damawi ${counts['Damawi (Sanguine)']}, Balghami ${counts['Balghami (Phlegmatic)']}, Safrawi ${counts['Safrawi (Bilious)']}, Saudawi ${counts['Saudawi (Melancholic)']}.`
          : `Selected ${totalSelected} of ${MIZAJ_TEMPERAMENT_ROWS.length} parameters. Dominant Mizaj will be finalized only after all parameters are marked.`}
      </div>
      {isComplete && hasTie ? (
        <div className="space-y-2 border border-amber-300 bg-amber-50 p-3 text-sm">
          <div className="font-semibold">Mixed Mizaj / Tie requiring clinical review</div>
          <div>Please choose the final dominant temperament after review:</div>
          <div className="flex flex-wrap gap-3">
            {topColumns.map((column) => {
              const selected = data.mizaj === column;
              return (
                <button
                  key={column}
                  type="button"
                  onClick={() => updateData('mizaj', column)}
                  className={`inline-flex items-center gap-2 border border-black px-3 py-1 text-left ${selected ? 'bg-black text-white' : 'bg-white text-black'}`}
                >
                  <span className={`inline-flex h-4 w-4 items-center justify-center border border-current text-[10px] font-bold leading-none ${selected ? 'text-white' : 'text-transparent'}`}>
                    ✓
                  </span>
                  <span>{MIZAJ_DISPLAY_LABELS[column]}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PhysicalExamSection({
  includeSystemic = true,
  draftPrefix = 'ra-physical',
}: {
  includeSystemic?: boolean;
  draftPrefix?: string;
}) {
  const { getDraftValue, setDraftValue } = usePatient();
  const draft = (field: string) => getDraftValue(`${draftPrefix}-${field}`);
  const setDraft = (field: string, value: string) => setDraftValue(`${draftPrefix}-${field}`, value);

  const renderSingleSelectLine = (
    legend: string,
    options: string[],
    value: string,
    setValue: React.Dispatch<React.SetStateAction<string>>,
  ) => (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span>{legend}</span>
      {options.map((option) => {
        const checked = value === option;
        return (
          <button
            key={`${legend}-${option}`}
            type="button"
            aria-label={`${legend} ${option}`}
            onClick={() => setValue(option)}
            className="inline-flex items-center gap-1 text-left"
          >
            <span
              className={`inline-flex h-4 w-4 items-center justify-center border border-black text-[10px] font-bold leading-none ${
                checked ? 'bg-black text-white' : 'bg-white text-transparent'
              }`}
            >
              ✓
            </span>
            <span className={checked ? 'font-semibold' : ''}>{option}</span>
          </button>
        );
      })}
      {value ? <span className="text-xs font-semibold whitespace-nowrap text-blue-900">- Selected: {value}</span> : null}
    </div>
  );

  const renderPresentAbsentRow = (
    label: string,
    value: string,
    setValue: React.Dispatch<React.SetStateAction<string>>,
  ) => (
    <div className="flex items-center gap-4 whitespace-nowrap">
      <span className="w-28 shrink-0 font-semibold">{label}</span>
      {['Absent', 'Present'].map((option) => {
        const checked = value === option;
        return (
          <button
            key={`${label}-${option}`}
            type="button"
            aria-label={`${label} ${option}`}
            onClick={() => setValue(option)}
            className="inline-flex items-center gap-1 text-left"
          >
            <span
              className={`inline-flex h-4 w-4 items-center justify-center border border-black text-[10px] font-bold leading-none ${
                checked ? 'bg-black text-white' : 'bg-white text-transparent'
              }`}
            >
              ✓
            </span>
            <span className={checked ? 'font-semibold' : ''}>{option}</span>
          </button>
        );
      })}
      <span className="shrink-0 text-xs font-semibold text-blue-900">{value ? `Selected: ${value}` : ''}</span>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="font-bold">General Physical Examination</div>
      {renderSingleSelectLine('1. General Appearance:', ['Healthy', 'Well', 'Unwell', 'Ill'], draft('generalAppearance'), (value) => setDraft('generalAppearance', typeof value === 'string' ? value : ''))}
      {renderSingleSelectLine('2. Built:', ['Average', 'Short', 'Tall', 'Fat', 'Muscular', 'Thin', 'Asthenic'], draft('built'), (value) => setDraft('built', typeof value === 'string' ? value : ''))}
      {renderSingleSelectLine('3. Nutritional Status:', ['Good', 'Average', 'Poor (Malnourished)'], draft('nutritionalStatus'), (value) => setDraft('nutritionalStatus', typeof value === 'string' ? value : ''))}
      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-wrap items-center gap-2">
          <span className="shrink-0">4. Vital Signs: Pulse Rate:</span>
          <input
            type="text"
            aria-label="Pulse Rate"
            className="border-b border-black outline-none w-24 text-center"
            value={draft('pulseRate')}
            onChange={(event) => setDraft('pulseRate', event.target.value)}
          />
          <span>bpm</span>
        </label>
        <label className="flex flex-wrap items-center gap-2">
          <span className="shrink-0">B.P.:</span>
          <input
            type="text"
            aria-label="B.P."
            className="border-b border-black outline-none w-28 text-center"
            value={draft('bloodPressure')}
            onChange={(event) => setDraft('bloodPressure', event.target.value)}
          />
          <span>mmHg</span>
        </label>
        <label className="flex flex-wrap items-center gap-2">
          <span className="shrink-0">Temperature:</span>
          <input
            type="text"
            aria-label="Temperature"
            className="border-b border-black outline-none w-24 text-center"
            value={draft('temperature')}
            onChange={(event) => setDraft('temperature', event.target.value)}
          />
          <span>°F</span>
        </label>
        <label className="flex flex-wrap items-center gap-2">
          <span className="shrink-0">Respiratory Rate:</span>
          <input
            type="text"
            aria-label="Respiratory Rate"
            className="border-b border-black outline-none w-24 text-center"
            value={draft('respiratoryRate')}
            onChange={(event) => setDraft('respiratoryRate', event.target.value)}
          />
          <span>/m</span>
        </label>
      </div>
      {renderSingleSelectLine('5. Fingernails:', ['Normal', 'Dystrophic'], draft('fingernails'), (value) => setDraft('fingernails', typeof value === 'string' ? value : ''))}
      <div className="space-y-2">
        <div className="grid grid-cols-[24px_minmax(0,1fr)] gap-x-2">
          <div>6.</div>
          <div className="space-y-2">
            {renderPresentAbsentRow('Pallor', draft('pallor'), (value) => setDraft('pallor', typeof value === 'string' ? value : ''))}
            {renderPresentAbsentRow('Cyanosis', draft('cyanosis'), (value) => setDraft('cyanosis', typeof value === 'string' ? value : ''))}
            {renderPresentAbsentRow('Icterus', draft('icterus'), (value) => setDraft('icterus', typeof value === 'string' ? value : ''))}
          </div>
        </div>
      </div>
      <label className="flex flex-wrap items-center gap-2">
        <span className="shrink-0">7. Pedal Oedema:</span>
        <input
          type="text"
          aria-label="Pedal Oedema"
          className="border-b border-black outline-none w-full"
          value={draft('pedalOedema')}
          onChange={(event) => setDraft('pedalOedema', event.target.value)}
        />
      </label>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span>8. Lymphadenopathy:</span>
        {['Nil', 'Cervical', 'Axillary', 'Inguinal', 'Any other'].map((option) => {
          const checked = draft('lymphadenopathy') === option;
          return (
            <button
              key={`lymphadenopathy-${option}`}
              type="button"
              aria-label={`Lymphadenopathy ${option}`}
              onClick={() => setDraft('lymphadenopathy', option)}
              className="inline-flex items-center gap-1 text-left"
            >
              <span
                className={`inline-flex h-4 w-4 items-center justify-center border border-black text-[10px] font-bold leading-none ${
                  checked ? 'bg-black text-white' : 'bg-white text-transparent'
                }`}
              >
                ✓
              </span>
              <span className={checked ? 'font-semibold' : ''}>{option}</span>
            </button>
          );
        })}
        {draft('lymphadenopathy') === 'Any other' ? (
          <label className="flex items-center gap-2">
            <span className="shrink-0">Specify</span>
            <input
              type="text"
              aria-label="Lymphadenopathy Any other detail"
              className="border-b border-black outline-none w-40"
              value={draft('lymphadenopathyOther')}
              onChange={(event) => setDraft('lymphadenopathyOther', event.target.value)}
            />
          </label>
        ) : null}
        {draft('lymphadenopathy') ? (
            <span className="text-xs font-semibold whitespace-nowrap text-blue-900">
              - Selected: {draft('lymphadenopathy') === 'Any other' && draft('lymphadenopathyOther').trim()
                ? `${draft('lymphadenopathy')} (${draft('lymphadenopathyOther')})`
                : draft('lymphadenopathy')}
          </span>
        ) : null}
      </div>
      <label className="flex flex-wrap items-center gap-2">
        <span className="shrink-0">9. Jugular Venous Pressure:</span>
        <input
          type="text"
          aria-label="Jugular Venous Pressure"
          className="border-b border-black outline-none w-full"
          value={draft('jugularVenousPressure')}
          onChange={(event) => setDraft('jugularVenousPressure', event.target.value)}
        />
      </label>
      <label className="flex flex-wrap items-center gap-2">
        <span className="shrink-0">10. Any other specific finding:</span>
        <input
          type="text"
          aria-label="Any other specific finding"
          className="border-b border-black outline-none w-full"
          value={draft('otherSpecificFinding')}
          onChange={(event) => setDraft('otherSpecificFinding', event.target.value)}
        />
      </label>
      {includeSystemic ? (
        <table className="w-full border-collapse border border-black">
          <thead>
            <tr>
              <th className="border border-black p-2 text-left">Systemic Examination</th>
              <th className="border border-black p-2">Normal</th>
              <th className="border border-black p-2">Abnormal</th>
              <th className="border border-black p-2 text-left">If abnormal, specify details</th>
            </tr>
          </thead>
          <tbody>
            {[
              'Cardiovascular system',
              'Respiratory system',
              'Digestive system',
              'Central Nervous system',
              'Uro-genital system',
              'Lymphatic system',
            ].map((system) => (
              <tr key={system}>
                <td className="border border-black p-2">{system}</td>
                <td className="border border-black p-2">
                  <input type="text" className="w-full outline-none text-center" />
                </td>
                <td className="border border-black p-2">
                  <input type="text" className="w-full outline-none text-center" />
                </td>
                <td className="border border-black p-2">
                  <input type="text" className="w-full outline-none" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}

function PulseExamTable({
  heading,
  includeEndTreatment = false,
  draftPrefix,
}: {
  heading: string;
  includeEndTreatment?: boolean;
  draftPrefix: string;
}) {
  const { getDraftValue, setDraftValue } = usePatient();
  const draft = (field: string) => getDraftValue(`${draftPrefix}-${field}`);
  const setDraft = (field: string, value: string) => setDraftValue(`${draftPrefix}-${field}`, value);

  const renderSelectableCell = (rowKey: string, slot: 'current' | 'end', value: string) => {
    if (!value) {
      return <div className="min-h-12 w-full" />;
    }
    const selectionKey = `${rowKey}-${slot}`;
    const checked = draft(selectionKey) === value;

    return (
      <button
        type="button"
        onClick={() => setDraft(selectionKey, checked ? '' : value)}
        className={`${cellCheckboxClass} min-h-12 min-w-0 whitespace-normal break-words px-2 py-1 ${checked ? 'bg-gray-100 font-semibold' : ''}`}
      >
        <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center border border-black text-[11px] leading-none">
          {checked ? '✓' : ''}
        </span>
        <span className="whitespace-normal break-words">{value}</span>
      </button>
    );
  };

  return (
    <div className="space-y-2">
      <div className="font-bold">EXAMINATION OF PULSE (MU&apos;AYANA AL-NABZ):</div>
      <div>(Please click the selected characteristic. Staff does not need to type.)</div>
      <table className="w-full border-collapse border border-black text-center">
        <thead>
          <tr>
            <th className="border border-black p-2" rowSpan={2}>
              S. No.
            </th>
            <th className="border border-black p-2 text-left" rowSpan={2}>
              Adilla-i-Nabz
            </th>
            <th className="border border-black p-2" colSpan={3}>
              Characters
            </th>
            <th className="border border-black p-2">{includeEndTreatment ? `${heading} / At the End of treatment` : heading}</th>
          </tr>
          <tr>
            <th className="border border-black p-2">A</th>
            <th className="border border-black p-2">B</th>
            <th className="border border-black p-2">C</th>
            <th className="border border-black p-2" />
          </tr>
        </thead>
        <tbody>
          {NABZ_PARAMS.map((param) => (
            <tr key={param.id}>
              <td className="border border-black p-2">{param.id}</td>
              <td className="border border-black p-2 text-left align-top whitespace-normal break-words">{param.name}</td>
              <td className="border border-black p-0">{renderSelectableCell(String(param.id), 'current', param.a)}</td>
              <td className="border border-black p-0">{renderSelectableCell(String(param.id), 'current', param.b)}</td>
              <td className="border border-black p-0">{renderSelectableCell(String(param.id), 'current', param.c)}</td>
              <td className="border border-black p-2 align-top font-semibold whitespace-normal break-words">
                {draft(`${param.id}-${includeEndTreatment ? 'end' : 'current'}`) || ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ClinicalAssessmentSection({
  heading,
  includeEndTreatment = false,
  draftPrefix,
}: {
  heading: string;
  includeEndTreatment?: boolean;
  draftPrefix: string;
}) {
  const { getDraftValue, setDraftValue } = usePatient();
  const columnHeader = includeEndTreatment ? `${heading} / At End of treatment` : heading;

  return (
    <div className="space-y-4">
      <div className="font-bold">Clinical Assessment</div>
      <table className="w-full border-collapse border border-black">
        <thead>
          <tr>
            <th className="border border-black p-2 text-left">Parameter</th>
            <th className="border border-black p-2 text-left">Grading</th>
            <th className="border border-black p-2">{columnHeader}</th>
            {includeEndTreatment ? <th className="border border-black p-2">At End of treatment</th> : null}
          </tr>
        </thead>
        <tbody>
          {RA_CLINICAL_ASSESSMENT_FIELDS.map((field) => (
            <tr key={`${draftPrefix}-${field.key}`}>
              <td className="border border-black p-2 font-bold">{field.formLabel}</td>
              <td className="border border-black p-2">{field.grading}</td>
              <td className="border border-black p-2">
                <input
                  type="text"
                  className="w-full outline-none text-center"
                  value={getDraftValue(`${draftPrefix}-${field.key}`)}
                  onChange={(event) => setDraftValue(`${draftPrefix}-${field.key}`, event.target.value)}
                />
              </td>
              {includeEndTreatment ? (
                <td className="border border-black p-2">
                  <input
                    type="text"
                    className="w-full outline-none text-center"
                    value={getDraftValue(`${draftPrefix}-end-${field.key}`)}
                    onChange={(event) => setDraftValue(`${draftPrefix}-end-${field.key}`, event.target.value)}
                  />
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BaselineLabs() {
  const rows = [
    ['hb', 'Hb%'],
    ['tlc', 'TLC/mm3'],
    ['dlc_n', 'DLC - N (%)'],
    ['dlc_l', 'DLC - L (%)'],
    ['dlc_e', 'DLC - E (%)'],
    ['dlc_m', 'DLC - M (%)'],
    ['dlc_b', 'DLC - B (%)'],
    ['esr_1', 'ESR 1st hr.'],
    ['esr_2', 'ESR 2nd hr.'],
    ['bilirubin_total', 'S. Bilirubin (mg/dL)'],
    ['sgot', 'SGOT (U/L)'],
    ['sgpt', 'SGPT (U/L)'],
    ['alp', 'S. ALP (U/L)'],
    ['creatinine', 'S. Creatinine (mg/dL)'],
    ['bun', 'BUN (mg/dL)'],
    ['uric_acid', 'S. Uric Acid (mg/dL)'],
    ['crp', 'CRP (mg/L)'],
    ['hba1c', 'HbA1c (Baseline)'],
    ['anti_ccp', 'Anti CCP'],
    ['ra_factor', 'RA Factor'],
    ['urine_routine', 'Urine Routine'],
    ['urine_microscopic', 'Urine Microscopic'],
    ['xray_joint', 'X-Ray Affected Joint (AP & Lateral View)'],
  ] as const;

  return (
    <div className="space-y-4">
      <div className="font-bold">LABORATORY INVESTIGATIONS</div>
      <InvestigationImportPanel protocolId="ra" visitLabel="baseline" />
      <table className="w-full border-collapse border border-black text-sm">
        <thead>
          <tr>
            <th className="border border-black p-2">S. No.</th>
            <th className="border border-black p-2 text-left">Laboratory Investigations</th>
            <th className="border border-black p-2">At Baseline</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([fieldKey, item], index) => (
            <tr key={item}>
              <td className="border border-black p-2 text-center">{index + 1}</td>
              <td className="border border-black p-2">{item}</td>
              <td className="border border-black p-2">
                <LabFieldInput protocolId="ra" visitLabel="baseline" fieldKey={fieldKey} className="w-full outline-none text-center" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FollowUpLabs({ heading }: { heading: string }) {
  const visitLabel = heading.toLowerCase().includes('6th follow up') ? 'final' : 'follow_up_1';
  const rows = [
    ['hb', 'Hb%'],
    ['tlc', 'TLC/mm3'],
    ['dlc_n', 'DLC - N (%)'],
    ['dlc_l', 'DLC - L (%)'],
    ['dlc_e', 'DLC - E (%)'],
    ['dlc_m', 'DLC - M (%)'],
    ['dlc_b', 'DLC - B (%)'],
    ['esr_1', 'ESR 1st hr.'],
    ['esr_2', 'ESR 2nd hr.'],
    ['bilirubin_total', 'S. Bilirubin (mg/dL)'],
    ['sgot', 'SGOT (U/L)'],
    ['sgpt', 'SGPT (U/L)'],
    ['alp', 'S. Alkaline Phosphatase (U/L)'],
    ['creatinine', 'S. Creatinine (mg/dL)'],
    ['bun', 'S. Urea (mg/dL)'],
    ['uric_acid', 'S. Uric Acid (mg/dL)'],
    ...(visitLabel === 'final' ? ([['crp', 'CRP (mg/L)']] as const) : []),
    ['urine_routine', 'Urine Routine Examination'],
    ['urine_microscopic', 'Urine Microscopic Examination'],
  ] as const;

  return (
    <div className="space-y-4">
      <div className="font-bold">LABORATORY INVESTIGATIONS</div>
      <InvestigationImportPanel protocolId="ra" visitLabel={visitLabel} />
      <table className="w-full border-collapse border border-black text-sm">
        <thead>
          <tr>
            <th className="border border-black p-2">S. No.</th>
            <th className="border border-black p-2 text-left">Laboratory Investigations</th>
            <th className="border border-black p-2">{heading}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([fieldKey, item], index) => (
            <tr key={item}>
              <td className="border border-black p-2 text-center">{index + 1}</td>
              <td className="border border-black p-2">{item}</td>
              <td className="border border-black p-2">
                <LabFieldInput protocolId="ra" visitLabel={visitLabel} fieldKey={fieldKey} className="w-full outline-none text-center" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DrugDispensedTable({
  visitPrefix,
  visitIndex,
}: {
  visitPrefix: string;
  visitIndex: number;
}) {
  const { data, getDraftValue, setDraftValue } = usePatient();
  const selectedGroup = (getDraftValue(`${visitPrefix}-dispensed-group`) || '') as 'test' | 'comparator' | '';
  const setSelectedGroup = (value: 'test' | 'comparator' | '') => setDraftValue(`${visitPrefix}-dispensed-group`, value);
  const nextFollowUpDate = getNextFollowUpDate(data.dateOfRegistration, visitIndex);
  const rowClass = (group: 'test' | 'comparator') =>
    selectedGroup && selectedGroup !== group ? 'line-through opacity-50' : '';
  const selectorClass = (group: 'test' | 'comparator') =>
    `inline-flex h-4 w-4 shrink-0 items-center justify-center border border-black text-[11px] leading-none ${
      selectedGroup === group ? 'bg-black text-white' : 'bg-white text-transparent'
    }`;

  return (
    <div className="space-y-4">
      <div className="font-bold">Drug dispensed</div>
      <div className="flex items-center gap-6">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="radio" name={`${visitPrefix}-dispensed-group`} className="sr-only" checked={selectedGroup === 'test'} onChange={() => setSelectedGroup('test')} />
          <span className={selectorClass('test')}>✓</span>
          <span>Test group selected</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="radio" name={`${visitPrefix}-dispensed-group`} className="sr-only" checked={selectedGroup === 'comparator'} onChange={() => setSelectedGroup('comparator')} />
          <span className={selectorClass('comparator')}>✓</span>
          <span>Comparator group selected</span>
        </label>
        <button
          type="button"
          onClick={() => setSelectedGroup('')}
          className="border border-black px-3 py-1 text-xs font-semibold"
        >
          Clear
        </button>
      </div>
      <table className="w-full border-collapse border border-black text-sm">
        <thead>
          <tr>
            <th className="border border-black p-2">Group</th>
            <th className="border border-black p-2">Study drug</th>
            <th className="border border-black p-2">Route</th>
            <th className="border border-black p-2">Duration</th>
            <th className="border border-black p-2">Dose &amp; Frequency</th>
            <th className="border border-black p-2">Instructions</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-black p-2 text-center" rowSpan={2}>
              <div className={rowClass('test')}>Test</div>
            </td>
            <td className={`border border-black p-2 ${rowClass('test')}`}>Itrifal-e-Muqil-Mullaiyan</td>
            <td className={`border border-black p-2 text-center ${rowClass('test')}`}>Oral</td>
            <td className="border border-black p-2 text-center" rowSpan={2}>
              <div className={rowClass('test')}>14 days</div>
            </td>
            <td className={`border border-black p-2 text-center ${rowClass('test')}`}>5 gm twice daily</td>
            <td className={`border border-black p-2 text-center ${rowClass('test')}`}>Take after meals</td>
          </tr>
          <tr>
            <td className={`border border-black p-2 ${rowClass('test')}`}>Roghan e Babuna Qawi</td>
            <td className={`border border-black p-2 text-center ${rowClass('test')}`}>Local</td>
            <td className={`border border-black p-2 text-center ${rowClass('test')}`}>Q.S./ 2 ml twice daily</td>
            <td className={`border border-black p-2 text-center ${rowClass('test')}`}>&nbsp;</td>
          </tr>
          <tr>
            <td className="border border-black p-2 text-center" rowSpan={2}>
              <div className={rowClass('comparator')}>Comparator</div>
            </td>
            <td className={`border border-black p-2 ${rowClass('comparator')}`}>Habb-e-Suranjan</td>
            <td className={`border border-black p-2 text-center ${rowClass('comparator')}`}>Oral</td>
            <td className="border border-black p-2 text-center" rowSpan={2}>
              <div className={rowClass('comparator')}>14 days</div>
            </td>
            <td className={`border border-black p-2 text-center ${rowClass('comparator')}`}>2 tab (500 mg each) twice daily</td>
            <td className={`border border-black p-2 text-center ${rowClass('comparator')}`}>Take after meals</td>
          </tr>
          <tr>
            <td className={`border border-black p-2 ${rowClass('comparator')}`}>Roghan e Suranjan</td>
            <td className={`border border-black p-2 text-center ${rowClass('comparator')}`}>Local</td>
            <td className={`border border-black p-2 text-center ${rowClass('comparator')}`}>Q.S./ 2 ml twice daily</td>
            <td className={`border border-black p-2 text-center ${rowClass('comparator')}`}>&nbsp;</td>
          </tr>
        </tbody>
      </table>
      <div className="flex items-center gap-2">
        <span className="font-bold">Date of Next follow up</span>
        <input type="date" className="border-b border-black outline-none flex-1 bg-transparent" value={nextFollowUpDate} readOnly />
      </div>
    </div>
  );
}

function ComplianceSection({ index }: { index: number }) {
  const label = `${ordinal(index)} Follow up (${followUpWeekLabel(index)})`;

  return (
    <div className="space-y-4">
      <div className="font-bold">Compliance</div>
      <div className="font-semibold">Medicine Count {label}</div>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Quantity of medicine given</span>
          <input type="text" className="border-b border-black outline-none w-full" />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Quantity of medicine returned</span>
          <input type="text" className="border-b border-black outline-none w-full" />
        </label>
      </div>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Use of Rescue Medication, if yes, name and frequency</span>
        <input type="text" className="border-b border-black outline-none w-full" />
      </label>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Were any dose missed?</span>
          <input type="text" className="border-b border-black outline-none w-full" placeholder="Yes / No" />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">If yes, how many</span>
          <input type="text" className="border-b border-black outline-none w-full" />
        </label>
      </div>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Reasons for missed doses</span>
        <input type="text" className="border-b border-black outline-none w-full" />
      </label>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Compliance Index</span>
          <input type="text" className="border-b border-black outline-none w-full" />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Overall compliance</span>
          <input type="text" className="border-b border-black outline-none w-full" placeholder="Excellent / Good / Poor" />
        </label>
      </div>
    </div>
  );
}

function AdverseEventsChecklist() {
  return (
    <div className="space-y-4">
      <div className="font-bold">Adverse events</div>
      <div>Whether the patient experienced any of the following:</div>
      <table className="w-full border-collapse border border-black">
        <thead>
          <tr>
            <th className="border border-black p-2 text-left">Event</th>
            <th className="border border-black p-2">Yes</th>
            <th className="border border-black p-2">No</th>
          </tr>
        </thead>
        <tbody>
          {[...ADVERSE_EVENTS, 'Any other adverse effect'].map((event) => (
            <tr key={event}>
              <td className="border border-black p-2">{event}</td>
              <td className="border border-black p-2">
                <input type="checkbox" className={`${checkboxClass} mx-auto block`} />
              </td>
              <td className="border border-black p-2">
                <input type="checkbox" className={`${checkboxClass} mx-auto block`} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RAIdentityFields({
  showPatientName = true,
  showSubjectId = false,
}: {
  showPatientName?: boolean;
  showSubjectId?: boolean;
}) {
  const { data, updateData } = usePatient();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Protocol No.:</span>
          <input type="text" className="border-b border-black outline-none w-full bg-transparent" value={PROTOCOL_NO} readOnly />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Centre Name:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.centreName}
            onChange={(event) => updateData('centreName', event.target.value)}
          />
        </label>
      </div>
      <div className={`grid ${showPatientName || showSubjectId ? 'grid-cols-3' : 'grid-cols-2'} gap-4`}>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Reg. No.:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.regNo}
            onChange={(event) => updateData('regNo', event.target.value)}
          />
        </label>
        {showSubjectId ? (
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">Subject ID:</span>
            <input
              type="text"
              className="border-b border-black outline-none w-full"
              value={data.sNo}
              onChange={(event) => updateData('sNo', event.target.value)}
            />
          </label>
        ) : null}
        {showPatientName ? (
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">Patient&apos;s Name:</span>
            <input
              type="text"
              className="border-b border-black outline-none w-full"
              value={data.patientName}
              onChange={(event) => updateData('patientName', event.target.value)}
            />
          </label>
        ) : null}
      </div>
    </div>
  );
}

function DiseaseActivityReferenceBlock() {
  return (
    <div className="border border-black p-3 space-y-2">
      <div className="font-bold">ASSESSMENT OF DISEASE ACTIVITY: DAS28 Form (Annexure VII)</div>
      <div>Disease activity assessment for Rheumatoid Arthritis is to be recorded in the dedicated RA DAS28 Form exactly as per protocol.</div>
    </div>
  );
}

function AcrCriteriaCalculator({
  embedded = false,
  showReferences = true,
}: {
  embedded?: boolean;
  showReferences?: boolean;
}) {
  const {
    jointInvolvement,
    setJointInvolvement,
    serology,
    setSerology,
    acutePhase,
    setAcutePhase,
    duration,
    setDuration,
    raFactorInput,
    setRaFactorInput,
    antiCcpInput,
    setAntiCcpInput,
    acrCrpInput,
    setAcrCrpInput,
    acrEsrInput,
    setAcrEsrInput,
    rfUpperLimit,
    setRfUpperLimit,
    acpaUpperLimit,
    setAcpaUpperLimit,
    crpUpperLimit,
    setCrpUpperLimit,
    esrUpperLimit,
    setEsrUpperLimit,
    symptomDurationValue,
    setSymptomDurationValue,
    symptomDurationUnit,
    setSymptomDurationUnit,
  } = useRAWorkflow();
  const assessment = useAcrCriteriaAssessment();
  const displayRfUpperLimit = assessment.effectiveRfUpperLimit;
  const displayAcpaUpperLimit = assessment.effectiveAcpaUpperLimit;
  const displayCrpUpperLimit = assessment.effectiveCrpUpperLimit;
  const displayEsrUpperLimit = assessment.effectiveEsrUpperLimit;
  const classificationResultClass =
    assessment.isDefiniteRa == null
      ? 'border-black bg-white text-black'
      : assessment.isDefiniteRa
        ? 'border-green-700 bg-green-50 text-green-900'
        : 'border-red-700 bg-red-50 text-red-900';

  const updateSerologyInputs = (next: {
    raFactorInput?: string;
    rfUpperLimit?: string;
    antiCcpInput?: string;
    acpaUpperLimit?: string;
  }) => {
    const nextRaFactor = next.raFactorInput ?? raFactorInput;
    const nextRfUpperLimit = (next.rfUpperLimit ?? rfUpperLimit) || displayRfUpperLimit;
    const nextAntiCcp = next.antiCcpInput ?? antiCcpInput;
    const nextAcpaUpperLimit = (next.acpaUpperLimit ?? acpaUpperLimit) || displayAcpaUpperLimit;
    const derived = deriveSerologyScore(nextRaFactor, nextRfUpperLimit, nextAntiCcp, nextAcpaUpperLimit);
    setSerology(derived.score);
  };

  const updateAcutePhaseInputs = (next: {
    acrCrpInput?: string;
    crpUpperLimit?: string;
    acrEsrInput?: string;
    esrUpperLimit?: string;
  }) => {
    const nextCrp = next.acrCrpInput ?? acrCrpInput;
    const nextCrpUpperLimit = (next.crpUpperLimit ?? crpUpperLimit) || displayCrpUpperLimit;
    const nextEsr = next.acrEsrInput ?? acrEsrInput;
    const nextEsrUpperLimit = (next.esrUpperLimit ?? esrUpperLimit) || displayEsrUpperLimit;
    const derived = deriveAcutePhaseScore(nextCrp, nextCrpUpperLimit, nextEsr, nextEsrUpperLimit);
    setAcutePhase(derived.score);
  };

  const updateDurationInput = (
    nextValue: string,
    nextUnit: 'days' | 'weeks' | 'months' | 'years',
  ) => {
    const derived = deriveDurationScore(nextValue, nextUnit);
    setDuration(derived.score);
  };

  const renderRadioRow = (
    group: string,
    label: string,
    value: number,
    selectedValue: number | null,
    setSelectedValue?: (value: number) => void,
  ) => {
    const selected = selectedValue === value;
    return (
      <tr
        key={`${group}-${label}`}
        className={`${selected ? 'bg-gray-50' : ''} ${setSelectedValue ? 'cursor-pointer' : ''}`}
        onClick={setSelectedValue ? () => setSelectedValue(value) : undefined}
      >
        <td className="border border-black p-2">{label}</td>
        <td className="border border-black p-2 text-center">{value}</td>
        <td className="border border-black p-2 text-center">
          <button
            type="button"
            aria-pressed={selected}
            aria-label={`${label} score ${value}`}
            onClick={setSelectedValue ? (event) => {
              event.stopPropagation();
              setSelectedValue(value);
            } : undefined}
            className={`mx-auto flex h-5 w-5 items-center justify-center border ${
              selected ? 'border-black bg-black text-white' : 'border-gray-600 bg-white text-transparent'
            } ${setSelectedValue ? 'cursor-pointer' : 'cursor-default'}`}
          >
            <span className="text-[11px] font-bold leading-none">{selected ? '✓' : '✓'}</span>
          </button>
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-4">
      <div className="font-bold">ACR-EULAR Screening Assessment</div>
      <div className="border border-black p-3 space-y-3 acr-screening-inputs">
        <div className="font-bold">Screening diagnostic inputs</div>
        <div className="grid grid-cols-2 gap-3 text-sm acr-screening-input-grid">
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">RA Factor</span>
            <input
              type="text"
              className="border-b border-black outline-none w-full"
              value={raFactorInput}
              onChange={(event) => {
                setRaFactorInput(event.target.value);
                updateSerologyInputs({ raFactorInput: event.target.value });
              }}
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">Anti CCP / ACPA</span>
            <input
              type="text"
              className="border-b border-black outline-none w-full"
              value={antiCcpInput}
              onChange={(event) => {
                setAntiCcpInput(event.target.value);
                updateSerologyInputs({ antiCcpInput: event.target.value });
              }}
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">CRP</span>
            <input
              type="text"
              className="border-b border-black outline-none w-full"
              value={acrCrpInput}
              onChange={(event) => {
                setAcrCrpInput(event.target.value);
                updateAcutePhaseInputs({ acrCrpInput: event.target.value });
              }}
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">ESR</span>
            <input
              type="text"
              className="border-b border-black outline-none w-full"
              value={acrEsrInput}
              onChange={(event) => {
                setAcrEsrInput(event.target.value);
                updateAcutePhaseInputs({ acrEsrInput: event.target.value });
              }}
            />
          </label>
          <label className="flex items-center gap-2 col-span-2">
            <span className="font-bold shrink-0">Duration of symptoms</span>
            <input
              type="number"
              min="0"
              className="border-b border-black outline-none w-32"
              value={symptomDurationValue}
              onChange={(event) => {
                setSymptomDurationValue(event.target.value);
                updateDurationInput(event.target.value, symptomDurationUnit);
              }}
            />
            <select
              className="border-b border-black bg-transparent outline-none"
              value={symptomDurationUnit}
              onChange={(event) => {
                const nextUnit = event.target.value as 'days' | 'weeks' | 'months' | 'years';
                setSymptomDurationUnit(nextUnit);
                updateDurationInput(symptomDurationValue, nextUnit);
              }}
            >
              <option value="days">Days</option>
              <option value="weeks">Weeks</option>
              <option value="months">Months</option>
              <option value="years">Years</option>
            </select>
          </label>
        </div>
        <div className="text-xs leading-relaxed no-print">
          RF: {assessment.serologyAutomation.rfAssessment.note} | Anti CCP: {assessment.serologyAutomation.acpaAssessment.note} | CRP: {assessment.acutePhaseAutomation.crpAssessment.note} | ESR: {assessment.acutePhaseAutomation.esrAssessment.note}
        </div>
      </div>

      <table className="w-full border-collapse border border-black text-sm acr-screening-score-table">
        <thead>
          <tr>
            <th className="border border-black p-2 w-16">S. No.</th>
            <th className="border border-black p-2 text-left">Domain</th>
            <th className="border border-black p-2 w-20">Score</th>
            <th className="border border-black p-2 w-24">Select</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-black p-2 font-bold align-top" rowSpan={6}>A.</td>
            <td className="border border-black p-2 font-bold" colSpan={3}>Joint involvement<sup>1</sup></td>
          </tr>
          {[
            ['1 large joint (shoulder, elbow, hip knee, ankle)', 0],
            ['2-10 large joints', 1],
            ['1-3 small joints (MCP, PIP, Thumb IP, MTP (2-5th) joints, and wrists)', 2],
            ['4-10 small joints', 3],
            ['>10 joints (at least 1 small joint)', 5],
          ].map(([label, value]) =>
            renderRadioRow('acr-joint', String(label), Number(value), jointInvolvement, setJointInvolvement),
          )}
          <tr>
            <td className="border border-black p-2 font-bold align-top" rowSpan={4}>B.</td>
            <td className="border border-black p-2 font-bold" colSpan={3}>Serology<sup>2</sup></td>
          </tr>
          {[
            ['Negative RF and negative ACPA', 0],
            ['Low-positive RF or Low-positive ACPA (≤3 times ULN)', 2],
            ['High-positive RF or High-positive ACPA (>3 times ULN)', 3],
          ].map(([label, value]) =>
            renderRadioRow('acr-serology', String(label), Number(value), serology, setSerology),
          )}
          <tr>
            <td className="border border-black p-2 font-bold align-top" rowSpan={3}>C.</td>
            <td className="border border-black p-2 font-bold" colSpan={3}>Acute-phase reactants</td>
          </tr>
          {[
            ['Normal CRP and normal ESR', 0],
            ['Abnormal CRP or abnormal ESR', 1],
          ].map(([label, value]) =>
            renderRadioRow('acr-acute', String(label), Number(value), acutePhase, setAcutePhase),
          )}
          <tr>
            <td className="border border-black p-2 font-bold align-top" rowSpan={3}>D.</td>
            <td className="border border-black p-2 font-bold" colSpan={3}>Duration of Symptoms<sup>3</sup></td>
          </tr>
          {[
            ['<6 weeks', 0],
            ['≥6 weeks', 1],
          ].map(([label, value]) =>
            renderRadioRow('acr-duration', String(label), Number(value), duration, setDuration),
          )}
          <tr>
            <td className="border border-black p-2 font-bold" colSpan={2}>Total Score</td>
            <td className="border border-black p-2 text-center font-bold">{assessment.totalScore ?? 'Pending'}</td>
            <td className="border border-black p-2 text-center font-bold">/10</td>
          </tr>
        </tbody>
      </table>

      <div className={`border p-3 acr-classification-result ${classificationResultClass}`}>
        <div className="font-bold">Classification Result</div>
        <div>
          {assessment.isDefiniteRa == null
            ? 'Awaiting complete screening inputs to interpret the ACR-EULAR score.'
            : assessment.isDefiniteRa
              ? 'Patient fulfills ACR-EULAR criteria for definite RA (≥6/10).'
              : 'Patient does not yet fulfill ACR-EULAR criteria for definite RA (<6/10).'}
        </div>
        <div className="mt-1 text-xs">
          {assessment.isDefiniteRa == null
            ? 'Use this result while marking inclusion criterion: "Patients fulfilling the ACR criteria for rheumatoid arthritis" in the screening form above.'
            : assessment.isDefiniteRa
              ? 'Eligible to proceed for further enrollment in the protocol.'
              : 'Not eligible for further enrollment on this criterion.'}
        </div>
      </div>

      {showReferences ? (
        <div className="text-xs leading-relaxed space-y-2">
          <div>[Aletaha et al, 2010; Funovits et al, 2010]</div>
          <div><sup>1</sup> Joint involvement refers to any swollen or tender joint on examination, which may be confirmed by imaging evidence of synovitis. DIP joints, first CMC joints, and first MTP joints are excluded from assessment.</div>
          <div><sup>2</sup> Where RF information is only available as positive or negative, a positive result should be scored as low-positive for RF.</div>
          <div><sup>3</sup> Duration of symptoms refers to patient self-report of the duration of signs or symptoms of synovitis (e.g., pain, swelling, tenderness) of joints that are clinically involved at the time of assessment, regardless of treatment status.</div>
        </div>
      ) : null}
    </div>
  );
}

export function RAAcrCriteriaForm() {
  return (
    <PageShell annexure="Annexure-V" title="ACR-EULAR Rheumatoid Arthritis Classification Criteria">
      <RAIdentityFields showSubjectId />
      <AcrCriteriaSummary />
      <div className="no-print">
        <AcrCriteriaCalculator showReferences />
      </div>
    </PageShell>
  );
}

export function RADas28Form() {
  const { pga, setPga, esr, setEsr, jointState, setJointState } = useRAWorkflow();
  const jointRows = [
    { label: 'Shoulder', leftKey: 'shoulder-l', rightKey: 'shoulder-r' },
    { label: 'Elbow', leftKey: 'elbow-l', rightKey: 'elbow-r' },
    { label: 'Wrist', leftKey: 'wrist-l', rightKey: 'wrist-r' },
    { label: 'Metacarpophalangeal (MCP) 1', leftKey: 'mcp1-l', rightKey: 'mcp1-r' },
    { label: 'Metacarpophalangeal (MCP) 2', leftKey: 'mcp2-l', rightKey: 'mcp2-r' },
    { label: 'Metacarpophalangeal (MCP) 3', leftKey: 'mcp3-l', rightKey: 'mcp3-r' },
    { label: 'Metacarpophalangeal (MCP) 4', leftKey: 'mcp4-l', rightKey: 'mcp4-r' },
    { label: 'Metacarpophalangeal (MCP) 5', leftKey: 'mcp5-l', rightKey: 'mcp5-r' },
    { label: 'Proximal Interphalangeal (PIP) 1', leftKey: 'pip1-l', rightKey: 'pip1-r' },
    { label: 'Proximal Interphalangeal (PIP) 2', leftKey: 'pip2-l', rightKey: 'pip2-r' },
    { label: 'Proximal Interphalangeal (PIP) 3', leftKey: 'pip3-l', rightKey: 'pip3-r' },
    { label: 'Proximal Interphalangeal (PIP) 4', leftKey: 'pip4-l', rightKey: 'pip4-r' },
    { label: 'Proximal Interphalangeal (PIP) 5', leftKey: 'pip5-l', rightKey: 'pip5-r' },
    { label: 'Knee', leftKey: 'knee-l', rightKey: 'knee-r' },
  ];

  const countChecked = (keys: string[]) => keys.reduce((sum, key) => sum + (jointState[key] ? 1 : 0), 0);
  const leftSwollenSubtotal = countChecked(jointRows.map((joint) => `${joint.leftKey}-swollen`));
  const leftTenderSubtotal = countChecked(jointRows.map((joint) => `${joint.leftKey}-tender`));
  const rightSwollenSubtotal = countChecked(jointRows.map((joint) => `${joint.rightKey}-swollen`));
  const rightTenderSubtotal = countChecked(jointRows.map((joint) => `${joint.rightKey}-tender`));
  const sjc = leftSwollenSubtotal + rightSwollenSubtotal;
  const tjc = leftTenderSubtotal + rightTenderSubtotal;
  const esrValue = Number(esr);
  const das28Value =
    esrValue > 0
      ? 0.56 * Math.sqrt(tjc) + 0.28 * Math.sqrt(sjc) + 0.7 * Math.log(esrValue) + 0.014 * pga
      : null;

  const interpretation =
    das28Value == null
      ? ''
      : das28Value < 2.6
        ? 'Remission (Rem)'
        : das28Value < 3.2
          ? 'Low Disease Activity (LDA)'
          : das28Value <= 5.1
            ? 'Moderate Disease Activity (MDA)'
            : 'High Disease Activity (HDA/HAD)';

  const toggleJoint = (key: string) => {
    setJointState((current) => ({ ...current, [key]: !current[key] }));
  };

  return (
    <PageShell annexure="Annexure-VII" title="DAS28 Form">
      <RAIdentityFields showSubjectId />
      <div className="font-bold">ASSESSMENT OF DISEASE ACTIVITY: DAS28 Form (At 6th FU: End of Treatment)</div>
      <div className="space-y-3">
        <div className="font-bold">Patient&apos;s Global Assessment of Disease Activity (on a VAS of 0-100mm)</div>
        <div>How active was your arthritis during the past week?</div>
        <div className="border border-black px-4 py-4 space-y-4">
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={pga}
            onChange={(event) => setPga(Number(event.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-xs">
            {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((value) => (
              <span key={value}>{value}{value === 100 ? ' mm' : ''}</span>
            ))}
          </div>
          <div className="flex justify-between gap-2 text-[11px] text-center">
            <span>Not active at all</span>
            <span>Mildly active</span>
            <span>Moderately active</span>
            <span>Severely active</span>
            <span>Very severely active</span>
            <span>Extremely active</span>
          </div>
          <div className="font-bold text-center">Selected PGA: {pga} mm</div>
        </div>
      </div>
      <div className="font-semibold">Form A</div>
      <table className="w-full border-collapse border border-black text-sm">
        <thead>
          <tr>
            <th className="border border-black p-2 text-left">28 Joints</th>
            <th className="border border-black p-2" colSpan={2}>Left</th>
            <th className="border border-black p-2" colSpan={2}>Right</th>
          </tr>
          <tr>
            <th className="border border-black p-2" />
            <th className="border border-black p-2">Swollen</th>
            <th className="border border-black p-2">Tender</th>
            <th className="border border-black p-2">Swollen</th>
            <th className="border border-black p-2">Tender</th>
          </tr>
        </thead>
        <tbody>
          {jointRows.map((joint) => (
            <tr key={joint.label}>
              <td className="border border-black p-2">{joint.label}</td>
              {[
                `${joint.leftKey}-swollen`,
                `${joint.leftKey}-tender`,
                `${joint.rightKey}-swollen`,
                `${joint.rightKey}-tender`,
              ].map((key) => (
                <td key={key} className="border border-black p-2 text-center">
                  <input type="checkbox" className={checkboxClass} checked={Boolean(jointState[key])} onChange={() => toggleJoint(key)} />
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <td className="border border-black p-2 font-bold">Subtotal</td>
            <td className="border border-black p-2 text-center font-bold">{leftSwollenSubtotal}</td>
            <td className="border border-black p-2 text-center font-bold">{leftTenderSubtotal}</td>
            <td className="border border-black p-2 text-center font-bold">{rightSwollenSubtotal}</td>
            <td className="border border-black p-2 text-center font-bold">{rightTenderSubtotal}</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold">Total</td>
            <td className="border border-black p-2 text-center font-bold" colSpan={2}>Swollen {sjc}</td>
            <td className="border border-black p-2 text-center font-bold" colSpan={2}>Tender {tjc}</td>
          </tr>
        </tbody>
      </table>

      <div className="font-semibold">Form B</div>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Swollen Joint Count (0-28)</span>
          <input type="text" className="border-b border-black outline-none w-full bg-transparent" value={String(sjc)} readOnly />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Tender Joint Count (0-28)</span>
          <input type="text" className="border-b border-black outline-none w-full bg-transparent" value={String(tjc)} readOnly />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">ESR (mm/hr)</span>
          <input
            type="number"
            min="0"
            className="border-b border-black outline-none w-full"
            value={esr}
            onChange={(event) => setEsr(event.target.value)}
          />
        </label>
        <label className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="basis-full font-bold leading-snug">PGA = Patient&apos;s Global Assessment of Disease Activity on VAS</span>
          <input type="text" className="min-w-0 flex-1 border-b border-black outline-none bg-transparent" value={`${pga} mm`} readOnly />
        </label>
      </div>

      <div className="font-semibold">DAS28 = 0.56 × √(TJC) + 0.28 × √(SJC) + 0.70 × Ln(ESR) + 0.014 × PGA</div>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex min-w-0 flex-col gap-2 rounded-md border border-blue-300 bg-blue-50 px-3 py-2 shadow-sm">
          <span className="inline-flex w-fit rounded-full bg-blue-700 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">Calculated DAS28</span>
          <input
            type="text"
            className="min-w-0 w-full border-b border-blue-400 bg-transparent font-bold text-blue-900 outline-none"
            value={das28Value == null ? '' : das28Value.toFixed(2)}
            readOnly
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Interpretation</span>
          <input type="text" className="border-b border-black outline-none w-full bg-transparent" value={interpretation} readOnly />
        </label>
      </div>

      <div className="space-y-1">
        <div className="font-bold">Interpretation (DAS28):</div>
        <div>• Remission (Rem): &lt; 2.6</div>
        <div>• Low Disease Activity (LDA): ≥ 2.6 to &lt; 3.2</div>
        <div>• Moderate Disease Activity (MDA): 3.2 to 5.1</div>
        <div>• High Disease Activity (HDA/HAD): &gt; 5.1</div>
      </div>
    </PageShell>
  );
}

export function RAPgaForm() {
  const { pga, setPga } = useRAWorkflow();

  return (
    <PageShell title="Patient's Global Assessment of Disease Activity (on a VAS of 0-100mm)">
      <RAIdentityFields showSubjectId />
      <div className="font-bold">Patient&apos;s Global Assessment of Disease Activity (on a VAS of 0-100mm)</div>
      <div>How active was your arthritis during the past week?</div>
      <div className="border border-black px-4 py-4 space-y-4">
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={pga}
          onChange={(event) => setPga(Number(event.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-xs">
          {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((value) => (
            <span key={value}>{value}{value === 100 ? ' mm' : ''}</span>
          ))}
        </div>
        <div className="flex justify-between gap-2 text-[11px] text-center">
          <span>Not active at all</span>
          <span>Mildly active</span>
          <span>Moderately active</span>
          <span>Severely active</span>
          <span>Very severely active</span>
          <span>Extremely active</span>
        </div>
        <div className="font-bold text-center">Selected PGA: {pga} mm</div>
      </div>
      <div className="border border-black p-3">
        <div className="font-bold">Linked Use</div>
        <div>This PGA value is automatically used in the RA DAS28 Form.</div>
      </div>
    </PageShell>
  );
}

export function RAScreeningForm() {
  const inclusion = [
    'Patients of either sex in the age group of 18-60 years',
    'Patients fulfilling the ACR criteria for rheumatoid arthritis',
  ];
  const exclusion = [
    'Severe cases of RA (Stage III & IV) & diagnosed cases of ankylosing spondylosis/ Gout',
    'Cases with systemic manifestation of Rheumatoid arthritis',
    'Abnormality in any investigation done at baseline (SGOT, SGPT and ALP, Sr Creatinine, B. Urea would be considered abnormal if raised > 2 1/2 times the normal value), also patients with GFR less than 60 will be excluded from the study.',
    'Patient with High grade fever',
    'Disorders requiring long term treatment',
    'Patient is on treatment for any illness related to Endocrine & metabolic disorders',
    'Pregnancy and lactation',
    'Drug addicts (Alcohol, drugs)',
  ];
  const { data, updateData } = usePatient();
  const acrAssessment = useAcrCriteriaAssessment();
  const {
    inclusionSelections,
    setInclusionSelections,
    exclusionSelections,
    setExclusionSelections,
    participationChoice,
    setParticipationChoice,
    objectivesExplained,
    setObjectivesExplained,
    pisProvided,
    setPisProvided,
    eligibilityConfirmed,
    setEligibilityConfirmed,
  } = useRAWorkflow();
  const inclusionSelectionsWithAcr = {
    ...inclusionSelections,
    1: acrAssessment.isDefiniteRa == null ? '' : acrAssessment.isDefiniteRa ? 'YES' : 'NO',
  } as Record<number, 'YES' | 'NO' | ''>;

  const renderSingleSelectRow = (
    field: 'sex' | 'maritalStatus' | 'natureOfWork' | 'socioEconomicStatus',
    options: string[],
    name: string,
  ) => (
    <div className={getMappedSelectionClass(data[field], 'flex items-center gap-4 flex-wrap')}>
      {options.map((option) => (
        <label key={option} className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name={name}
            className="sr-only"
            checked={data[field] === option}
            onChange={() => updateData(field, option)}
          />
          <span className="flex items-center gap-2">
            <span
              className={`flex h-5 w-5 items-center justify-center border border-black text-[13px] font-bold leading-none ${
                data[field] === option ? 'bg-black text-white' : 'bg-white text-transparent'
              }`}
            >
              {data[field] === option ? '✓' : ''}
            </span>
            <span className={data[field] === option ? 'font-bold' : ''}>{option}</span>
          </span>
        </label>
      ))}
    </div>
  );

  return (
    <PageShell
      annexure="Annexure-I"
      title="Screening Form"
      className="ra-screening-page"
      printLead={
        <div className="screening-print-note border border-black px-2 py-1 text-center text-[11px] font-semibold leading-tight">
          Kindly print on both sides of the paper (front and back) to reduce paper usage.
        </div>
      }
      printFooter={<div className="screening-print-page-number" />}
    >
      <SharedHeader highlightEmpty />
      <table className="w-full border-collapse border border-black">
        <tbody>
          <tr>
            <td className="border border-black p-2">
              <label className="flex min-w-0 items-center gap-2">
                <span className="font-bold shrink-0">Name:</span>
                <input
                  type="text"
                  className={getMappedFieldClass(data.patientName, 'min-w-0 flex-1')}
                  value={data.patientName}
                  onChange={(event) => updateData('patientName', event.target.value)}
                />
              </label>
            </td>
            <td className="border border-black p-2">
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2">
                  <span className="font-bold shrink-0">Age:</span>
                  <input
                    type="text"
                    className={getMappedFieldClass(data.age, 'w-16 text-center')}
                    value={data.age}
                    onChange={(event) => updateData('age', event.target.value)}
                  />
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold shrink-0">Sex:</span>
                  {renderSingleSelectRow('sex', ['Male', 'Female', 'Transgender'], 'ra-sex')}
                </div>
              </div>
            </td>
            <td className="border border-black p-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold shrink-0">M/S:</span>
                {renderSingleSelectRow('maritalStatus', ['Single', 'Married', 'Divorced'], 'ra-marital-status')}
              </div>
            </td>
          </tr>
          <tr>
            <td className="border border-black p-2">
              <label className="flex min-w-0 items-center gap-2">
                <span className="font-bold shrink-0">EDU:</span>
                <input
                  type="text"
                  className={getMappedFieldClass(data.education, 'min-w-0 flex-1')}
                  value={data.education}
                  onChange={(event) => updateData('education', event.target.value)}
                />
              </label>
            </td>
            <td className="border border-black p-2">
              <label className="flex min-w-0 items-center gap-2">
                <span className="font-bold shrink-0">OCC:</span>
                <input
                  type="text"
                  className={getMappedFieldClass(data.occupation, 'min-w-0 flex-1')}
                  value={data.occupation}
                  onChange={(event) => updateData('occupation', event.target.value)}
                />
              </label>
            </td>
            <td className="border border-black p-2">
              <label className="flex min-w-0 items-center gap-2">
                <span className="font-bold shrink-0">Phone:</span>
                <input
                  type="text"
                  className={getMappedFieldClass(data.contactNo, 'min-w-0 flex-1')}
                  value={data.contactNo}
                  onChange={(event) => updateData('contactNo', event.target.value)}
                />
              </label>
            </td>
          </tr>
          <tr>
            <td className="border border-black p-2">
              <label className="flex min-w-0 items-center gap-2">
                <span className="font-bold shrink-0">Phone(relative):</span>
                <input
                  type="text"
                  className={getMappedFieldClass(data.relativePhone, 'min-w-0 flex-1')}
                  value={data.relativePhone}
                  onChange={(event) => updateData('relativePhone', event.target.value)}
                />
              </label>
            </td>
            <td className="border border-black p-2">
              <label className="flex min-w-0 items-center gap-2">
                <span className="font-bold shrink-0">Income:</span>
                <input
                  type="text"
                  className={getMappedFieldClass(data.income, 'min-w-0 flex-1')}
                  value={data.income}
                  onChange={(event) => updateData('income', event.target.value)}
                />
              </label>
            </td>
            <td className="border border-black p-2">
              <label className="flex min-w-0 items-center gap-2">
                <span className="font-bold shrink-0">E mail:</span>
                <input
                  type="text"
                  className={getMappedFieldClass(data.email, 'min-w-0 flex-1')}
                  value={data.email}
                  onChange={(event) => updateData('email', event.target.value)}
                />
              </label>
            </td>
          </tr>
          <tr>
            <td className="border border-black p-2">
              <div className="space-y-2">
                <div>
                  <span className="font-bold">Nature of Work:</span>{' '}
                  <span>{data.natureOfWork || 'Sedentary / Moderate / Strenuous'}</span>
                </div>
                {renderSingleSelectRow('natureOfWork', ['Sedentary', 'Moderate', 'Strenuous'], 'ra-nature-of-work')}
              </div>
            </td>
            <td className="border border-black p-2" colSpan={2}>
              <div className="space-y-2">
                <div>
                  <span className="font-bold">Socio-economic Status:</span>{' '}
                  <span>{data.socioEconomicStatus || 'Lower / Middle / Higher'}</span>
                </div>
                {renderSingleSelectRow('socioEconomicStatus', ['Lower', 'Middle', 'Higher'], 'ra-socio-economic-status')}
              </div>
            </td>
          </tr>
          <tr>
            <td className="border border-black p-2" colSpan={3}>
              <label className="flex items-center gap-2">
                <span className="font-bold shrink-0">Address:</span>
                <input
                  type="text"
                  className={getMappedFieldClass(data.address, 'w-full')}
                  value={data.address}
                  onChange={(event) => updateData('address', event.target.value)}
                />
              </label>
            </td>
          </tr>
        </tbody>
      </table>
      <ScreeningCriteriaTable
        criteria={inclusion}
        namePrefix="ra-inclusion"
        prompt="A response of 'No' disqualifies subject from the study - INCLUSION CRITERIA"
        selections={inclusionSelectionsWithAcr}
        onSelectionChange={(index, value) =>
          index === 1 ? undefined : setInclusionSelections((current) => ({ ...current, [index]: value }))
        }
      />
      <ScreeningCriteriaTable
        criteria={exclusion}
        namePrefix="ra-exclusion"
        prompt="A response of 'Yes' disqualifies subject from the study - EXCLUSION CRITERIA"
        selections={exclusionSelections}
        onSelectionChange={(index, value) =>
          setExclusionSelections((current) => ({ ...current, [index]: value }))
        }
      />
      <div className="space-y-2 ra-screening-acr-block">
        <AcrCriteriaCalculator embedded showReferences={false} />
      </div>
      <div className="space-y-4">
        <BinaryChoiceLine
          label="Patient willing to participate into the study:"
          name="ra-participation-choice"
          value={participationChoice}
          onChange={setParticipationChoice}
        />
        <StatementCheckboxLine
          checked={objectivesExplained}
          onChange={() => setObjectivesExplained((value) => !value)}
          text="Pt explained about the objectives, risk, benefits, common adverse event of the drug of the trial."
        />
        <StatementCheckboxLine
          checked={pisProvided}
          onChange={() => setPisProvided((value) => !value)}
          text="Pt has been provided with a copy of PIS & ICF in a language which he/she is comfortable for patient to read, write & understand."
        />
        <StatementCheckboxLine
          checked={eligibilityConfirmed}
          onChange={() => setEligibilityConfirmed((value) => !value)}
          text="Patient met all the inclusion criteria and did not meet any of the exclusion criteria."
        />
        <div className="pl-7">
          Patient was called-up to come for Registration on date{' '}
          <input
            type="date"
            className="border-b border-black outline-none"
            value={data.dateOfRegistration}
            onChange={(event) => updateData('dateOfRegistration', event.target.value)}
          />
        </div>
      </div>
      <SignatureRow />
    </PageShell>
  );
}

export function RABaselineForm() {
  const formRef = useRef<HTMLDivElement>(null);
  useVacantFieldStyling(formRef);

  return (
    <PageShell annexure="Annexure-II" title="Case Record Form">
      <div ref={formRef} className="space-y-6">
        <SharedHeader highlightEmpty />
        <PatientParticulars />
        <div className="space-y-3">
          <div className="font-bold">CLINICAL OBSERVATIONS</div>
          <div>Present Complaints with duration:</div>
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-2">
              <span>{index + 1}.</span>
              <input type="text" className="border-b border-black outline-none w-full" />
            </div>
          ))}
          <div>History of Present Illness: <input type="text" className="border-b border-black outline-none w-full" /></div>
          <div>History of Past Illness: <input type="text" className="border-b border-black outline-none w-full" /></div>
          <div>Personal History: <input type="text" className="border-b border-black outline-none w-full" /></div>
          <div>Family History: <input type="text" className="border-b border-black outline-none w-full" /></div>
          <div>Treatment History: <input type="text" className="border-b border-black outline-none w-full" /></div>
        </div>
        <MizajTable />
        <TemperamentAssessmentChart persistDraftKey="ra-baseline-mizaj-map" />
        <PhysicalExamSection draftPrefix="ra-baseline" />
        <PulseExamTable heading="Baseline" draftPrefix="ra-baseline-pulse" />
        <ClinicalAssessmentSection heading="At Baseline" draftPrefix="ra-baseline-clinical" />
        <DiseaseActivityReferenceBlock />
        <BaselineLabs />
        <DrugDispensedTable visitPrefix="ra-baseline" visitIndex={0} />
        <SignatureRow />
      </div>
    </PageShell>
  );
}

export function RAFollowUpForm({
  index,
}: {
  index: number;
}) {
  const formRef = useRef<HTMLDivElement>(null);
  useVacantFieldStyling(formRef);
  const weekLabel = followUpWeekLabel(index);
  const title = `${ordinal(index)} Follow-Up (${weekLabel})`;
  const isFinal = index === 6;

  return (
    <PageShell title={title}>
      <div ref={formRef} className="space-y-6">
        <SharedHeader followUp highlightEmpty visitDateField={`ra-followup-${index}-date`} />
        <ComplianceSection index={index} />
        <AdverseEventsChecklist />
        <PhysicalExamSection includeSystemic={isFinal} draftPrefix={`ra-followup-${index}`} />
        <PulseExamTable heading={`${ordinal(index)} Follow Up (${weekLabel})`} includeEndTreatment={isFinal} draftPrefix={`ra-followup-${index}-pulse`} />
        {isFinal ? <MizajTable includeEndTreatment /> : null}
        {isFinal ? (
          <TemperamentAssessmentChart
            persistDraftKey="ra-final-mizaj-map"
            importDraftKey="ra-baseline-mizaj-map"
            showImportBaselineButton
            syncWithPatientMizaj={false}
          />
        ) : null}
        <ClinicalAssessmentSection
          heading={isFinal ? `${ordinal(index)} Follow Up (${weekLabel}) / At End of treatment` : `${ordinal(index)} Follow Up (${weekLabel})`}
          includeEndTreatment={false}
          draftPrefix={`ra-followup-${index}-clinical`}
        />
        {isFinal ? <DiseaseActivityReferenceBlock /> : null}
        {index === 1 ? <FollowUpLabs heading={`${ordinal(index)} Follow up (${weekLabel})`} /> : null}
        {isFinal ? (
          <FollowUpLabs heading={`6th Follow Up (${weekLabel}) / At the End of treatment`} />
        ) : null}
        <DrugDispensedTable visitPrefix={`ra-followup-${index}`} visitIndex={index} />
        <SignatureRow />
      </div>
    </PageShell>
  );
}

export function RAGlobalEvaluation() {
  return (
    <PageShell title="Global Evaluation">
      <div className="space-y-4">
        <div className="font-bold">Patient Global Assessment of Response to Therapy (PGART):</div>
        <div>Poor / Satisfactory / Good / Excellent</div>
      </div>
      <div className="space-y-4">
        <div className="font-bold">Investigator Global Assessment of Response to Therapy (IGART):</div>
        <div>Not Effective / Effective / Very Effective</div>
      </div>
      <div className="flex items-center gap-4">
        <span className="font-bold">Patient completed study:</span>
        <label className="flex items-center gap-2">Yes <input type="checkbox" /></label>
        <label className="flex items-center gap-2">No <input type="checkbox" /></label>
      </div>
      <div className="space-y-2">
        <div className="font-bold">If No: Reason for drop out / Discontinuation</div>
        <div>1. Poor Compliance</div>
        <div>2. Lost to follow up</div>
        <div>3. Adverse event</div>
        <div>4. Abnormal Lab parameter</div>
        <div>5. Poor efficacy</div>
        <div>6. Concurrent illness</div>
        <div className="flex items-center gap-2">
          <span>7. Any other reason: Give details:</span>
          <input type="text" className="border-b border-black outline-none flex-1" />
        </div>
      </div>
      <div className="pt-10 space-y-2">
        <div className="flex items-center gap-2">Investigator&apos;s Signature: <input type="text" className="border-b border-black outline-none flex-1 bg-transparent" /></div>
        <div className="flex items-center gap-2">Name: <input type="text" className="border-b border-black outline-none flex-1 bg-transparent" /></div>
        <div className="flex items-center gap-2">Seal: <input type="text" className="border-b border-black outline-none flex-1 bg-transparent" /></div>
        <div className="flex items-center gap-2">Date: <input type="date" className="border-b border-black outline-none flex-1 bg-transparent" /></div>
      </div>
    </PageShell>
  );
}

export function RASummaryDataSheet() {
  const { data, updateData } = usePatient();

  return (
    <PageShell title="Summary Data Sheet">
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Centre:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.centreName}
            onChange={(event) => updateData('centreName', event.target.value)}
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">S. No.:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.sNo}
            onChange={(event) => updateData('sNo', event.target.value)}
          />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Subject ID:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.regNo}
            onChange={(event) => updateData('regNo', event.target.value)}
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Date of start of Treatment:</span>
          <input type="date" className="border-b border-black outline-none w-full" />
        </label>
      </div>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Quantity of Study Drug consumed:</span>
        <input type="text" className="border-b border-black outline-none w-full" />
      </label>
      {[
        'Side-effects observed',
        'Abnormalities detected on Clinical Examination',
        'Abnormalities detected on Lab. Investigations',
        'Other medication given',
      ].map((item) => (
        <div key={item} className="space-y-2">
          <div className="flex items-center gap-4">
            <span className="font-bold">{item}:</span>
            <label className="flex items-center gap-2">No <input type="checkbox" /></label>
            <label className="flex items-center gap-2">Yes <input type="checkbox" /></label>
          </div>
          <div className="flex items-center gap-2">
            <span>If yes, details:</span>
            <input type="text" className="border-b border-black outline-none flex-1" />
          </div>
        </div>
      ))}
      <div className="space-y-2">
        <div className="font-bold">Overall impression of the Investigator about the drug:</div>
        <div>1 = Safe</div>
        <div>2 = Doubtful</div>
        <div>3 = Unsafe</div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Age:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.age}
            onChange={(event) => updateData('age', event.target.value)}
          />
          <span>Years</span>
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Gender:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.sex}
            onChange={(event) => updateData('sex', event.target.value)}
          />
        </label>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-bold">Date of completion of treatment:</span>
        <input
          type="date"
          className="border-b border-black outline-none flex-1"
          value={data.dateOfCompletion}
          onChange={(event) => updateData('dateOfCompletion', event.target.value)}
        />
      </div>
      <div className="pt-10">
        <input type="text" className="border-b border-black outline-none w-full h-12 mb-2 bg-transparent" />
        <div className="font-bold">Principal Investigator&apos;s Signature</div>
        <div className="mt-2 flex items-center gap-2">Date: <input type="date" className="border-b border-black outline-none flex-1 bg-transparent" /></div>
      </div>
    </PageShell>
  );
}

export function RAAssessmentOfResult() {
  const { data, updateData, getDraftValue } = usePatient();
  const { getFieldValue } = useLabImport();
  const { pga, esr, jointState } = useRAWorkflow();
  const followUps = ['1st FU', '2nd FU', '3rd FU', '4th FU', '5th FU', '6th FU'] as const;
  const patientIdentifiers = [data.sNo, data.regNo]
    .map((value) => String(value || '').trim())
    .filter(Boolean);

  const sanitizeResolvedValue = (value: string) => {
    const normalized = String(value || '').trim();
    if (
      !normalized ||
      normalized === '-' ||
      patientIdentifiers.includes(normalized) ||
      /(?:^|[-/])(wf|reg)[a-z0-9-]*$/i.test(normalized) ||
      /-p-[a-z0-9]+$/i.test(normalized)
    ) {
      return '';
    }
    return normalized;
  };

  const renderDerivedValue = (value: string, align: 'left' | 'center' = 'center') => {
    const sanitized = sanitizeResolvedValue(value);
    return (
      <div
        className={`min-h-6 w-full whitespace-pre-wrap break-words ${sanitized ? 'text-black' : 'vacant-field-empty'} ${
          align === 'center' ? 'text-center' : 'text-left'
        }`}
      >
        {sanitized || ' '}
      </div>
    );
  };

  const getClinicalValue = (prefix: string, fieldKey: string) => sanitizeResolvedValue(getDraftValue(`${prefix}-${fieldKey}`));
  const getVisitClinicalValue = (index: number, fieldKey: string) => getClinicalValue(`ra-followup-${index}-clinical`, fieldKey);
  const parseNumericScore = (value: string) => {
    const parsed = getFirstNumericValue(value);
    return parsed == null ? null : parsed;
  };
  const computeClinicalTotal = (values: string[]) => {
    if (values.every((value) => !sanitizeResolvedValue(value))) {
      return '';
    }
    const numericValues = values.map((value) => parseNumericScore(value));
    if (numericValues.some((value) => value == null)) {
      return '';
    }
    return String(numericValues.reduce((sum, value) => sum + (value || 0), 0));
  };

  const baselineClinicalValues = RA_CLINICAL_ASSESSMENT_FIELDS.map((field) =>
    getClinicalValue('ra-baseline-clinical', field.key),
  );
  const baselineTotalScore = computeClinicalTotal(baselineClinicalValues);
  const followUpRows = followUps.map((label, visitIndex) => {
    const index = visitIndex + 1;
    const parameterValues = Object.fromEntries(
      RA_CLINICAL_ASSESSMENT_FIELDS.map((field) => [field.key, getVisitClinicalValue(index, field.key)]),
    ) as Record<(typeof RA_CLINICAL_ASSESSMENT_FIELDS)[number]['key'], string>;
    const total = computeClinicalTotal(Object.values(parameterValues));
    return { label, index, parameterValues, total };
  });

  const baselineTotalNumber = parseNumericScore(baselineTotalScore);
  const finalTotalNumber = parseNumericScore(followUpRows[5]?.total || '');
  const reductionInScore =
    baselineTotalNumber != null && finalTotalNumber != null ? String(baselineTotalNumber - finalTotalNumber) : '';
  const percentageEfficacy =
    baselineTotalNumber && finalTotalNumber != null
      ? Math.max(0, ((baselineTotalNumber - finalTotalNumber) / baselineTotalNumber) * 100).toFixed(2)
      : '';

  const countChecked = (keys: string[]) => keys.reduce((sum, key) => sum + (jointState[key] ? 1 : 0), 0);
  const finalSjc = countChecked(RA_DAS28_JOINT_ROWS.flatMap((joint) => [`${joint.leftKey}-swollen`, `${joint.rightKey}-swollen`]));
  const finalTjc = countChecked(RA_DAS28_JOINT_ROWS.flatMap((joint) => [`${joint.leftKey}-tender`, `${joint.rightKey}-tender`]));
  const finalEsrValue = Number(esr);
  const postTreatmentDas28 =
    finalEsrValue > 0
      ? 0.56 * Math.sqrt(finalTjc) + 0.28 * Math.sqrt(finalSjc) + 0.7 * Math.log(finalEsrValue) + 0.014 * pga
      : null;
  const baselineDas28 = sanitizeResolvedValue(getDraftValue('ra-baseline-das28'));
  const postTreatmentDas28Text = postTreatmentDas28 == null ? '' : postTreatmentDas28.toFixed(2);
  const baselineDas28Number = parseNumericScore(baselineDas28);
  const postTreatmentDas28Number = parseNumericScore(postTreatmentDas28Text);
  const reductionInDas28 =
    baselineDas28Number != null && postTreatmentDas28Number != null
      ? (baselineDas28Number - postTreatmentDas28Number).toFixed(2)
      : '';

  const baselineCrp = sanitizeResolvedValue(getFieldValue('ra', 'baseline', 'crp'));
  const finalCrp = sanitizeResolvedValue(getFieldValue('ra', 'final', 'crp'));
  const resolveEsrSummary = (visitLabel: 'baseline' | 'final') => {
    const firstHour = sanitizeResolvedValue(getFieldValue('ra', visitLabel, 'esr_1'));
    const secondHour = sanitizeResolvedValue(getFieldValue('ra', visitLabel, 'esr_2'));
    if (firstHour && secondHour) {
      return `1st hr: ${firstHour}; 2nd hr: ${secondHour}`;
    }
    return firstHour || secondHour || '';
  };
  const baselineEsr = resolveEsrSummary('baseline');
  const finalEsr = resolveEsrSummary('final');

  return (
    <PageShell title="Assessment of Results">
      <div className="grid grid-cols-3 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">S. No.:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.sNo}
            onChange={(event) => updateData('sNo', event.target.value)}
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Reg. No.:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.regNo}
            onChange={(event) => updateData('regNo', event.target.value)}
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Date of Registration:</span>
          <input
            type="date"
            className="border-b border-black outline-none w-full"
            value={data.dateOfRegistration}
            onChange={(event) => updateData('dateOfRegistration', event.target.value)}
          />
        </label>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <label className="flex items-center gap-2 col-span-2">
          <span className="font-bold shrink-0">Name:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.patientName}
            onChange={(event) => updateData('patientName', event.target.value)}
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Age / Sex:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={`${data.age} / ${data.sex}`}
            onChange={() => {}}
            readOnly
          />
        </label>
      </div>
      <table className="w-full border-collapse border border-black text-sm">
        <thead>
          <tr>
            <th className="border border-black p-2">S. No.</th>
            <th className="border border-black p-2 text-left">Parameters</th>
            {followUps.map((item) => (
              <th key={item} className="border border-black p-2">
                {item}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {RA_CLINICAL_ASSESSMENT_FIELDS.map((parameter, index) => (
            <tr key={parameter.summaryLabel}>
              <td className="border border-black p-2 text-center">{index + 1}</td>
              <td className="border border-black p-2">{parameter.summaryLabel}</td>
              {followUpRows.map((row) => (
                <td key={`${parameter.summaryLabel}-${row.label}`} className="border border-black p-2">
                  {renderDerivedValue(row.parameterValues[parameter.key])}
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <td className="border border-black p-2 font-bold text-center" colSpan={2}>
              Total Score
            </td>
            {followUpRows.map((row) => (
              <td key={`total-${row.label}`} className="border border-black p-2">
                {renderDerivedValue(row.total)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <div>Reduction in Score: <span className={getMappedFieldClass(reductionInScore, 'inline-block min-w-64 whitespace-pre-wrap break-words')}>{reductionInScore || ' '}</span></div>
      <div>Percentage Efficacy: <span className={getMappedFieldClass(percentageEfficacy, 'inline-block min-w-64 whitespace-pre-wrap break-words')}>{percentageEfficacy || ' '}</span> %</div>
      <table className="w-full border-collapse border border-black text-sm">
        <thead>
          <tr>
            <th className="border border-black p-2">Baseline DAS28</th>
            <th className="border border-black p-2">Post-Treatment DAS28</th>
            <th className="border border-black p-2">Reduction in DAS28</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-black p-2">{renderDerivedValue(baselineDas28)}</td>
            <td className="border border-black p-2">{renderDerivedValue(postTreatmentDas28Text)}</td>
            <td className="border border-black p-2">{renderDerivedValue(reductionInDas28)}</td>
          </tr>
        </tbody>
      </table>
      <div className="space-y-2">
        <div className="font-bold">Result (as per EULAR Response Criteria based on DAS28):</div>
        <div>Good Response</div>
        <div>Moderate Response</div>
        <div>No Response</div>
        <div className="text-xs leading-relaxed">
          [Good Response: Post-treatment DAS28 ≤ 3.2 &amp; Reduction in DAS28 after treatment &gt; 1.2; Moderate Response: Post-treatment DAS28 &gt; 3.2 &amp; Reduction in DAS28 after treatment &gt; 1.2 OR Post-treatment DAS28 ≤ 5.1 &amp; Reduction in DAS28 after treatment &gt; 0.6 and ≤ 1.2; No Response: Reduction in DAS28 after treatment ≤ 0.6 OR Post-treatment DAS28 &gt; 5.1 &amp; Reduction in DAS28 after treatment &gt; 0.6 and ≤ 1.2.]
        </div>
      </div>
      <div>RESULT: <span className={getMappedFieldClass('', 'inline-block min-w-64 whitespace-pre-wrap break-words')}>{' '}</span></div>
      <table className="w-full border-collapse border border-black text-sm">
        <thead>
          <tr>
            <th className="border border-black p-2">S. No.</th>
            <th className="border border-black p-2 text-left">Blood Investigations Parameters</th>
            <th className="border border-black p-2">Baseline</th>
            <th className="border border-black p-2">6th FU (84 day)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-black p-2 text-center">1</td>
            <td className="border border-black p-2">C-Reactive Protein (CRP)</td>
            <td className="border border-black p-2">{renderDerivedValue(baselineCrp)}</td>
            <td className="border border-black p-2">{renderDerivedValue(finalCrp)}</td>
          </tr>
          <tr>
            <td className="border border-black p-2 text-center">2</td>
            <td className="border border-black p-2">ESR</td>
            <td className="border border-black p-2">{renderDerivedValue(baselineEsr)}</td>
            <td className="border border-black p-2">{renderDerivedValue(finalEsr)}</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold text-center" colSpan={2}>
              Total Score
            </td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
          </tr>
        </tbody>
      </table>
      <div>SUMMARY: <textarea className="border border-black outline-none w-full h-20 resize-none" /></div>
      <div>CONCLUSION: <textarea className="border border-black outline-none w-full h-20 resize-none" /></div>
      <SignatureRow />
    </PageShell>
  );
}

export function RATemperamentAnnexure() {
  return (
    <>
      <div className={PAGE_CLASS}>
        <div className="text-right font-bold">Annexure-VI</div>
        <h1 className="text-center font-bold text-lg">ASSESSMENT OF MIZAJ (TEMPERAMENT)</h1>
        <div className="text-center font-bold">Baseline Temperament Assessment</div>
        <div className="space-y-3">
          <MizajTable />
          <TemperamentAssessmentChart
            showHeading={false}
            persistDraftKey="ra-baseline-mizaj-map"
          />
        </div>
      </div>
      <div className={PAGE_CLASS}>
        <div className="text-right font-bold">Annexure-VI</div>
        <h1 className="text-center font-bold text-lg">ASSESSMENT OF MIZAJ (TEMPERAMENT)</h1>
        <div className="text-center font-bold">Final Follow-up / 6th FU Temperament Assessment</div>
        <div className="space-y-3">
          <MizajTable includeEndTreatment />
          <TemperamentAssessmentChart
            showHeading={false}
            persistDraftKey="ra-final-mizaj-map"
            importDraftKey="ra-baseline-mizaj-map"
            showImportBaselineButton
            syncWithPatientMizaj={false}
          />
        </div>
      </div>
    </>
  );
}

export function RAPIS() {
  const { data, updateData } = usePatient();
  return (
    <>
      <PageShell annexure="Annexure-III" title="Participant Information Sheet (PIS)">
        <div className="space-y-2">
          <div><span className="font-bold">Study Title:</span> {STUDY_TITLE}</div>
          <div><span className="font-bold">Name of the Investigator:</span> <input type="text" className="border-b border-black outline-none w-80" value={data.investigatorName} onChange={(event) => updateData('investigatorName', event.target.value)} /></div>
          <div><span className="font-bold">Phone/Mobile No.:</span> <input type="text" className="border-b border-black outline-none w-64" value={data.principalInvestigatorTelephone} onChange={(event) => updateData('principalInvestigatorTelephone', event.target.value)} /></div>
          <div><span className="font-bold">Protocol No.:</span> {PROTOCOL_NO} <span className="font-bold ml-2">Version:</span> 01</div>
        </div>

        <div className="space-y-4 leading-relaxed" style={{ textAlign: 'justify' }}>
          <div>
            <div className="font-bold">Invitation to Participate</div>
            <p>You are invited to participate in a research study on Rheumatoid Arthritis. The study is part of a multi-centric study sponsored by Director General, CCRUM, Ministry of AYUSH, Government of India. The study doctor or study staff will provide answers to any queries you may have regarding this form or the study. This form may contain words or information that you may not understand; in which case you could seek clarification from the study doctor or designated study staff. After going through the content you will be asked to sign the form or give your thumb impression. You will be provided with a copy of the signed consent form to take home and keep for your records.</p>
            <p>Before you decide whether or not to participate in this study, it is important for you to understand why the research is being done and what it will involve. Please take the time to read the following information carefully and discuss it with others if you wish.</p>
          </div>
          <div><div className="font-bold">1. What is the purpose of this study?</div><p>The purpose is to investigate whether the Unani Pharmacopeial formulation Itrifal-e-Muqil Mullaiyan &amp; Roghan e Babuna Qawi in comparison of Habb-e-Suranjan &amp; Roghan e Suranjan in Waja ul Mafasil (Rheumatoid Arthritis) is useful and to study the safety profile of the same formulation in human subjects.</p></div>
          <div><div className="font-bold">2. Why have I been invited to participate in this study?</div><p>You are eligible to participate in this study because you are suffering from Rheumatoid Arthritis.</p></div>
          <div><div className="font-bold">3. What if I don&apos;t want to take part in this study, or if I want to withdraw later?</div><p>Participation in this study is voluntary. It is completely up to you whether or not you participate. If you decide not to participate, it will not affect the treatment you receive now or in the future. Whatever your decision, it will not affect your relationship with the staff caring for you. If you wish to withdraw from the study once it has started, you can do so at any time without having to give a reason.</p></div>
          <div><div className="font-bold">4. What does this study involve?</div><p>If you agree to participate in this study, you will be asked to sign the informed consent form (ICF). This study will be conducted for 12 weeks. There will be tests to be done during this period.</p></div>
          <div><div className="font-bold">5. How is this study being funded by?</div><p>The study is being sponsored and funded by CCRUM.</p></div>
          <div><div className="font-bold">6. Are there risks to me in taking part in this study?</div><p>All medical procedures involve some risk of injury. In addition, there may be risks associated with this study that are presently unknown or unforeseeable. In spite of all reasonable precautions, you might develop medical complications from participating in this study.</p></div>
          <div><div className="font-bold">7. What happens if I suffer injury or complications as a result of the study?</div><p>If you suffer any injuries or complications as a result of this study, you should contact the study doctor as soon as possible, who will assist you in arranging appropriate medical treatment.</p></div>
          <div><div className="font-bold">8. Will I benefit from the study?</div><p>This study aims to further medical knowledge and may improve future treatment of Rheumatoid Arthritis and as a personal gain you may not go into chronic state and result in complications.</p></div>
        </div>
      </PageShell>

      <PageShell
        annexure="Annexure-III"
        title="Participant Information Sheet (PIS) - Continued"
        compactContinuationLabel="PIS - Continued"
      >
        <div className="space-y-4 leading-relaxed" style={{ textAlign: 'justify' }}>
          <div><div className="font-bold">9. Will taking part in this study cost me anything, and will I be paid?</div><p>You will be provided free medicines and the laboratory tests will be conducted free of cost.</p></div>
          <div><div className="font-bold">10. What will happen to my blood sample after it has been used?</div><p>The blood sample you provide during the study will be destroyed after use.</p></div>
          <div><div className="font-bold">11. How will my confidentiality be protected?</div><p>Of the people treating you only will know whether or not you are participating in this study. Any identifiable information that is collected about you in connection with this study will remain confidential and will be disclosed only with your permission or except as required by law. Only the researchers named above will have access to your details and results that will be held secretly at institution.</p></div>
          <div><div className="font-bold">12. What will happen with the results?</div><p>If you give us your permission by signing the consent document, we plan to discuss/publish the results with the sponsor (DG, CCRUM) and the IEC for monitoring purposes, publication of the data in peer-reviewed journals and presentations at various conferences or other professional forums. In any publication, information will be provided in such a way that you cannot be identified. Results of the study will be provided to you, if you wish.</p></div>
          <div><div className="font-bold">13. What will happen if new information becomes available?</div><p>New information about the treatment being studied may become available during the course of the study. You will be kept informed of any significant new finding that may affect your willingness to continue in the study.</p></div>
          <div><div className="font-bold">14. What happens to my treatment when the study is finished?</div><p>The treatment will be available after the study finishes. You may be able to continue treatment following completion of this study if found to be of benefit to you. This decision will be made in consultation between you and your treating doctor about the most appropriate treatment for you at that time.</p></div>
          <div><div className="font-bold">15. What should I do if I want to discuss this study further before I decide?</div><p>When you have read this information, the researcher will discuss it with you and any queries which you may have will be answered. If you would like to know more at any stage, please do not hesitate to contact him/her.</p></div>
          <div><div className="font-bold">16. Who should I contact if I have concerns about the conduct of this study?</div><p>For further information/ questions, you can contact one of our following researchers:</p></div>
        </div>

        <div className="space-y-4 pt-2">
          <div>
            <div className="font-bold">Principal Investigator</div>
            <div className="grid grid-cols-[120px_16px_1fr] gap-x-2 gap-y-2 items-center">
              <span>Name</span><span>:</span><input data-field-binding="investigatorName" type="text" className="border-b border-black outline-none w-full" value={data.investigatorName} onChange={(event) => updateData('investigatorName', event.target.value)} />
              <span>Institute</span><span>:</span><input data-field-binding="principalInvestigatorInstitute" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorInstitute} onChange={(event) => updateData('principalInvestigatorInstitute', event.target.value)} />
              <span>Address</span><span>:</span><input data-field-binding="principalInvestigatorAddress" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorAddress} onChange={(event) => updateData('principalInvestigatorAddress', event.target.value)} />
              <span>Telephone</span><span>:</span><input data-field-binding="principalInvestigatorTelephone" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorTelephone} onChange={(event) => updateData('principalInvestigatorTelephone', event.target.value)} />
              <span>Fax</span><span>:</span><input data-field-binding="principalInvestigatorFax" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorFax} onChange={(event) => updateData('principalInvestigatorFax', event.target.value)} />
              <span>E-mail</span><span>:</span><input data-field-binding="principalInvestigatorEmail" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorEmail} onChange={(event) => updateData('principalInvestigatorEmail', event.target.value)} />
            </div>
          </div>
          <div>
            <div className="font-bold">Co-Investigator</div>
            <div className="grid grid-cols-[120px_16px_1fr] gap-x-2 gap-y-2 items-center">
              <span>Name</span><span>:</span><input data-field-binding="coInvestigatorName" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorName} onChange={(event) => updateData('coInvestigatorName', event.target.value)} />
              <span>Institute</span><span>:</span><input data-field-binding="coInvestigatorInstitute" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorInstitute} onChange={(event) => updateData('coInvestigatorInstitute', event.target.value)} />
              <span>Address</span><span>:</span><input data-field-binding="coInvestigatorAddress" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorAddress} onChange={(event) => updateData('coInvestigatorAddress', event.target.value)} />
              <span>Telephone</span><span>:</span><input data-field-binding="coInvestigatorTelephone" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorTelephone} onChange={(event) => updateData('coInvestigatorTelephone', event.target.value)} />
              <span>Fax</span><span>:</span><input data-field-binding="coInvestigatorFax" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorFax} onChange={(event) => updateData('coInvestigatorFax', event.target.value)} />
              <span>E-mail</span><span>:</span><input data-field-binding="coInvestigatorEmail" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorEmail} onChange={(event) => updateData('coInvestigatorEmail', event.target.value)} />
            </div>
          </div>
        </div>

        <p className="font-bold" style={{ textAlign: 'justify' }}>
          Thank you for taking the time to consider this study. If you wish to take part in it, please sign
          the attached consent form. This information sheet is for you to keep.
        </p>
      </PageShell>
    </>
  );
}

export function RAConsentForm() {
  const { data, updateData, getDraftValue, setDraftValue } = usePatient();
  const lang = (getDraftValue('raConsentLanguage') || 'en') as 'en' | 'hi';
  const englishRelationLabel = data.sex === 'Male' ? 'son of' : data.sex === 'Female' ? 'daughter of' : 'spouse of';
  const hindiRelationLabel = data.sex === 'Male' ? 'पुत्र' : data.sex === 'Female' ? 'पुत्री' : 'पति/पत्नी';

  return (
    <div className={PAGE_CLASS}>
      <div className="flex justify-center gap-4 mb-2 no-print">
        <button
          onClick={() => setDraftValue('raConsentLanguage', 'en')}
          className={`px-6 py-2 font-bold rounded-md transition-colors ${lang === 'en' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          English
        </button>
        <button
          onClick={() => setDraftValue('raConsentLanguage', 'hi')}
          className={`px-6 py-2 font-bold rounded-md transition-colors ${lang === 'hi' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          हिंदी
        </button>
      </div>

      {lang === 'en' ? (
        <div className="space-y-6 leading-relaxed">
          <h1 className="text-center font-bold text-lg">CENTRAL COUNCIL FOR RESEARCH IN UNANI MEDICINE</h1>
          <h2 className="text-center font-bold uppercase">Consent Form</h2>
          <h3 className="text-center font-bold leading-snug">{STUDY_TITLE}</h3>
          <div className="text-center font-semibold">Protocol No. {PROTOCOL_NO} Version: 01</div>

          <div>
            Patient Identification Number for this Study:{' '}
            <input
              type="text"
              className="border-b border-black outline-none w-64"
              value={data.sNo}
              onChange={(event) => updateData('sNo', event.target.value)}
            />
          </div>
          <p className="leading-relaxed">
            I{' '}
            <input
              type="text"
              className="border-b border-black outline-none w-64 text-center"
              value={data.patientName}
              onChange={(event) => updateData('patientName', event.target.value)}
            />{' '}
            {englishRelationLabel}{' '}
            <input
              type="text"
              className="border-b border-black outline-none w-64 text-center"
              value={data.fatherName}
              onChange={(event) => updateData('fatherName', event.target.value)}
            />{' '}
            agree to participate as a participant in the study described in the participant information sheet set out above.
          </p>
          <ol className="list-decimal pl-6 space-y-3">
            <li>I acknowledge that I have read the participant information sheet, which explains why I have been selected, the aims of the study and the possible risks of the investigation, and that it has been explained to me to my satisfaction.</li>
            <li>Before signing this consent form, I have been given the opportunity to ask any question relating to possible physical or mental harm I might suffer as a result of my participation and I have received satisfactory answers.</li>
            <li>I understand that I can withdraw from the study at any time without prejudice.</li>
            <li>Confidentiality: I understand that my information can be accessed by the Ethics Committee members and institutional/regulatory authorities if required.</li>
            <li>I agree that research data gathered from the result of the study may be published, provided that I cannot be identified.</li>
            <li>
              I understand that if I have any question relating to my participation in this research, I may contact{' '}
              <input
                type="text"
                className="border-b border-black outline-none w-48 bg-transparent"
                value={data.consentContactPersonHi || data.consentContactPerson}
                onChange={(event) => updateData('consentContactPersonHi', event.target.value)}
              />{' '}
              on telephone.
            </li>
            <li>I acknowledge receipt of a copy of this consent form and the participant information sheet.</li>
          </ol>
          <div className="pt-8 space-y-3">
            <div className="text-xs italic">
              The typed digital signature must sit in the signature field itself, not as a detached line below the role label.
            </div>
            <div className="grid grid-cols-3 gap-8 items-start">
              <div className="space-y-2">
                <div className="font-bold">Signature of Participant</div>
                <input
                  type="text"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.participantSignatureName}
                  onChange={(event) => updateData('participantSignatureName', event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="font-bold">Name</div>
                <input type="text" className="border-b border-black outline-none w-full bg-transparent" value={data.patientName} onChange={(event) => updateData('patientName', event.target.value)} />
              </div>
              <div className="space-y-2">
                <div className="font-bold">Date</div>
                <input
                  type="date"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.participantConsentDate}
                  onChange={(event) => updateData('participantConsentDate', event.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-8 items-start">
              <div className="space-y-2">
                <div className="font-bold">Signature of Witness</div>
                <input
                  type="text"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.witnessSignatureName}
                  onChange={(event) => updateData('witnessSignatureName', event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="font-bold">Name</div>
                <input
                  type="text"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.witnessName}
                  onChange={(event) => updateData('witnessName', event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="font-bold">Date</div>
                <input
                  type="date"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.witnessConsentDate}
                  onChange={(event) => updateData('witnessConsentDate', event.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-8 items-start">
              <div className="space-y-2">
                <div className="font-bold">Signature of Investigator</div>
                <input
                  type="text"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.investigatorSignatureName}
                  onChange={(event) => updateData('investigatorSignatureName', event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="font-bold">Name</div>
                <input
                  type="text"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.investigatorName}
                  onChange={(event) => updateData('investigatorName', event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="font-bold">Date</div>
                <input
                  type="date"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.investigatorConsentDate}
                  onChange={(event) => updateData('investigatorConsentDate', event.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
      <div className="space-y-6 leading-relaxed">
          <h2 className="text-center font-bold text-lg mb-2">केंद्रीय यूनानी चिकित्सा अनुसंधान परिषद</h2>
          <h3 className="text-center font-bold mb-2">(आयुष मंत्रालय, भारत सरकार)</h3>
          <p className="text-center font-bold mb-6">61–65, संस्थागत क्षेत्र, “डी” ब्लॉक के सामने, जनकपुरी, नई दिल्ली–110058</p>

          <h2 className="text-center font-bold text-lg mb-6 underline">सहमति प्रपत्र</h2>
          <h3 className="text-center font-bold mb-8">वजा-उल-मफासिल (रूमेटॉइड आर्थराइटिस) में यूनानी फार्माकोपियाई योग इत्रिफल-ए-मुक़िल मुलय्यिन एवं रोगन-ए-बाबूना क़वी बनाम हब्ब-ए-सुरंजान एवं रोगन-ए-सुरंजान के तुलनात्मक नैदानिक प्रमाणीकरण का अध्ययन</h3>
          <div className="space-y-1 text-center font-bold">
            <div>प्रोटोकॉल संख्या: {PROTOCOL_NO}</div>
            <div>संस्करण: 01</div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-bold">इस अध्ययन के लिए रोगी पहचान संख्या :</span>
            <input
              type="text"
              className="border-b border-black outline-none w-72 bg-transparent"
              value={data.sNo}
              onChange={(event) => updateData('sNo', event.target.value)}
            />
          </div>

          <div className="space-y-3 leading-loose">
            <div>
              मैं{' '}
              <input
                type="text"
                className="border-b border-black outline-none w-[24rem] bg-transparent text-center"
                value={data.patientNameHi}
                onChange={(event) => updateData('patientNameHi', event.target.value)}
              />
            </div>
            <div>
              {hindiRelationLabel}{' '}
              <input
                type="text"
                className="border-b border-black outline-none w-[24rem] bg-transparent text-center"
                value={data.fatherNameHi}
                onChange={(event) => updateData('fatherNameHi', event.target.value)}
              />
            </div>
            <div>इस प्रपत्र में वर्णित अध्ययन में प्रतिभागी के रूप में भाग लेने के लिए सहमत हूँ।</div>
          </div>

          <div className="space-y-4" style={{ textAlign: 'justify' }}>
            <p>मैं स्वीकार करती/करता हूँ कि मैंने प्रतिभागी सूचना पत्रक पढ़ लिया है, जिसमें यह बताया गया है कि मेरा चयन क्यों किया गया है, अध्ययन के उद्देश्य क्या हैं, जाँच/अध्ययन की प्रकृति क्या है तथा इससे जुड़े संभावित जोखिम क्या हैं। यह सूचना पत्रक मुझे मेरी संतुष्टि के अनुसार समझा भी दिया गया है।</p>
            <p>इस सहमति प्रपत्र पर हस्ताक्षर करने से पहले मुझे यह अवसर दिया गया कि मैं अध्ययन में भाग लेने से संभावित शारीरिक या मानसिक हानि से संबंधित कोई भी प्रश्न पूछ सकूँ, और मुझे उनके संतोषजनक उत्तर प्राप्त हुए।</p>
            <p>मैं समझती/समझता हूँ कि मैं किसी भी समय, बिना किसी पूर्वाग्रह के, इस अध्ययन से अपना नाम वापस ले सकती/सकता हूँ और इससे मेरे उपचार या संस्थान से मेरे संबंधों पर कोई प्रतिकूल प्रभाव नहीं पड़ेगा।</p>
            <p><strong>गोपनीयता :</strong> मैं समझती/समझता हूँ कि मेरी जानकारी, आवश्यकता पड़ने पर, एथिक्स कमेटी के सदस्यों तथा संस्थागत/नियामक प्राधिकरणों द्वारा देखी जा सकती है।</p>
            <p>मैं सहमत हूँ कि इस अध्ययन से प्राप्त शोध-संबंधी आँकड़े प्रकाशित किए जा सकते हैं, बशर्ते कि मेरी पहचान प्रकट न की जाए।</p>
            <p className="leading-loose">
              मैं समझती/समझता हूँ कि यदि इस शोध में मेरी भागीदारी से संबंधित मेरा कोई प्रश्न हो, तो मैं{' '}
              <input
                type="text"
                className="border-b border-black outline-none w-[22rem] bg-transparent"
                value={data.consentContactPerson}
                onChange={(event) => updateData('consentContactPerson', event.target.value)}
              />{' '}
              से दूरभाष पर संपर्क कर सकती/सकता हूँ।
            </p>
            <p>मैं इस सहमति प्रपत्र तथा प्रतिभागी सूचना पत्रक की एक प्रति प्राप्त होने की पुष्टि करती/करता हूँ।</p>
          </div>

          <div className="space-y-8 pt-2">
            <div className="text-xs italic">
              The typed digital signature must sit in the signature field itself, not as a detached line below the role label.
            </div>
            <div className="grid grid-cols-3 gap-8 items-start">
              <div className="space-y-2">
                <div className="font-bold">प्रतिभागी के हस्ताक्षर</div>
                <input
                  type="text"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.participantSignatureNameHi || data.participantSignatureName}
                  onChange={(event) => updateData('participantSignatureNameHi', event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="font-bold">नाम</div>
                <input
                  type="text"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.patientNameHi}
                  onChange={(event) => updateData('patientNameHi', event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="font-bold">दिनांक</div>
                <input
                  type="date"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.participantConsentDate}
                  onChange={(event) => updateData('participantConsentDate', event.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-8 items-start">
              <div className="space-y-2">
                <div className="font-bold">साक्षी के हस्ताक्षर</div>
                <input
                  type="text"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.witnessSignatureNameHi || data.witnessSignatureName}
                  onChange={(event) => updateData('witnessSignatureNameHi', event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="font-bold">नाम</div>
                <input
                  type="text"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.witnessNameHi || data.witnessName}
                  onChange={(event) => updateData('witnessNameHi', event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="font-bold">दिनांक</div>
                <input
                  type="date"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.witnessConsentDate}
                  onChange={(event) => updateData('witnessConsentDate', event.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-8 items-start">
              <div className="space-y-2">
                <div className="font-bold">अन्वेषक के हस्ताक्षर</div>
                <input
                  type="text"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.investigatorSignatureNameHi || data.investigatorSignatureName}
                  onChange={(event) => updateData('investigatorSignatureNameHi', event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="font-bold">नाम</div>
                <input
                  type="text"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.investigatorNameHi || data.investigatorName}
                  onChange={(event) => updateData('investigatorNameHi', event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="font-bold">दिनांक</div>
                <input
                  type="date"
                  className="border-b border-black outline-none w-full bg-transparent"
                  value={data.investigatorConsentDate}
                  onChange={(event) => updateData('investigatorConsentDate', event.target.value)}
                />
              </div>
            </div>
          </div>
      </div>
      )}
    </div>
  );
}

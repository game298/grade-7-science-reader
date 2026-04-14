import { PatientData } from '../context/PatientContext';
import { AppProtocolId, VisitSlot } from './labModule/config';
import {
  buildVisitValues,
  dummyPatientProfiles,
  visibleVisitSlots,
} from '../components/Forms/TestDataPanel';
import { PROTOCOL_WORKFLOW_CONFIG } from '../constants';

export type PatientRepositoryRecord = {
  id: string;
  protocolId: AppProtocolId;
  protocolName: string;
  folderLabel: string;
  status: 'Screening Complete' | 'On Treatment' | 'Completed';
  investigatorName: string;
  patientData: Partial<PatientData>;
  draftFields: Record<string, string>;
  visitValues: Partial<Record<VisitSlot, Record<string, string>>>;
};

type SeedConfig = {
  suffix: string;
  status: PatientRepositoryRecord['status'];
  patientData: Partial<PatientData>;
  draftFields?: Record<string, string>;
  visitTweaks?: Partial<Record<VisitSlot, Record<string, string>>>;
};

const isoDate = (date: Date) => date.toISOString().slice(0, 10);

function buildProtocolTimelineDraftFields(
  protocolId: AppProtocolId,
  status: PatientRepositoryRecord['status'],
) {
  const workflow = PROTOCOL_WORKFLOW_CONFIG[protocolId];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastInterval = workflow.followUpIntervalsDays[workflow.followUpIntervalsDays.length - 1] || 0;
  const baseline =
    status === 'Completed'
      ? new Date(today.getFullYear(), today.getMonth(), today.getDate() - lastInterval)
      : status === 'On Treatment'
        ? new Date(today.getFullYear(), today.getMonth(), today.getDate() - Math.max(workflow.followUpIntervalsDays[1] || workflow.followUpIntervalsDays[0] || 7, 7))
        : new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7);

  const scheduled = workflow.followUpIntervalsDays.map((interval) => {
    const date = new Date(baseline);
    date.setDate(date.getDate() + interval);
    return date;
  });

  const actualForVisit = (index: number) => {
    const target = new Date(scheduled[index - 1]);
    if (status === 'Completed') {
      target.setDate(target.getDate() + (index % 2 === 0 ? 1 : 0));
      return isoDate(target);
    }
    if (status === 'On Treatment') {
      if (index <= 2) {
        target.setDate(target.getDate() + (index === 1 ? 0 : 1));
        return isoDate(target);
      }
      return '';
    }
    return '';
  };

  return Object.fromEntries(
    workflow.followUpIntervalsDays.map((_, index) => [`${protocolId}-followup-${index + 1}-date`, actualForVisit(index + 1)]),
  ) as Record<string, string>;
}

function buildProtocolTimelineSeedDates(
  protocolId: AppProtocolId,
  status: PatientRepositoryRecord['status'],
) {
  const workflow = PROTOCOL_WORKFLOW_CONFIG[protocolId];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastInterval = workflow.followUpIntervalsDays[workflow.followUpIntervalsDays.length - 1] || 0;
  const baseline =
    status === 'Completed'
      ? addDays(today, -lastInterval)
      : status === 'On Treatment'
        ? addDays(today, -Math.max(workflow.followUpIntervalsDays[1] || workflow.followUpIntervalsDays[0] || 7, 7))
        : addDays(today, -7);
  const screening = addDays(baseline, -1);
  const completion = addDays(baseline, lastInterval);
  return {
    screening: isoDate(screening),
    baseline: isoDate(baseline),
    completion: isoDate(completion),
  };
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

const protocolLabels: Record<AppProtocolId, string> = {
  asthma: 'Protocol 1 - Bronchial Asthma',
  ra: 'Protocol 2 - Rheumatoid Arthritis',
  nazla: 'Protocol 3 - Nazla (Common Cold)',
};

function buildDummyPatientData(
  protocolId: AppProtocolId,
  index: number,
  overrides: Partial<PatientData>,
): Partial<PatientData> {
  return {
    ...dummyPatientProfiles[protocolId][index],
    ...overrides,
  };
}

function buildVisits(
  protocolId: AppProtocolId,
  tweaks?: Partial<Record<VisitSlot, Record<string, string>>>,
) {
  return Object.fromEntries(
    visibleVisitSlots[protocolId].map((visit) => [
      visit,
      {
        ...buildVisitValues(protocolId, visit),
        ...(tweaks?.[visit] || {}),
      },
    ]),
  ) as Partial<Record<VisitSlot, Record<string, string>>>;
}

function makeRecord(
  protocolId: AppProtocolId,
  seed: SeedConfig,
): PatientRepositoryRecord {
  const patientName = seed.patientData.patientName || 'Patient';
  const regNo = seed.patientData.regNo || 'REG';
  return {
    id: `${protocolId}-${seed.suffix}`,
    protocolId,
    protocolName: protocolLabels[protocolId],
    folderLabel: `${patientName} - ${regNo} - ${protocolLabels[protocolId]}`,
    status: seed.status,
    investigatorName: seed.patientData.investigatorName || 'Dr. Sameer Khan',
    patientData: seed.patientData,
    draftFields: seed.draftFields || {},
    visitValues: buildVisits(protocolId, seed.visitTweaks),
  };
}

export const seededRepositoryRecords: PatientRepositoryRecord[] = [
  makeRecord('ra', {
    suffix: '001',
    status: 'Completed',
    patientData: buildDummyPatientData('ra', 0, {
      dateOfScreening: buildProtocolTimelineSeedDates('ra', 'Completed').screening,
      dateOfRegistration: buildProtocolTimelineSeedDates('ra', 'Completed').baseline,
      dateOfCompletion: buildProtocolTimelineSeedDates('ra', 'Completed').completion,
      participantConsentDate: buildProtocolTimelineSeedDates('ra', 'Completed').baseline,
      witnessConsentDate: buildProtocolTimelineSeedDates('ra', 'Completed').baseline,
      investigatorConsentDate: buildProtocolTimelineSeedDates('ra', 'Completed').baseline,
      age: '46',
      sex: 'Male',
      maritalStatus: 'Married',
      natureOfWork: 'Sedentary',
      socioEconomicStatus: 'Middle',
      mizaj: 'Balghami',
      centreName: 'RRIUM New Delhi',
    }),
    draftFields: buildProtocolTimelineDraftFields('ra', 'Completed'),
  }),
];

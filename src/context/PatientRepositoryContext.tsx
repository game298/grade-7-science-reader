import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { PatientRepositoryRecord, seededRepositoryRecords } from '../lib/patientRepository';
import { PatientData } from './PatientContext';

type SyncStatus = 'local-only' | 'syncing' | 'synced' | 'error';

type PatientRepositoryContextValue = {
  records: PatientRepositoryRecord[];
  selectedRecordId: string | null;
  setSelectedRecordId: (recordId: string | null) => void;
  upsertRecord: (record: PatientRepositoryRecord) => void;
  seedDummyRecords: () => void;
  syncStatus: SyncStatus;
  syncMessage: string;
};

const STORAGE_KEY = 'ccrum-patient-repository-v1';
const PRIMARY_DUMMY_RECORD_ID = 'ra-001';
const LEGACY_DUMMY_RECORD_IDS = new Set([
  'asthma-001',
  'asthma-002',
  'asthma-003',
  'ra-001',
  'ra-002',
  'ra-003',
  'nazla-001',
  'nazla-002',
  'nazla-003',
]);
const PatientRepositoryContext = createContext<PatientRepositoryContextValue | null>(null);

function sanitizeRoleEmail(
  value: unknown,
  comparisons: Array<unknown>,
) {
  const trimmed = String(value || '').trim();
  if (!trimmed || !trimmed.includes('@')) {
    return '';
  }

  const normalizedValue = trimmed.toLowerCase();
  const collidesWithOtherField = comparisons.some((comparison) => {
    const candidate = String(comparison || '').trim().toLowerCase();
    return candidate && candidate === normalizedValue;
  });

  return collidesWithOtherField ? '' : trimmed;
}

function sanitizePatientData(patientData: Partial<PatientData>) {
  return {
    ...patientData,
    principalInvestigatorEmail: sanitizeRoleEmail(patientData.principalInvestigatorEmail, [
      patientData.principalInvestigatorInstitute,
      patientData.principalInvestigatorAddress,
      patientData.principalInvestigatorTelephone,
      patientData.principalInvestigatorFax,
    ]),
    coInvestigatorEmail: sanitizeRoleEmail(patientData.coInvestigatorEmail, [
      patientData.coInvestigatorInstitute,
      patientData.coInvestigatorAddress,
      patientData.coInvestigatorTelephone,
      patientData.coInvestigatorFax,
    ]),
  };
}

function sanitizeRecord(record: PatientRepositoryRecord): PatientRepositoryRecord {
  const isDummySeedRecord = LEGACY_DUMMY_RECORD_IDS.has(record.id);
  return {
    ...record,
    draftFields: record.draftFields || {},
    patientData: sanitizePatientData({
      ...(record.patientData as Partial<PatientData>),
      principalInvestigatorTelephone: isDummySeedRecord ? '' : (record.patientData as Partial<PatientData>).principalInvestigatorTelephone,
      coInvestigatorTelephone: isDummySeedRecord ? '' : (record.patientData as Partial<PatientData>).coInvestigatorTelephone,
    }),
  };
}

function ensureSeededCoverage(records: PatientRepositoryRecord[]) {
  const merged = new Map(
    records
      .map(sanitizeRecord)
      .filter((record) => !LEGACY_DUMMY_RECORD_IDS.has(record.id) || record.id === PRIMARY_DUMMY_RECORD_ID)
      .map((record) => [record.id, record] as const),
  );
  seededRepositoryRecords.forEach((record) => {
    const existing = merged.get(record.id);
    if (!existing) {
      merged.set(record.id, sanitizeRecord(record));
      return;
    }
    merged.set(record.id, {
      ...existing,
      ...sanitizeRecord(record),
      patientData: {
        ...existing.patientData,
        ...sanitizeRecord(record).patientData,
      },
      draftFields: {
        ...(existing.draftFields || {}),
        ...(record.draftFields || {}),
      },
      visitValues: {
        ...existing.visitValues,
        ...record.visitValues,
      },
    });
  });
  return Array.from(merged.values());
}

function normalizeRecords(payload: unknown): PatientRepositoryRecord[] {
  if (!Array.isArray(payload)) return seededRepositoryRecords;
  return ensureSeededCoverage((payload as PatientRepositoryRecord[]).map(sanitizeRecord));
}

export function PatientRepositoryProvider({ children }: { children: React.ReactNode }) {
  const syncEndpoint = ((import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env?.VITE_SYNC_ENDPOINT || '').trim();
  const [records, setRecords] = useState<PatientRepositoryRecord[]>(() => {
    if (typeof window === 'undefined') return seededRepositoryRecords;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seededRepositoryRecords;
    try {
      return normalizeRecords(JSON.parse(raw));
    } catch {
      return seededRepositoryRecords;
    }
  });
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(syncEndpoint ? 'syncing' : 'local-only');
  const [syncMessage, setSyncMessage] = useState(
    syncEndpoint ? 'Sync endpoint configured. Repository will sync from a shared source.' : 'Local repository active. Add VITE_SYNC_ENDPOINT for shared cross-machine sync.',
  );
  const initializedRemoteRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    if (!syncEndpoint || initializedRemoteRef.current) return;
    initializedRemoteRef.current = true;

    let cancelled = false;
    const loadRemote = async () => {
      setSyncStatus('syncing');
      setSyncMessage('Loading shared repository...');
      try {
        const response = await fetch(syncEndpoint, { method: 'GET' });
        if (!response.ok) throw new Error(`GET ${response.status}`);
        const payload = await response.json();
        const remoteRecords = normalizeRecords(Array.isArray(payload) ? payload : payload.records);
        if (!cancelled && remoteRecords.length) {
          setRecords(ensureSeededCoverage(remoteRecords));
          setSelectedRecordId((current) => current || remoteRecords[0]?.id || null);
          setSyncStatus('synced');
          setSyncMessage('Shared repository connected.');
        }
      } catch (error) {
        if (!cancelled) {
          setSyncStatus('error');
          setSyncMessage(`Shared sync unavailable. Using local repository. ${String(error)}`);
        }
      }
    };

    void loadRemote();
    return () => {
      cancelled = true;
    };
  }, [syncEndpoint]);

  useEffect(() => {
    if (!syncEndpoint) return;
    const handle = window.setTimeout(async () => {
      setSyncStatus('syncing');
      setSyncMessage('Syncing repository to shared storage...');
      try {
        const response = await fetch(syncEndpoint, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ records }),
        });
        if (!response.ok) throw new Error(`PUT ${response.status}`);
        setSyncStatus('synced');
        setSyncMessage('Shared repository is up to date.');
      } catch (error) {
        setSyncStatus('error');
        setSyncMessage(`Shared sync failed. Local data retained. ${String(error)}`);
      }
    }, 500);

    return () => window.clearTimeout(handle);
  }, [records, syncEndpoint]);

  const value = useMemo<PatientRepositoryContextValue>(() => ({
    records,
    selectedRecordId,
    setSelectedRecordId,
    upsertRecord(record) {
      setRecords((current) => {
        const sanitizedRecord = sanitizeRecord(record);
        const existingIndex = current.findIndex((entry) => entry.id === record.id);
        if (existingIndex === -1) {
          return [...current, sanitizedRecord];
        }
        const next = [...current];
        next[existingIndex] = sanitizedRecord;
        return next;
      });
    },
    seedDummyRecords() {
      setRecords(seededRepositoryRecords);
      setSelectedRecordId(null);
    },
    syncStatus,
    syncMessage,
  }), [records, selectedRecordId, syncStatus, syncMessage]);

  return <PatientRepositoryContext.Provider value={value}>{children}</PatientRepositoryContext.Provider>;
}

export function usePatientRepository() {
  const context = useContext(PatientRepositoryContext);
  if (!context) {
    throw new Error('usePatientRepository must be used inside PatientRepositoryProvider');
  }
  return context;
}

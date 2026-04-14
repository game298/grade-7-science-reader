import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  AppProtocolId,
  VisitSlot,
  mapReportResultsToVisitFields,
} from '../lib/labModule/config';

type ImportedSlot = {
  importedValues: Record<string, string>;
  manualValues: Record<string, string>;
  lastImportedAt: string;
  sourceLabel: string;
  reportSummary: string;
  warnings: string[];
};

type LabImportState = Partial<Record<AppProtocolId, Partial<Record<VisitSlot, ImportedSlot>>>>;

type LabImportContextValue = {
  state: LabImportState;
  setFieldValue: (protocolId: AppProtocolId, visitLabel: VisitSlot, fieldKey: string, value: string) => void;
  setVisitValues: (protocolId: AppProtocolId, visitLabel: VisitSlot, values: Record<string, string>, sourceLabel?: string) => void;
  clearProtocolData: (protocolId: AppProtocolId) => void;
  getFieldValue: (protocolId: AppProtocolId, visitLabel: VisitSlot, fieldKey: string) => string;
  applyImportedReport: (
    protocolId: AppProtocolId,
    visitLabel: VisitSlot,
    report: {
      rawResults?: Array<{ manualCanonicalTestName?: string; rawTestName?: string; valueText?: string }>;
      sourceFileName?: string;
      extractionMessageHint?: string;
      extractionWarningsHint?: string[];
    },
    sourceLabel: string,
  ) => Record<string, string>;
  getImportMeta: (protocolId: AppProtocolId, visitLabel: VisitSlot) => ImportedSlot | null;
};

const LabImportContext = createContext<LabImportContextValue | null>(null);

export function LabImportProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LabImportState>({});

  const value = useMemo<LabImportContextValue>(() => ({
    state,
    setFieldValue(protocolId, visitLabel, fieldKey, valueText) {
      setState((current) => {
        const currentSlot = current[protocolId]?.[visitLabel];
        return {
          ...current,
          [protocolId]: {
            ...(current[protocolId] || {}),
            [visitLabel]: {
              importedValues: {
                ...(currentSlot?.importedValues || {}),
              },
              manualValues: {
                ...(currentSlot?.manualValues || {}),
                [fieldKey]: valueText,
              },
              lastImportedAt: currentSlot?.lastImportedAt || '',
              sourceLabel: currentSlot?.sourceLabel || '',
              reportSummary: currentSlot?.reportSummary || '',
              warnings: currentSlot?.warnings || [],
            },
          },
        };
      });
    },
    setVisitValues(protocolId, visitLabel, values, sourceLabel = 'Dummy data') {
      setState((current) => {
        const currentSlot = current[protocolId]?.[visitLabel];
        return {
          ...current,
          [protocolId]: {
            ...(current[protocolId] || {}),
            [visitLabel]: {
              importedValues: {
                ...values,
              },
              manualValues: {
                ...(currentSlot?.manualValues || {}),
              },
              lastImportedAt: new Date().toISOString(),
              sourceLabel,
              reportSummary: sourceLabel,
              warnings: currentSlot?.warnings || [],
            },
          },
        };
      });
    },
    clearProtocolData(protocolId) {
      setState((current) => {
        const next = { ...current };
        delete next[protocolId];
        return next;
      });
    },
    getFieldValue(protocolId, visitLabel, fieldKey) {
      const slot = state[protocolId]?.[visitLabel];
      const manualValue = slot?.manualValues?.[fieldKey];
      if (String(manualValue || '').trim()) {
        return manualValue;
      }
      return slot?.importedValues?.[fieldKey] || '';
    },
    applyImportedReport(protocolId, visitLabel, report, sourceLabel) {
      const mappedValues = mapReportResultsToVisitFields(protocolId, visitLabel, report.rawResults || []);
      setState((current) => {
        const currentSlot = current[protocolId]?.[visitLabel];
        return {
          ...current,
          [protocolId]: {
            ...(current[protocolId] || {}),
            [visitLabel]: {
              importedValues: {
                ...mappedValues,
              },
              manualValues: {
                ...(currentSlot?.manualValues || {}),
              },
              lastImportedAt: new Date().toISOString(),
              sourceLabel,
              reportSummary: report.sourceFileName || sourceLabel,
              warnings: report.extractionWarningsHint || [],
            },
          },
        };
      });
      return mappedValues;
    },
    getImportMeta(protocolId, visitLabel) {
      return state[protocolId]?.[visitLabel] || null;
    },
  }), [state]);

  return <LabImportContext.Provider value={value}>{children}</LabImportContext.Provider>;
}

export function useLabImport() {
  const context = useContext(LabImportContext);
  if (!context) {
    throw new Error('useLabImport must be used inside LabImportProvider');
  }
  return context;
}

import React, { useMemo, useState } from 'react';
import { Cloud, CloudOff, Folder, FolderOpen, FolderSync, UserRound } from 'lucide-react';
import { PatientRepositoryRecord } from '../lib/patientRepository';

type Props = {
  open: boolean;
  records: PatientRepositoryRecord[];
  selectedRecordId: string | null;
  syncStatus: 'local-only' | 'syncing' | 'synced' | 'error';
  syncMessage: string;
  onClose: () => void;
  onOpenRecord: (record: PatientRepositoryRecord) => void;
};

const syncMeta = {
  'local-only': {
    icon: CloudOff,
    className: 'text-amber-700 bg-amber-50 border-amber-200',
    label: 'Local repository',
  },
  syncing: {
    icon: FolderSync,
    className: 'text-blue-700 bg-blue-50 border-blue-200',
    label: 'Syncing',
  },
  synced: {
    icon: Cloud,
    className: 'text-green-700 bg-green-50 border-green-200',
    label: 'Synced',
  },
  error: {
    icon: CloudOff,
    className: 'text-red-700 bg-red-50 border-red-200',
    label: 'Sync error',
  },
} as const;

export function PatientRepositoryPanel({
  open,
  records,
  selectedRecordId,
  syncStatus,
  syncMessage,
  onClose,
  onOpenRecord,
}: Props) {
  const [expandedProtocols, setExpandedProtocols] = useState<Record<string, boolean>>({
    asthma: true,
    ra: true,
    nazla: true,
  });

  const grouped = useMemo(() => {
    return records.reduce<Record<string, PatientRepositoryRecord[]>>((acc, record) => {
      acc[record.protocolId] = [...(acc[record.protocolId] || []), record];
      return acc;
    }, {});
  }, [records]);

  const syncInfo = syncMeta[syncStatus];
  const SyncIcon = syncInfo.icon;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/20 no-print">
      <div className="h-full w-full max-w-2xl overflow-y-auto bg-white shadow-2xl border-l border-gray-200">
        <div className="sticky top-0 z-10 border-b border-gray-200 bg-white px-6 py-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-lg font-bold text-gray-900">Main Data Folder</div>
              <div className="text-sm text-gray-500">
                Protocol-wise and patient-wise synced repository view
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Close
            </button>
          </div>
          <div className={`mt-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${syncInfo.className}`}>
            <SyncIcon size={14} />
            <span>{syncInfo.label}</span>
          </div>
          <div className="mt-2 text-xs text-gray-500">{syncMessage}</div>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center gap-2 font-bold text-gray-900">
              <FolderOpen size={18} className="text-amber-600" />
              <span>Main Data Folder</span>
            </div>
            <div className="mt-1 text-sm text-gray-500">
              1 dummy patient record, organized for mapping and workflow audit
            </div>
          </div>

          {(Object.entries(grouped) as Array<[string, PatientRepositoryRecord[]]>).map(([protocolId, items]) => {
            const expanded = expandedProtocols[protocolId] ?? true;
            return (
              <div key={protocolId} className="rounded-xl border border-gray-200">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedProtocols((current) => ({
                      ...current,
                      [protocolId]: !expanded,
                    }))
                  }
                  className="flex w-full items-center justify-between px-4 py-3 text-left"
                >
                  <div className="flex items-center gap-3">
                    {expanded ? (
                      <FolderOpen size={18} className="text-amber-600" />
                    ) : (
                      <Folder size={18} className="text-amber-600" />
                    )}
                    <div>
                      <div className="font-bold text-gray-900">{items[0]?.protocolName || protocolId}</div>
                      <div className="text-xs text-gray-500">{items.length} patient folders</div>
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-gray-500">{expanded ? 'Hide' : 'Show'}</div>
                </button>

                {expanded ? (
                  <div className="space-y-3 border-t border-gray-100 px-4 py-4">
                    {items.map((record) => (
                      <button
                        key={record.id}
                        type="button"
                        onClick={() => onOpenRecord(record)}
                        className={`flex w-full items-start justify-between rounded-lg border px-4 py-3 text-left transition-colors ${
                          selectedRecordId === record.id
                            ? 'border-blue-300 bg-blue-50'
                            : 'border-gray-200 bg-white hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 rounded-full bg-blue-100 p-2 text-blue-700">
                            <UserRound size={16} />
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{record.folderLabel}</div>
                            <div className="mt-1 text-sm text-gray-600">
                              Investigator: {record.investigatorName}
                            </div>
                            <div className="text-sm text-gray-600">
                              Centre: {record.patientData.centreName}
                            </div>
                          </div>
                        </div>
                        <div className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                          {record.status}
                        </div>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, FileUp, ImageUp, LoaderCircle } from 'lucide-react';
import { usePatient } from '../../context/PatientContext';
import { useLabImport } from '../../context/LabImportContext';
import {
  AppProtocolId,
  vendorProtocolIds,
  VisitSlot,
} from '../../lib/labModule/config';
import { processFetchedPdfInBrowser, processPdfFilesInBrowser, fetchQrLinkedPdf } from '../../lib/labModule/vendor/lib/browserImport.js';
import { ocrPayloadToReport } from '../../lib/labModule/vendor/lib/ocrImport.js';

type ImportTone = 'neutral' | 'ok' | 'warning' | 'error';

function toneClass(tone: ImportTone) {
  if (tone === 'ok') return 'text-emerald-700 border-emerald-200 bg-emerald-50';
  if (tone === 'warning') return 'text-amber-800 border-amber-200 bg-amber-50';
  if (tone === 'error') return 'text-red-700 border-red-200 bg-red-50';
  return 'text-slate-700 border-slate-200 bg-slate-50';
}

function normalizeImportedSex(value: string) {
  const normalized = String(value || '').trim().toUpperCase();
  if (normalized === 'M' || normalized === 'MALE') return 'Male';
  if (normalized === 'F' || normalized === 'FEMALE') return 'Female';
  if (normalized === 'T' || normalized === 'TG' || normalized === 'TRANSGENDER') return 'Transgender';
  return '';
}

async function ensureQrDetector() {
  if (!('BarcodeDetector' in window)) {
    throw new Error('QR scan is not supported in this browser. Use Upload QR Image instead.');
  }

  const barcodeDetector = window.BarcodeDetector;
  if (typeof barcodeDetector.getSupportedFormats === 'function') {
    const formats = await barcodeDetector.getSupportedFormats();
    if (!formats.includes('qr_code')) {
      throw new Error('This browser does not expose QR detection. Use Upload QR Image instead.');
    }
  }

  return new barcodeDetector({ formats: ['qr_code'] });
}

async function decodeQrImage(file: File) {
  if (!file) {
    throw new Error('Select a QR image before importing.');
  }

  const detector = await ensureQrDetector();
  if ('createImageBitmap' in window) {
    const bitmap = await createImageBitmap(file);
    try {
      const detections = await detector.detect(bitmap);
      const qrText = detections.find((item) => item.rawValue)?.rawValue || '';
      if (qrText) {
        return qrText;
      }
    } finally {
      bitmap.close();
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = objectUrl;
    await image.decode();
    const detections = await detector.detect(image);
    const qrText = detections.find((item) => item.rawValue)?.rawValue || '';
    if (!qrText) {
      throw new Error('No QR code was detected in the uploaded image.');
    }
    return qrText;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function LabFieldInput({
  protocolId,
  visitLabel,
  fieldKey,
  className,
}: {
  protocolId: AppProtocolId;
  visitLabel: VisitSlot;
  fieldKey: string;
  className?: string;
}) {
  const { data } = usePatient();
  const { getFieldValue, setFieldValue } = useLabImport();
  const rawValue = getFieldValue(protocolId, visitLabel, fieldKey);
  const normalizedRawValue = String(rawValue || '').trim();
  const isIdentifierLeak =
    !!normalizedRawValue &&
    [data.sNo, data.regNo]
      .map((value) => String(value || '').trim())
      .filter(Boolean)
      .includes(normalizedRawValue);
  const displayValue = normalizedRawValue === '-' || isIdentifierLeak ? '' : rawValue;
  const emptyFieldClass = !displayValue.trim()
    ? 'vacant-field-empty rounded-sm px-1 bg-[#fff7f3]/90'
    : '';
  const multilineFieldKeys = new Set(['urine_routine', 'urine_microscopic', 'xray_joint']);
  const isMultiline = multilineFieldKeys.has(fieldKey);

  if (isMultiline) {
    return (
      <textarea
        data-lab-field="true"
        data-field-key={fieldKey}
        className={`${className || 'w-full outline-none'} min-h-16 resize-none overflow-visible whitespace-pre-wrap break-words leading-snug text-left ${emptyFieldClass}`.trim()}
        value={displayValue}
        onChange={(event) => setFieldValue(protocolId, visitLabel, fieldKey, event.target.value)}
      />
    );
  }

  return (
    <input
      type="text"
      data-lab-field="true"
      data-field-key={fieldKey}
      className={`${className || 'w-full outline-none text-center'} ${emptyFieldClass}`.trim()}
      value={displayValue}
      onChange={(event) => setFieldValue(protocolId, visitLabel, fieldKey, event.target.value)}
    />
  );
}

export function InvestigationImportPanel({
  protocolId,
  visitLabel,
}: {
  protocolId: AppProtocolId;
  visitLabel: VisitSlot;
}) {
  const { applyImportedReport, getImportMeta } = useLabImport();
  const { updateData } = usePatient();
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const qrImageInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const detectorRef = useRef<BarcodeDetector | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const scanLoopRef = useRef<(() => void | Promise<void>) | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [tone, setTone] = useState<ImportTone>('neutral');
  const [scannerOpen, setScannerOpen] = useState(false);

  const importMeta = getImportMeta(protocolId, visitLabel);
  const summary = useMemo(() => {
    if (!importMeta?.reportSummary) {
      return '';
    }
    const warningText = importMeta.warnings.length ? ` ${importMeta.warnings.join(' ')}` : '';
    return `${importMeta.reportSummary}${warningText}`;
  }, [importMeta]);

  useEffect(() => {
    return () => {
      if (scanTimerRef.current) {
        window.clearTimeout(scanTimerRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (!scannerOpen || !videoRef.current || !streamRef.current) {
      return;
    }

    let cancelled = false;

    const attachPreview = async () => {
      const video = videoRef.current;
      const stream = streamRef.current;
      if (!video || !stream) {
        return;
      }

      try {
        video.autoplay = true;
        video.muted = true;
        video.playsInline = true;
        video.srcObject = stream;

        if (video.readyState < HTMLMediaElement.HAVE_METADATA) {
          await new Promise<void>((resolve) => {
            const handleLoadedMetadata = () => {
              video.removeEventListener('loadedmetadata', handleLoadedMetadata);
              resolve();
            };
            video.addEventListener('loadedmetadata', handleLoadedMetadata);
          });
        }

        if (cancelled) {
          return;
        }

        await video.play();
        if (!cancelled && scanLoopRef.current) {
          void scanLoopRef.current();
        }
      } catch (error) {
        if (!cancelled) {
          setStatus(String((error as Error)?.message || error || 'Unable to show camera preview.'));
          setTone('warning');
        }
      }
    };

    void attachPreview();

    return () => {
      cancelled = true;
    };
  }, [scannerOpen]);

  const syncPatientFromReport = (report: {
    patientName?: string;
    regNo?: string;
    age?: number | null;
    sex?: string;
  }) => {
    if (report.patientName) updateData('patientName', report.patientName);
    if (report.regNo) updateData('regNo', report.regNo);
    if (Number.isFinite(report.age)) updateData('age', String(report.age));
    const sex = normalizeImportedSex(report.sex || '');
    if (sex) updateData('sex', sex);
  };

  const handleStructuredReport = (
    report: {
      rawResults?: Array<{ manualCanonicalTestName?: string; rawTestName?: string; valueText?: string }>;
      sourceFileName?: string;
      extractionMessageHint?: string;
      extractionWarningsHint?: string[];
      patientName?: string;
      regNo?: string;
      age?: number | null;
      sex?: string;
    },
    sourceLabel: string,
  ) => {
    const mappedValues = applyImportedReport(protocolId, visitLabel, report, sourceLabel);
    syncPatientFromReport(report);
    const mappedCount = Object.keys(mappedValues).length;
    const messageBase =
      report.extractionMessageHint ||
      `Mapped ${mappedCount} lab field${mappedCount === 1 ? '' : 's'} from ${sourceLabel}.`;
    const warnings = report.extractionWarningsHint?.length ? ` ${report.extractionWarningsHint.join(' ')}` : '';
    setStatus(`${messageBase}${warnings}`.trim());
    setTone(mappedCount > 0 ? 'ok' : 'warning');
  };

  const importOcrPayloads = async (
    payloadResult: {
      accepted?: Array<{ fileName?: string }>;
      rejected?: Array<{ reason?: string }>;
      ocrPayloads?: Array<unknown>;
      stderr?: string;
    },
    sourceLabel: string,
  ) => {
    const payload = payloadResult.ocrPayloads?.[0];
    if (!payload) {
      const fallbackMessage = payloadResult.rejected?.[0]?.reason || payloadResult.stderr || 'No usable report payload was produced.';
      setStatus(fallbackMessage);
      setTone('warning');
      return;
    }

    const report = ocrPayloadToReport(payload, vendorProtocolIds[protocolId]);
    handleStructuredReport(report, payloadResult.accepted?.[0]?.fileName || sourceLabel);
  };

  const handlePdfSelection = async (files: FileList | null) => {
    if (!files?.length) {
      return;
    }

    setBusy(true);
    setTone('neutral');
    setStatus('Reading report and extracting investigation values...');
    try {
      const result = await processPdfFilesInBrowser([files[0]]);
      await importOcrPayloads(result, files[0].name);
    } catch (error) {
      setStatus(String((error as Error)?.message || error || 'Report import failed.'));
      setTone('error');
    } finally {
      setBusy(false);
      if (pdfInputRef.current) {
        pdfInputRef.current.value = '';
      }
    }
  };

  const stopScanner = () => {
    setScannerOpen(false);
    if (scanTimerRef.current) {
      window.clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.onended = null;
        track.stop();
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }
  };

  const importQrText = async (qrText: string) => {
    setBusy(true);
    setTone('neutral');
    setStatus('QR decoded. Fetching linked report and extracting values...');
    try {
      const fetchedReport = await fetchQrLinkedPdf(qrText);
      const result = await processFetchedPdfInBrowser(fetchedReport);
      await importOcrPayloads(result, fetchedReport.fileName || 'qr-report.pdf');
    } catch (error) {
      setStatus(String((error as Error)?.message || error || 'QR report import failed.'));
      setTone('error');
    } finally {
      setBusy(false);
    }
  };

  const scanLoop = async () => {
    if (!scannerOpen || !videoRef.current || !detectorRef.current) {
      return;
    }

    try {
      if (videoRef.current.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        const detections = await detectorRef.current.detect(videoRef.current);
        const qrText = detections.find((item) => item.rawValue)?.rawValue || '';
        if (qrText) {
          stopScanner();
          await importQrText(qrText);
          return;
        }
      }
    } catch (error) {
      setStatus(String((error as Error)?.message || error || 'QR scan failed.'));
      setTone('warning');
      stopScanner();
      return;
    }

    scanTimerRef.current = window.setTimeout(scanLoop, 350);
  };
  scanLoopRef.current = scanLoop;

  const startScanner = async () => {
    if (busy) {
      return;
    }

    try {
      detectorRef.current = await ensureQrDetector();
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera access is not available in this browser. Use Upload QR Image instead.');
      }

      stopScanner();
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      stream.getTracks().forEach((track) => {
        track.onended = () => {
          setStatus('Camera stream disconnected. Re-open Scan QR to continue.');
          setTone('warning');
          stopScanner();
        };
      });
      streamRef.current = stream;
      setScannerOpen(true);
      setTone('neutral');
      setStatus('Scanning QR code...');
    } catch (error) {
      setStatus(String((error as Error)?.message || error || 'Unable to start camera scanner.'));
      setTone('warning');
      stopScanner();
    }
  };

  const handleQrImageSelection = async (files: FileList | null) => {
    if (!files?.length) {
      return;
    }

    setBusy(true);
    setTone('neutral');
    setStatus('Decoding QR image...');
    try {
      const qrText = await decodeQrImage(files[0]);
      await importQrText(qrText);
    } catch (error) {
      setStatus(String((error as Error)?.message || error || 'Unable to decode QR image.'));
      setTone('error');
    } finally {
      setBusy(false);
      if (qrImageInputRef.current) {
        qrImageInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="no-print mb-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => pdfInputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
          disabled={busy}
        >
          {busy ? <LoaderCircle size={14} className="animate-spin" /> : <FileUp size={14} />}
          Upload Report PDF
        </button>
        <button
          type="button"
          onClick={scannerOpen ? stopScanner : startScanner}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
          disabled={busy}
        >
          <Camera size={14} />
          {scannerOpen ? 'Stop QR Camera' : 'Scan QR'}
        </button>
        <button
          type="button"
          onClick={() => qrImageInputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
          disabled={busy}
        >
          <ImageUp size={14} />
          Upload QR Image
        </button>
      </div>

      {status ? (
        <div className={`mt-3 rounded-md border px-3 py-2 text-xs ${toneClass(tone)}`}>
          {status}
        </div>
      ) : null}

      {summary ? (
        <div className="mt-2 text-xs text-slate-600">
          Imported source: {summary}
        </div>
      ) : null}

      {scannerOpen ? (
        <div className="mt-3 rounded-md border border-slate-200 bg-white p-3">
          <div className="mb-2 text-xs font-semibold text-slate-700">Live QR camera</div>
          <video ref={videoRef} className="w-full max-w-sm rounded-md border border-slate-200 bg-black object-cover" autoPlay playsInline muted />
        </div>
      ) : null}

      <input
        ref={pdfInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(event) => void handlePdfSelection(event.target.files)}
      />
      <input
        ref={qrImageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => void handleQrImageSelection(event.target.files)}
      />
    </div>
  );
}

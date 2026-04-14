const PDFJS_URL = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.7.76/build/pdf.min.mjs";
const PDFJS_WORKER_URL =
  "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.7.76/build/pdf.worker.min.mjs";
const TESSERACT_URL =
  "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.esm.min.js";

let pdfJsPromise = null;
let tesseractWorkerPromise = null;

function userFacingOcrFailureMessage(fileName = "") {
  const namedFile = String(fileName || "").trim();
  const prefix = namedFile ? `${namedFile}: ` : "";
  return `${prefix}OCR could not process this file, so it was rejected.`;
}

function normalizeWhitespace(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function fileNameHints(fileName) {
  const lower = String(fileName || "").toLowerCase();
  const hints = [];

  if (/\b(bl|baseline)\b/.test(lower)) {
    hints.push("baseline");
  }
  if (/\b(first|1st|follow[\s-]?up|followup|fu1)\b/.test(lower)) {
    hints.push("first_follow_up");
  }
  if (/\b(final|ffu|fu2|last)\b/.test(lower)) {
    hints.push("final");
  }

  return hints;
}

function buildPageTextFromItems(items) {
  const positioned = (items || [])
    .map((item) => ({
      text: normalizeWhitespace(item?.str),
      x: Number(item?.transform?.[4] || 0),
      y: Number(item?.transform?.[5] || 0),
    }))
    .filter((item) => item.text);

  if (!positioned.length) {
    return "";
  }

  positioned.sort((left, right) => {
    if (Math.abs(right.y - left.y) > 2.5) {
      return right.y - left.y;
    }
    return left.x - right.x;
  });

  const lines = [];
  for (const item of positioned) {
    const currentLine = lines[lines.length - 1];
    if (!currentLine || Math.abs(currentLine.y - item.y) > 2.8) {
      lines.push({
        y: item.y,
        items: [item],
      });
      continue;
    }
    currentLine.items.push(item);
  }

  return lines
    .map((line) =>
      line.items
        .sort((left, right) => left.x - right.x)
        .map((item) => item.text)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter(Boolean)
    .join("\n");
}

function looksUsableDigitalText(text) {
  const normalized = normalizeWhitespace(text);
  if (normalized.length >= 140) {
    return true;
  }

  return /(patient name|reg\.?\s*no|haematology|biochemistry|clinical pathology|test value|referred by)/i.test(
    normalized,
  );
}

async function loadPdfJs() {
  if (!pdfJsPromise) {
    pdfJsPromise = import(PDFJS_URL).then((module) => {
      if (module?.GlobalWorkerOptions) {
        module.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
      }
      return module;
    });
  }

  return pdfJsPromise;
}

async function getTesseractWorker() {
  if (!tesseractWorkerPromise) {
    tesseractWorkerPromise = import(TESSERACT_URL).then(async ({ createWorker }) => {
      const worker = await createWorker("eng");
      return worker;
    });
  }

  return tesseractWorkerPromise;
}

function readFileAsArrayBuffer(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error("Unable to read the selected file."));
    reader.readAsArrayBuffer(file);
  });
}

function uint8ArrayToBase64(uint8Array) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < uint8Array.length; index += chunkSize) {
    const chunk = uint8Array.subarray(index, index + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function base64ToUint8Array(base64Value) {
  const binary = atob(String(base64Value || ""));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

async function renderPageToCanvas(page, scale = 2) {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { alpha: false });
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);

  await page.render({
    canvasContext: context,
    viewport,
  }).promise;

  return canvas;
}

async function extractPdfPage(page) {
  const textContent = await page.getTextContent();
  const digitalText = buildPageTextFromItems(textContent.items || []);

  if (looksUsableDigitalText(digitalText)) {
    return {
      extractionMethod: "pdf_text",
      qualityFlag: "usable",
      text: digitalText,
    };
  }

  const canvas = await renderPageToCanvas(page, 2);
  const worker = await getTesseractWorker();
  const result = await worker.recognize(canvas);
  const ocrText = normalizeWhitespace(result?.data?.text || "").replace(/ {2,}/g, " ");

  return {
    extractionMethod: "ocr",
    qualityFlag: ocrText.length >= 40 ? "usable" : "low_confidence",
    text: ocrText || "OCR failed on page",
  };
}

async function buildOcrPayloadFromBytes({
  arrayBuffer,
  fileName,
  uploadedFileSize = 0,
  sourceUrl = "",
  resolvedReportUrl = "",
  onProgress = null,
}) {
  const pdfJs = await loadPdfJs();
  const data = arrayBuffer instanceof Uint8Array ? arrayBuffer : new Uint8Array(arrayBuffer);
  const documentTask = pdfJs.getDocument({ data });
  const pdf = await documentTask.promise;

  const ocrPages = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const extracted = await extractPdfPage(page);
    ocrPages.push({
      pageNumber,
      extractionMethod: extracted.extractionMethod,
      qualityFlag: extracted.qualityFlag,
      text: extracted.text,
    });

    if (typeof onProgress === "function") {
      onProgress({
        currentPage: pageNumber,
        pageCount: pdf.numPages,
        fileName,
      });
    }
  }

  return {
    createdAt: new Date().toISOString(),
    filenameHints: fileNameHints(fileName),
    ocrPages,
    pageCount: pdf.numPages,
    sourceFileName: fileName,
    sourceUrl,
    resolvedReportUrl,
    uploadedFileSize,
  };
}

function hasUsableExtractedText(payload) {
  return (payload.ocrPages || []).some((page) => normalizeWhitespace(page.text).length >= 12);
}

export async function processPdfFilesInBrowser(files, options = {}) {
  const accepted = [];
  const rejected = [];
  const ocrPayloads = [];
  const warnings = [];

  for (const file of files || []) {
    try {
      const arrayBuffer = await readFileAsArrayBuffer(file);
      const payload = await buildOcrPayloadFromBytes({
        arrayBuffer,
        fileName: file.name,
        uploadedFileSize: file.size || 0,
        onProgress: options.onProgress || null,
      });

      if (!hasUsableExtractedText(payload)) {
        rejected.push({
          fileName: file.name,
          reason:
            "Rejected because this is a low-quality scanned PDF/image and usable data could not be extracted.",
        });
        continue;
      }

      accepted.push({
        fileName: file.name,
        size: Number(file.size || 0),
      });
      ocrPayloads.push(payload);
    } catch (error) {
      console.error("Browser OCR failed for uploaded PDF", file?.name || "unknown.pdf", error);
      const message = userFacingOcrFailureMessage(file?.name);
      rejected.push({
        fileName: file?.name || "unknown.pdf",
        reason: message,
      });
      warnings.push(message);
    }
  }

  return {
    ok: Boolean(ocrPayloads.length),
    accepted,
    rejected,
    ocrPayloads,
    stderr: warnings.filter(Boolean).join("\n"),
  };
}

export async function processFetchedPdfInBrowser(fileDescriptor, options = {}) {
  try {
    const payload = await buildOcrPayloadFromBytes({
      arrayBuffer: fileDescriptor.arrayBuffer,
      fileName: fileDescriptor.fileName,
      uploadedFileSize: Number(fileDescriptor.size || 0),
      sourceUrl: fileDescriptor.sourceUrl || "",
      resolvedReportUrl: fileDescriptor.resolvedUrl || "",
      onProgress: options.onProgress || null,
    });

    if (!hasUsableExtractedText(payload)) {
      return {
        ok: false,
        accepted: [],
        rejected: [
          {
            fileName: fileDescriptor.fileName,
            reason:
              "Rejected because OCR failed and the file did not contribute usable data to the final dataset.",
          },
        ],
        ocrPayloads: [],
        stderr: "",
      };
    }

    return {
      ok: true,
      accepted: [
        {
          fileName: fileDescriptor.fileName,
          size: Number(fileDescriptor.size || 0),
        },
      ],
      rejected: [],
      ocrPayloads: [payload],
      stderr: "",
    };
  } catch (error) {
    console.error("Browser OCR failed for fetched QR-linked PDF", fileDescriptor?.fileName || "unknown.pdf", error);
    const message = userFacingOcrFailureMessage(fileDescriptor?.fileName);
    return {
      ok: false,
      accepted: [],
      rejected: [
        {
          fileName: fileDescriptor?.fileName || "fetched-report.pdf",
          reason: message,
        },
      ],
      ocrPayloads: [],
      stderr: message,
    };
  }
}

export function qrTextToReportUrl(qrText) {
  const raw = normalizeWhitespace(String(qrText || "").replace(/\\\//g, "/"));
  if (!raw) {
    return "";
  }

  const candidates = [raw, decodeURIComponentSafe(raw)];
  const patterns = [
    /https?:\/\/[^\s"'<>]+/i,
    /(?:www\.)[^\s"'<>]+/i,
    /(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s"'<>]*)?/i,
  ];

  for (const candidate of candidates) {
    const cleaned = candidate.replace(/^(?:url|qr|report|link)\s*[:=-]\s*/i, "");
    for (const pattern of patterns) {
      const match = cleaned.match(pattern);
      if (!match) {
        continue;
      }
      const value = match[0].replace(/[),.;]+$/, "");
      if (/^https?:\/\//i.test(value)) {
        return value;
      }
      if (/^www\./i.test(value)) {
        return `https://${value}`;
      }
      return `https://${value}`;
    }
  }

  return "";
}

function decodeURIComponentSafe(value) {
  try {
    return decodeURIComponent(value);
  } catch (error) {
    return value;
  }
}

export async function fetchQrLinkedPdf(qrText) {
  const response = await fetch("./api/fetch-report", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      qrText,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || "QR report fetch failed.");
    error.stage = payload.stage || "report_fetch_failed";
    error.resolvedUrl = payload.resolvedUrl || "";
    throw error;
  }

  const bytes = base64ToUint8Array(payload.base64Data || "");
  return {
    fileName: payload.fileName || "qr-report.pdf",
    arrayBuffer: bytes,
    size: Number(payload.size || bytes.byteLength || 0),
    sourceUrl: payload.sourceUrl || qrTextToReportUrl(qrText),
    resolvedUrl: payload.resolvedUrl || "",
  };
}

export function browserImportSupported() {
  return typeof window !== "undefined" && typeof FileReader !== "undefined";
}

export function bytesToBase64Debug(uint8Array) {
  return uint8ArrayToBase64(uint8Array);
}

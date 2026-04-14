import { getProtocolById } from "../data/protocols.js";
import { createBlankResult } from "./engine.js";

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[\(\)\[\]\.,:/\\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function titleCase(tokens) {
  return tokens
    .map((token) => token.charAt(0).toUpperCase() + token.slice(1).toLowerCase())
    .join(" ");
}

function derivePatientNameFromFilename(fileName) {
  const stopWords = new Set([
    "bl",
    "baseline",
    "first",
    "follow",
    "up",
    "followup",
    "follow-up",
    "final",
    "report",
    "scan",
    "scanned",
    "copy",
    "attachment",
    "visit",
    "ra",
    "nazla",
    "bronchial",
    "asthma",
    "pdf",
  ]);

  const tokens = String(fileName || "")
    .replace(/\.pdf$/i, "")
    .split(/[^A-Za-z]+/)
    .map((token) => token.trim())
    .filter(Boolean)
    .filter((token) => !stopWords.has(token.toLowerCase()))
    .slice(0, 4);

  return tokens.length ? titleCase(tokens) : "";
}

function linesFromPayload(payload) {
  return (payload.ocrPages || payload.pages || [])
    .flatMap((page) => String(page.text || "").split(/\r?\n/))
    .map((line) => line.trim())
    .filter(Boolean);
}

function extractionMethodsFromPayload(payload) {
  return (payload.ocrPages || payload.pages || [])
    .map((page) => String(page.extractionMethod || "").trim())
    .filter(Boolean);
}

function failedOcrPagesFromPayload(payload) {
  return (payload.ocrPages || payload.pages || []).filter((page) =>
    String(page.text || "").startsWith("OCR failed on page"),
  ).length;
}

function extractHeader(lines) {
  const content = lines.join("\n");
  const findInLines = (pattern) =>
    lines.map((line) => line.match(pattern)).find(Boolean) || content.match(pattern);

  const nameMatch =
    findInLines(/Patient Name:\s*(.+?)\s+Registered on:/i) ||
    findInLines(/Patient Name:\s*(.+)$/i);
  const ageMatch = findInLines(/Age\s*\/\s*Sex:\s*(\d+)\s*YRS?\s*\/\s*([MF])/i);
  const collectedMatch = findInLines(/Collected on:\s*(\d{2}\/\d{2}\/\d{4})/i);
  const registeredMatch = findInLines(
    /Registered on:\s*(\d{2}\/\d{2}\/\d{4}\s+\d{2}:\d{2}\s*[AP]M)/i,
  );
  const reportedMatch = findInLines(
    /Reported on:\s*(\d{2}\/\d{2}\/\d{4}\s+\d{2}:\d{2}\s*[AP]M)/i,
  );
  const referredByMatch =
    findInLines(/Referred By:\s*(.+?)\s+Received on:/i) ||
    findInLines(/Referred By:\s*(.+)$/i);
  const regNoMatch =
    findInLines(/Reg\.\s*no\.\s*\/\s*UHID:\s*(.+?)\s+Reported on:/i) ||
    findInLines(/Reg\.\s*no\.\s*\/\s*UHID:\s*(.+)$/i);

  return {
    patientName: nameMatch?.[1]?.trim() || "",
    age: ageMatch?.[1] ? Number(ageMatch[1]) : null,
    sex: ageMatch?.[2] || "",
    collectedDate: collectedMatch?.[1] || "",
    registeredDate: registeredMatch?.[1] || "",
    reportedDate: reportedMatch?.[1] || "",
    referredBy: referredByMatch?.[1]?.trim() || "",
    regNo: regNoMatch?.[1]?.trim() || "",
  };
}

function buildAliasEntries(protocol) {
  return protocol.tests
    .flatMap((template) =>
      [template.canonicalTestName, ...(template.aliases || [])].map((alias) => ({
        template,
        alias,
        normalizedAlias: normalizeText(alias),
        normalizedSection: normalizeText(template.section),
      })),
    )
    .sort((left, right) => right.normalizedAlias.length - left.normalizedAlias.length);
}

function detectSection(line) {
  const normalized = normalizeText(line);

  if (normalized.includes("haematology")) {
    return "Haematology";
  }
  if (normalized.includes("biochemistry")) {
    return "Biochemistry";
  }
  if (normalized.includes("serology")) {
    return "Serology & Immunology";
  }
  if (normalized.includes("clinical pathology")) {
    return "Clinical Pathology";
  }
  if (normalized.includes("add on")) {
    return "MISC.";
  }
  if (normalized === "misc" || normalized.includes("misc")) {
    return "MISC.";
  }

  return "";
}

function shouldSkipLine(line) {
  const normalized = normalizeText(line);
  return (
    !normalized ||
    normalized.includes("patient name") ||
    normalized.includes("registered on") ||
    normalized.includes("age sex") ||
    normalized.includes("referred by") ||
    normalized.includes("reported on") ||
    normalized === "test value unit reference" ||
    normalized.includes("cbc with esr") ||
    normalized === "urine routine examination" ||
    normalized === "physical examination" ||
    normalized === "chemical examination" ||
    normalized === "microscopic examination" ||
    normalized.includes("end of report") ||
    normalized.includes("lab technician") ||
    normalized.includes("r o pathology") ||
    normalized.includes("page ")
  );
}

function extractValueForTemplate(remainder, template) {
  const trimmed = remainder
    .replace(/\b[HL]\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!trimmed) {
    return "";
  }

  const leadingRangeMatch = trimmed.match(/^([<>]?\s*\d[\d,]*(?:\.\d+)?\s*-\s*\d[\d,]*(?:\.\d+)?)/);
  if (leadingRangeMatch) {
    return leadingRangeMatch[1].replace(/\s+/g, "");
  }

  const leadingNumericMatch = trimmed.match(/^([<>]?\s*\d[\d,]*(?:\.\d+)?)/);
  if (leadingNumericMatch) {
    return leadingNumericMatch[1].replace(/\s+/g, "");
  }

  if (/(Absent|Present|Clear|Turbid|Yellow|Colourless|Pale Yellow|Light Yellow)/i.test(trimmed)) {
    const match = trimmed.match(
      /^(Light Yellow|Pale Yellow|Colourless|Yellow|Absent|Present|Clear|Turbid|Nil|Negative|Positive)/i,
    );
    return match?.[0] || trimmed.split(/\s{2,}/)[0] || trimmed;
  }

  return trimmed.split(/\s{2,}/)[0] || trimmed;
}

function lineStartsWithAlias(normalizedLine, normalizedAlias) {
  return (
    normalizedLine === normalizedAlias ||
    normalizedLine.startsWith(`${normalizedAlias} `)
  );
}

function parseTestResults(lines, protocol) {
  const aliasEntries = buildAliasEntries(protocol);
  const results = [];
  const seenTemplates = new Set();
  let currentSection = "";

  for (const line of lines) {
    const detectedSection = detectSection(line);
    if (detectedSection) {
      currentSection = detectedSection;
      continue;
    }

    if (shouldSkipLine(line)) {
      continue;
    }

    const normalizedLine = normalizeText(line);
    let bestMatch = null;

    for (const entry of aliasEntries) {
      if (
        currentSection &&
        entry.normalizedSection &&
        entry.normalizedSection !== normalizeText(currentSection)
      ) {
        continue;
      }

      if (!lineStartsWithAlias(normalizedLine, entry.normalizedAlias)) {
        continue;
      }

      const score = entry.normalizedAlias.length;
      if (!bestMatch || score > bestMatch.score) {
        bestMatch = { ...entry, score };
      }
    }

    if (!bestMatch || seenTemplates.has(bestMatch.template.id)) {
      continue;
    }

    const aliasPattern = new RegExp(`^${escapeRegExp(bestMatch.alias)}\\s*`, "i");
    const rawRemainder = line.replace(aliasPattern, "").trim();
    const valueText = extractValueForTemplate(rawRemainder, bestMatch.template);

    if (!valueText) {
      continue;
    }

    const rawResult = createBlankResult(bestMatch.template.section);
    rawResult.rawTestName = bestMatch.alias;
    rawResult.valueText = valueText;
    rawResult.unit = bestMatch.template.unit;
    rawResult.referenceRangeRaw = bestMatch.template.referenceRange;
    rawResult.section = bestMatch.template.section;
    rawResult.manualCanonicalTestName = bestMatch.template.canonicalTestName;

    results.push(rawResult);
    seenTemplates.add(bestMatch.template.id);
  }

  return results;
}

function countRecognizedSections(lines) {
  return new Set(lines.map((line) => detectSection(line)).filter(Boolean)).size;
}

function countNumericTokens(lines) {
  return lines.reduce((total, line) => total + (line.match(/[<>]?\s*\d[\d,]*(\.\d+)?/g)?.length || 0), 0);
}

function evaluateExtractionState({
  payload,
  header,
  rawResults,
  lines,
  fallbackPatientName,
}) {
  const failedOcrPages = failedOcrPagesFromPayload(payload);
  const pageCount = Number(payload.pageCount || (payload.ocrPages || payload.pages || []).length || 0);
  const headerSignals = [
    header.patientName,
    header.regNo,
    header.reportedDate || header.collectedDate || header.registeredDate,
    header.sex,
    Number.isFinite(header.age) ? String(header.age) : "",
  ].filter(Boolean).length;
  const sectionCount = countRecognizedSections(lines);
  const numericCount = countNumericTokens(lines);
  const mappedCount = rawResults.length;
  const extractionMethods = extractionMethodsFromPayload(payload);

  let confidence = 0;

  if (mappedCount >= 18) {
    confidence += 0.46;
  } else if (mappedCount >= 10) {
    confidence += 0.34;
  } else if (mappedCount >= 4) {
    confidence += 0.22;
  } else if (mappedCount > 0) {
    confidence += 0.12;
  }

  if (headerSignals >= 3) {
    confidence += 0.2;
  } else if (headerSignals >= 2) {
    confidence += 0.14;
  } else if (headerSignals >= 1) {
    confidence += 0.08;
  }

  if (sectionCount >= 3) {
    confidence += 0.16;
  } else if (sectionCount >= 2) {
    confidence += 0.1;
  } else if (sectionCount >= 1) {
    confidence += 0.05;
  }

  if (numericCount >= 18) {
    confidence += 0.12;
  } else if (numericCount >= 8) {
    confidence += 0.08;
  } else if (numericCount >= 3) {
    confidence += 0.04;
  }

  if (failedOcrPages === 0) {
    confidence += 0.08;
  }

  if (extractionMethods.includes("pdf_text")) {
    confidence += 0.08;
  } else if (extractionMethods.includes("ocr")) {
    confidence += 0.05;
  }

  if (!header.patientName && fallbackPatientName) {
    confidence += 0.03;
  }

  confidence = Math.max(0.05, Math.min(0.99, confidence));

  if (mappedCount >= 10 && confidence >= 0.68 && (headerSignals >= 1 || sectionCount >= 2)) {
    return {
      extractionState: "success",
      extractionConfidence: confidence,
      extractionMessage: "Extraction succeeded and the mapped values are ready for review.",
      extractionWarnings: [],
    };
  }

  if (mappedCount > 0 || headerSignals > 0 || fallbackPatientName || failedOcrPages > 0) {
    return {
      extractionState: "partial",
      extractionConfidence: confidence,
      extractionMessage:
        "This file appears to be a scanned or low-text report. OCR could only detect partial data. Please verify extracted values or enter missing values manually.",
      extractionWarnings: [
        failedOcrPages
          ? `${failedOcrPages} page(s) had low OCR quality.`
          : "",
        mappedCount ? `${mappedCount} protocol row(s) were auto-detected.` : "No reliable protocol rows were auto-detected yet.",
      ].filter(Boolean),
    };
  }

  return {
    extractionState: "failed",
    extractionConfidence: confidence,
    extractionMessage:
      "This upload did not produce reliable structured text. Please use the protocol-template manual entry fallback to complete the required visit column.",
    extractionWarnings: ["No reliable patient header or test rows could be extracted."],
  };
}

function detectHandwrittenFlags(lines, protocol, rawResults) {
  const mappedCanonicalTests = new Set(
    rawResults.map((result) => normalizeText(result.manualCanonicalTestName || result.rawTestName)),
  );
  const normalizedLines = lines.map((line) => normalizeText(line));

  return protocol.tests
    .filter((template) => template.isHandwrittenSupported)
    .filter((template) => {
      const candidateNames = [template.canonicalTestName, ...(template.aliases || [])];
      const matched = candidateNames.some((name) => {
        const normalizedName = normalizeText(name);
        return normalizedLines.some((line) => line.includes(normalizedName));
      });

      if (!matched) {
        return false;
      }

      return !mappedCanonicalTests.has(normalizeText(template.canonicalTestName));
    })
    .map((template) => template.canonicalTestName);
}

export function ocrPayloadToReport(payload, protocolId = "ra") {
  const protocol = getProtocolById(protocolId);
  const lines = linesFromPayload(payload);
  const header = extractHeader(lines);
  const rawResults = parseTestResults(lines, protocol);
  const handwritingDetections = detectHandwrittenFlags(lines, protocol, rawResults);
  const fileNamePatientHint = derivePatientNameFromFilename(payload.sourceFileName);
  const extractionQuality = evaluateExtractionState({
    payload,
    header,
    rawResults,
    lines,
    fallbackPatientName: fileNamePatientHint,
  });
  const noteSource = lines.join("\n").slice(0, 1600);

  return {
    id: `ocr-report-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    sourceFileName: payload.sourceFileName || `imported-ocr-${Date.now()}.json`,
    sourceUrl: payload.sourceUrl || "",
    resolvedReportUrl: payload.resolvedReportUrl || "",
    uploadedFileSize: Number(payload.uploadedFileSize || 0),
    protocolId,
    patientName: header.patientName || fileNamePatientHint,
    normalizedName: normalizeText(header.patientName || fileNamePatientHint),
    age: header.age,
    sex: header.sex,
    registeredDate: header.registeredDate,
    collectedDate: header.collectedDate,
    reportedDate: header.reportedDate,
    regNo: header.regNo,
    referredBy: header.referredBy,
    notes:
      rawResults.length > 0
        ? "Imported from OCR extraction and auto-parsed into verification-ready fields."
        : ["Imported from OCR extraction. Manual verification is still needed.", noteSource]
            .filter(Boolean)
            .join("\n\n"),
    rawResults,
    handwritingDetections,
    ocrSourceHints: payload.filenameHints || [],
    extractionStateHint: extractionQuality.extractionState,
    extractionConfidenceHint: extractionQuality.extractionConfidence,
    extractionMessageHint: extractionQuality.extractionMessage,
    extractionWarningsHint: extractionQuality.extractionWarnings,
    fileNamePatientHint,
    pageCount: Number(payload.pageCount || (payload.ocrPages || payload.pages || []).length || 0),
    ocrFailedPageCount: failedOcrPagesFromPayload(payload),
    extractionMethods: extractionMethodsFromPayload(payload),
  };
}

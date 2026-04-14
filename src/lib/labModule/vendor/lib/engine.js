import {
  getProtocolById,
  getProtocolVisitLabels,
  VISIT_LABEL_META,
  VISIT_LABELS,
} from "../data/protocols.js";

const HONORIFICS = ["mr", "mrs", "ms", "miss", "dr", "prof"];
const DUPLICATE_THRESHOLD = 130;
const DUPLICATE_REVIEW_THRESHOLD = 95;
const POSSIBLE_PATIENT_THRESHOLD = 72;
const OMITTED_DUPLICATE_STATUSES = ["annotated_copy", "duplicate_scan", "extra_test_attachment"];
const REVIEW_DUPLICATE_STATUSES = ["duplicate_review"];
const ELIGIBLE_REPORT_STATUSES = ["unique", "ambiguous_review"];

export function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[\(\)\[\]\.,:/\\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeName(name) {
  const normalized = normalizeText(name)
    .split(" ")
    .filter((token) => token && !HONORIFICS.includes(token))
    .join(" ");

  return normalized;
}

function normalizeSection(sectionName) {
  return normalizeText(sectionName || "");
}

function normalizeValueText(valueText) {
  return normalizeText(valueText || "").replace(/\s+/g, "");
}

function firstName(name) {
  return normalizeName(name).split(" ").filter(Boolean)[0] || "";
}

function parseDateLike(value) {
  if (!value) {
    return null;
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }

  const normalized = String(value).trim();
  const match = normalized.match(
    /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?:\s*([AP]M))?)?$/i,
  );
  if (match) {
    const day = Number(match[1]);
    const month = Number(match[2]) - 1;
    const year = Number(match[3]);
    let hour = Number(match[4] || 0);
    const minute = Number(match[5] || 0);
    const meridiem = (match[6] || "").toUpperCase();

    if (meridiem === "PM" && hour < 12) {
      hour += 12;
    }
    if (meridiem === "AM" && hour === 12) {
      hour = 0;
    }

    const parsed = new Date(year, month, day, hour, minute);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const direct = new Date(value);
  return Number.isNaN(direct.getTime()) ? null : direct;
}

function toDateValue(value) {
  if (!value) {
    return Number.POSITIVE_INFINITY;
  }

  const parsed = parseDateLike(value)?.getTime();
  return Number.isFinite(parsed) ? parsed : Number.POSITIVE_INFINITY;
}

export function formatDate(value) {
  if (!value) {
    return "Unknown";
  }

  const parsed = parseDateLike(value);
  if (!parsed) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function formatDateTime(value) {
  if (!value) {
    return "Unknown";
  }

  const parsed = parseDateLike(value);
  if (!parsed) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

function numericValueFromText(valueText) {
  if (!valueText) {
    return null;
  }

  const normalized = String(valueText)
    .trim()
    .replace(/,/g, "")
    .replace(/[–—]/g, "-");
  if (normalized.includes("-") || normalized.includes("/")) {
    return null;
  }

  const match = normalized.match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function normalizedObservedValue(valueText) {
  return String(valueText || "")
    .trim()
    .replace(/,/g, "")
    .replace(/[–—]/g, "-");
}

function allowsObservedRangeValue(context = {}) {
  const unit = String(context.unit || "").toLowerCase();
  const section = normalizeSection(context.section || "");
  const testName = normalizeText(context.testName || "");

  if (unit.includes("/hpf")) {
    return true;
  }

  if (section === "clinical pathology") {
    return /urine rbc|urine pus cells|epithelial cells|epithilial cells|crystals/.test(testName);
  }

  return false;
}

function observedRangeFromText(valueText, context = {}) {
  if (!allowsObservedRangeValue(context)) {
    return null;
  }

  const normalized = normalizedObservedValue(valueText);
  const match = normalized.match(/^(\d+(\.\d+)?)\s*-\s*(\d+(\.\d+)?)$/);
  if (!match) {
    return null;
  }

  return {
    min: Number(match[1]),
    max: Number(match[3]),
  };
}

function isRecognizedClinicalTextValue(valueText, context = {}) {
  const normalized = normalizeText(valueText);
  const unit = String(context.unit || "").toLowerCase();
  const testName = normalizeText(context.testName || "");

  if (!normalized) {
    return false;
  }

  if (/^(absent|nil|none|not seen)$/.test(normalized)) {
    return unit.includes("/hpf") || /urine rbc|urine pus cells|epithelial cells|epithilial cells|crystals|casts|bacteria/.test(testName);
  }

  return false;
}

function isLikelyParsingIssue(valueText, referenceRange, context = {}) {
  const normalized = normalizedObservedValue(valueText);
  if (!normalized) {
    return false;
  }

  const ref = parseReferenceRange(referenceRange);
  if (!["between", "min", "max"].includes(ref.kind)) {
    return false;
  }

  if (numericValueFromText(normalized) !== null) {
    return false;
  }

  if (observedRangeFromText(normalized, context)) {
    return false;
  }

  if (isRecognizedClinicalTextValue(normalized, context)) {
    return false;
  }

  if (/[a-z]/i.test(normalized)) {
    return true;
  }

  if (/^\d+(\.\d+)?\s*-\s*\d+(\.\d+)?$/.test(normalized)) {
    return true;
  }

  return false;
}

function parseReferenceRange(referenceRange) {
  const rawText = String(referenceRange || "").trim().toLowerCase();
  const text = rawText
    .replace(/\s+/g, " ")
    .replace(/[–—]/g, "-")
    .trim();
  if (!text) {
    return { kind: "blank" };
  }

  const between = text.match(/(\d+(\.\d+)?)\s*(to|-)\s*(\d+(\.\d+)?)/);
  if (between) {
    return {
      kind: "between",
      min: Number(between[1]),
      max: Number(between[4]),
    };
  }

  const lessThan = text.match(/(<|upto|up to)\s*(\d+(\.\d+)?)/);
  if (lessThan) {
    return { kind: "max", max: Number(lessThan[2]) };
  }

  const greaterThan = text.match(/(>|above|at least)\s*(\d+(\.\d+)?)/);
  if (greaterThan) {
    return { kind: "min", min: Number(greaterThan[2]) };
  }

  if (text.includes("absent")) {
    return { kind: "text-exact", expected: "absent" };
  }

  if (text.includes("clear")) {
    return { kind: "text-contains", expected: "clear" };
  }

  if (text.includes("pale yellow") || text.includes("light yellow")) {
    return { kind: "text-contains", expected: "yellow" };
  }

  return { kind: "text", raw: referenceRange };
}

function matchesExpectedTextReference(normalizedValue, ref) {
  if (!normalizedValue || !ref?.kind) {
    return false;
  }

  if (ref.kind === "text-exact") {
    if (ref.expected === "absent") {
      return /^(absent|nil|none|negative|not seen)$/i.test(normalizedValue);
    }

    return normalizedValue === ref.expected;
  }

  if (ref.kind === "text-contains") {
    if (ref.expected === "clear") {
      return normalizedValue.includes("clear");
    }

    if (ref.expected === "yellow") {
      return /(yellow|pale yellow|light yellow|straw yellow)/i.test(normalizedValue);
    }

    return normalizedValue.includes(ref.expected);
  }

  return false;
}

function inferAbnormality(valueText, referenceRange, context = {}) {
  if (!valueText) {
    return { isAbnormal: false, abnormalFlag: "" };
  }

  const ref = parseReferenceRange(referenceRange);
  const numericValue = numericValueFromText(valueText);
  const observedRange = observedRangeFromText(valueText, context);
  const normalized = normalizeText(valueText);

  if (isLikelyParsingIssue(valueText, referenceRange, context)) {
    return {
      isAbnormal: false,
      abnormalFlag: "Parsing issue; verify manually.",
    };
  }

  if (numericValue !== null) {
    if (ref.kind === "between" && (numericValue < ref.min || numericValue > ref.max)) {
      return { isAbnormal: true, abnormalFlag: "Outside reference range" };
    }

    if (ref.kind === "min" && numericValue < ref.min) {
      return { isAbnormal: true, abnormalFlag: "Below minimum range" };
    }

    if (ref.kind === "max" && numericValue > ref.max) {
      return { isAbnormal: true, abnormalFlag: "Above maximum range" };
    }
  }

  if (observedRange) {
    if (ref.kind === "between") {
      if (observedRange.max < ref.min) {
        return { isAbnormal: true, abnormalFlag: "Below reference range" };
      }

      if (observedRange.min > ref.max) {
        return { isAbnormal: true, abnormalFlag: "Above reference range" };
      }

      return { isAbnormal: false, abnormalFlag: "" };
    }

    if (ref.kind === "max") {
      if (observedRange.min > ref.max) {
        return { isAbnormal: true, abnormalFlag: "Above maximum range" };
      }
      return { isAbnormal: false, abnormalFlag: "" };
    }

    if (ref.kind === "min") {
      if (observedRange.max < ref.min) {
        return { isAbnormal: true, abnormalFlag: "Below minimum range" };
      }
      return { isAbnormal: false, abnormalFlag: "" };
    }
  }

  if (ref.kind === "text-exact" && normalized && !matchesExpectedTextReference(normalized, ref)) {
    return { isAbnormal: true, abnormalFlag: "Outside expected normal text finding" };
  }

  if (ref.kind === "text-contains" && normalized && !matchesExpectedTextReference(normalized, ref)) {
    return { isAbnormal: true, abnormalFlag: "Outside expected normal text finding" };
  }

  return { isAbnormal: false, abnormalFlag: "" };
}

function highlightOverrideKey(visitLabel, templateId) {
  return `${visitLabel}::${templateId}`;
}

function applyHighlightOverride(autoAbnormality, highlightMode, valueText) {
  const normalizedMode = String(highlightMode || "auto").toLowerCase();
  if (!String(valueText || "").trim()) {
    return {
      isAbnormal: false,
      abnormalFlag: "",
      highlightMode: normalizedMode,
    };
  }

  if (normalizedMode === "force_red") {
    return {
      isAbnormal: true,
      abnormalFlag: autoAbnormality.abnormalFlag || "Manual highlight override",
      highlightMode: normalizedMode,
    };
  }

  if (normalizedMode === "force_normal") {
    return {
      isAbnormal: false,
      abnormalFlag: autoAbnormality.isAbnormal ? "" : autoAbnormality.abnormalFlag,
      highlightMode: normalizedMode,
    };
  }

  return {
    ...autoAbnormality,
    highlightMode: "auto",
  };
}

function classifyValueForInterpretation(valueText, referenceRange) {
  if (!String(valueText || "").trim()) {
    return {
      status: "missing",
      isNormal: null,
      direction: "missing",
      distance: null,
    };
  }

  const ref = parseReferenceRange(referenceRange);
  const numericValue = numericValueFromText(valueText);
  const normalized = normalizeText(valueText);

  if (numericValue !== null) {
    if (ref.kind === "between") {
      if (numericValue < ref.min) {
        return {
          status: "below",
          isNormal: false,
          direction: "below",
          distance: ref.min - numericValue,
        };
      }
      if (numericValue > ref.max) {
        return {
          status: "above",
          isNormal: false,
          direction: "above",
          distance: numericValue - ref.max,
        };
      }
      return { status: "within", isNormal: true, direction: "within", distance: 0 };
    }

    if (ref.kind === "min") {
      if (numericValue < ref.min) {
        return {
          status: "below",
          isNormal: false,
          direction: "below",
          distance: ref.min - numericValue,
        };
      }
      return { status: "within", isNormal: true, direction: "within", distance: 0 };
    }

    if (ref.kind === "max") {
      if (numericValue > ref.max) {
        return {
          status: "above",
          isNormal: false,
          direction: "above",
          distance: numericValue - ref.max,
        };
      }
      return { status: "within", isNormal: true, direction: "within", distance: 0 };
    }
  }

  if (ref.kind === "text-exact") {
    if (matchesExpectedTextReference(normalized, ref)) {
      return { status: "within", isNormal: true, direction: "within", distance: 0 };
    }
    return { status: "abnormal", isNormal: false, direction: "abnormal", distance: 1 };
  }

  if (ref.kind === "text-contains") {
    if (matchesExpectedTextReference(normalized, ref)) {
      return { status: "within", isNormal: true, direction: "within", distance: 0 };
    }
    return { status: "abnormal", isNormal: false, direction: "abnormal", distance: 1 };
  }

  const abnormality = inferAbnormality(valueText, referenceRange);
  if (abnormality.isAbnormal) {
    return { status: "abnormal", isNormal: false, direction: "abnormal", distance: 1 };
  }

  return {
    status: "reported",
    isNormal: null,
    direction: "reported",
    distance: null,
  };
}

function visitLabelText(visitLabel) {
  if (visitLabel === "baseline") {
    return "baseline";
  }
  if (visitLabel === "follow_up_1") {
    return "1st follow-up";
  }
  if (visitLabel === "final") {
    return "final follow-up";
  }
  return visitLabel;
}

function sameAbnormalDirection(classifications) {
  const directions = classifications
    .filter((entry) => entry.isNormal === false)
    .map((entry) => entry.direction);
  return Boolean(directions.length) && directions.every((direction) => direction === directions[0]);
}

function numericTrend(classifications) {
  const abnormalEntries = classifications.filter(
    (entry) => entry.isNormal === false && Number.isFinite(entry.distance),
  );
  if (abnormalEntries.length < 2) {
    return "";
  }

  const first = abnormalEntries[0].distance;
  const last = abnormalEntries[abnormalEntries.length - 1].distance;
  if (last < first) {
    return "improving";
  }
  if (last > first) {
    return "worsening";
  }
  return "";
}

function missingFollowUpReviewMessage(protocol, followUp, finalVisit) {
  const protocolVisitLabels = getProtocolVisitLabels(protocol);
  const followUpMissing = !followUp || followUp.status === "missing";
  const finalMissing = !finalVisit || finalVisit.status === "missing";

  if (!protocolVisitLabels.includes("follow_up_1")) {
    if (finalMissing) {
      return "final follow-up is awaited for complete interpretation.";
    }
    return "";
  }

  if (followUpMissing && finalMissing) {
    return "follow-up values are awaited for complete interpretation.";
  }
  if (followUpMissing) {
    return "1st follow-up is awaited for complete interpretation.";
  }
  if (finalMissing) {
    return "final follow-up is awaited for complete interpretation.";
  }
  return "";
}

function appendReviewMessage(baseText, reviewMessage) {
  if (!reviewMessage) {
    return baseText;
  }

  return `${String(baseText).replace(/\.$/, "")}; ${reviewMessage}`;
}

function interpretationStateLabel(classification) {
  if (classification.status === "within") {
    return "within the normal range";
  }
  if (classification.status === "below") {
    return "below the normal range";
  }
  if (classification.status === "above") {
    return "above the normal range";
  }
  if (classification.status === "abnormal") {
    return "abnormal";
  }
  return "outside the expected pattern";
}

function numericDelta(left, right) {
  const leftValue = numericValueFromText(left?.valueText || "");
  const rightValue = numericValueFromText(right?.valueText || "");
  if (leftValue === null || rightValue === null) {
    return null;
  }
  return rightValue - leftValue;
}

function normalizedTextValue(entry) {
  return normalizeValueText(entry?.valueText || "");
}

function referenceSpan(referenceRange) {
  const ref = parseReferenceRange(referenceRange);
  if (ref.kind === "between") {
    return ref.max - ref.min;
  }
  if (ref.kind === "min") {
    return ref.min || null;
  }
  if (ref.kind === "max") {
    return ref.max || null;
  }
  return null;
}

function isSlightNumericChange(left, right, referenceRange) {
  const delta = numericDelta(left, right);
  const span = referenceSpan(referenceRange);
  if (delta === null || !span || !Number.isFinite(span) || span <= 0) {
    return false;
  }
  return Math.abs(delta) <= span * 0.18;
}

function isSlightRangeOffset(entry, referenceRange) {
  const span = referenceSpan(referenceRange);
  if (!span || !Number.isFinite(span) || span <= 0) {
    return false;
  }
  return Number.isFinite(entry?.distance) && entry.distance <= span * 0.18;
}

function deltaDirectionWord(left, right, referenceRange, options = {}) {
  const delta = numericDelta(left, right);
  const slight = isSlightNumericChange(left, right, referenceRange);
  const toLabel = visitLabelText(options.toVisitLabel || "");
  const fromLabel = visitLabelText(options.fromVisitLabel || "");

  if (delta === null) {
    const leftValue = normalizedTextValue(left);
    const rightValue = normalizedTextValue(right);
    if (leftValue && rightValue && leftValue === rightValue) {
      return `showed no meaningful change from ${fromLabel} to ${toLabel}`;
    }
    return `showed a difference from ${fromLabel} to ${toLabel}`;
  }

  if (delta > 0) {
    return `${slight ? "increased slightly" : "increased"} from ${fromLabel} to ${toLabel}`;
  }
  if (delta < 0) {
    return `${slight ? "decreased slightly" : "decreased"} from ${fromLabel} to ${toLabel}`;
  }
  return `showed no meaningful change from ${fromLabel} to ${toLabel}`;
}

function currentStatusOutcome(current, previous, referenceRange, toVisitLabel) {
  const toLabel = visitLabelText(toVisitLabel);
  const slightOffset = isSlightRangeOffset(current, referenceRange) ? "slightly " : "";

  if (current.status === "within") {
    if (previous?.isNormal === false) {
      return `reached the normal range by ${toLabel}`;
    }
    return "remained within the normal range";
  }

  if (current.status === "below") {
    if (previous?.status === "within") {
      return `fell ${slightOffset}below the normal range`;
    }
    if (previous?.status === "above") {
      return "shifted to below the normal range";
    }
    return "remained below the normal range";
  }

  if (current.status === "above") {
    if (previous?.status === "within") {
      return `rose ${slightOffset}above the normal range`;
    }
    if (previous?.status === "below") {
      return "shifted to above the normal range";
    }
    return "remained above the normal range";
  }

  if (current.status === "abnormal") {
    if (previous?.isNormal) {
      return "became abnormal";
    }
    return "remained abnormal";
  }

  return "showed an atypical pattern relative to the expected range";
}

function textualTransition(previous, current, fromVisitLabel, toVisitLabel) {
  const fromLabel = visitLabelText(fromVisitLabel);
  const toLabel = visitLabelText(toVisitLabel);

  if (previous.status === current.status) {
    if (current.status === "within") {
      return `remained within the normal range from ${fromLabel} to ${toLabel}`;
    }
    if (current.status === "below") {
      return `remained below the normal range from ${fromLabel} to ${toLabel}`;
    }
    if (current.status === "above") {
      return `remained above the normal range from ${fromLabel} to ${toLabel}`;
    }
    if (current.status === "abnormal") {
      return `remained abnormal from ${fromLabel} to ${toLabel}`;
    }
  }

  if (previous.isNormal && current.status === "below") {
    return `moved from the normal range at ${fromLabel} to below the normal range at ${toLabel}`;
  }
  if (previous.isNormal && current.status === "above") {
    return `moved from the normal range at ${fromLabel} to above the normal range at ${toLabel}`;
  }
  if (previous.isNormal && current.status === "abnormal") {
    return `moved from the normal range at ${fromLabel} to an abnormal pattern at ${toLabel}`;
  }
  if (previous.isNormal === false && current.isNormal) {
    return `improved from ${fromLabel} to ${toLabel} and reached the normal range`;
  }

  return `shifted from ${interpretationStateLabel(previous)} at ${fromLabel} to ${interpretationStateLabel(current)} at ${toLabel}`;
}

function compareVisitStep(previous, current, referenceRange, fromVisitLabel, toVisitLabel) {
  if (!previous || !current) {
    return "";
  }

  if (numericDelta(previous, current) === null) {
    return textualTransition(previous, current, fromVisitLabel, toVisitLabel);
  }

  const direction = deltaDirectionWord(previous, current, referenceRange, {
    fromVisitLabel,
    toVisitLabel,
  });
  const outcome = currentStatusOutcome(current, previous, referenceRange, toVisitLabel);

  if (direction.startsWith("showed no meaningful change")) {
    return `${direction} and ${outcome}`;
  }

  return `${direction} and ${outcome}`;
}

function sentenceCase(value) {
  const text = String(value || "").trim();
  if (!text) {
    return "";
  }
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function lowerLead(value) {
  const text = String(value || "").trim();
  if (!text) {
    return "";
  }
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function singleVisitNarrative(entry) {
  const visitText = visitLabelText(entry.visitLabel);

  if (entry.status === "within") {
    return `Within normal limits at ${visitText}.`;
  }
  if (entry.status === "below") {
    return `Below normal range at ${visitText}.`;
  }
  if (entry.status === "above") {
    return `Above normal range at ${visitText}.`;
  }
  if (entry.status === "abnormal") {
    return `Abnormal at ${visitText}.`;
  }
  return `Single available value at ${visitText}; complete interpretation awaits follow-up data.`;
}

function twoVisitNarrative(first, second, referenceRange) {
  return sentenceCase(
    compareVisitStep(first, second, referenceRange, first.visitLabel, second.visitLabel),
  ) + ".";
}

function completeSequenceNarrative(baseline, followUp, finalVisit, referenceRange) {
  const firstStep = compareVisitStep(
    baseline,
    followUp,
    referenceRange,
    "baseline",
    "follow_up_1",
  );
  const secondStep = compareVisitStep(
    followUp,
    finalVisit,
    referenceRange,
    "follow_up_1",
    "final",
  );
  return `${sentenceCase(firstStep)}, then ${lowerLead(secondStep)}.`;
}

function interpretVisitSequence(protocol, visitColumns, values, referenceRange) {
  const protocolVisitLabels = getProtocolVisitLabels(protocol);
  const classified = visitColumns.map((column, index) => ({
    visitLabel: column.visitLabel,
    valueText: values[index]?.valueText || "",
    ...classifyValueForInterpretation(values[index]?.valueText || "", referenceRange),
  }));
  const available = classified.filter((entry) => entry.status !== "missing");
  const baseline = classified.find((entry) => entry.visitLabel === "baseline");
  const followUp = classified.find((entry) => entry.visitLabel === "follow_up_1");
  const finalVisit = classified.find((entry) => entry.visitLabel === "final");
  const missingFollowUpMessage = missingFollowUpReviewMessage(protocol, followUp, finalVisit);

  if (!available.length) {
    return "";
  }

  if (
    protocolVisitLabels.length === 2 &&
    protocolVisitLabels.includes("baseline") &&
    protocolVisitLabels.includes("final")
  ) {
    if (baseline?.status !== "missing" && finalVisit?.status !== "missing") {
      return sentenceCase(
        compareVisitStep(baseline, finalVisit, referenceRange, "baseline", "final"),
      ) + ".";
    }

    if (available.length === 1) {
      return appendReviewMessage(singleVisitNarrative(available[0]), missingFollowUpMessage);
    }
  }

  if (available.length === 1) {
    return appendReviewMessage(singleVisitNarrative(available[0]), missingFollowUpMessage);
  }

  if (baseline && followUp && finalVisit && baseline.status !== "missing" && followUp.status !== "missing" && finalVisit.status !== "missing") {
    return completeSequenceNarrative(baseline, followUp, finalVisit, referenceRange);
  }

  if (available.length === 2) {
    const [first, second] = available;
    return appendReviewMessage(
      twoVisitNarrative(first, second, referenceRange),
      missingFollowUpMessage,
    );
  }

  return appendReviewMessage(
    "Value pattern needs confirmation from the available follow-up data.",
    missingFollowUpMessage,
  );
}

function buildProtocolAliasIndex(protocol) {
  const entries = [];

  for (const template of protocol.tests) {
    const names = [template.canonicalTestName, ...(template.aliases || [])];
    for (const alias of names) {
      entries.push({
        template,
        normalizedAlias: normalizeText(alias),
        normalizedSection: normalizeSection(template.section),
      });
    }
  }

  return entries;
}

function fuzzyScore(candidate, incoming) {
  if (!candidate || !incoming) {
    return 0;
  }

  if (candidate === incoming) {
    return 110;
  }

  if (candidate.includes(incoming) || incoming.includes(candidate)) {
    return 85;
  }

  const candidateTokens = new Set(candidate.split(" ").filter(Boolean));
  const incomingTokens = new Set(incoming.split(" ").filter(Boolean));
  const overlap = [...incomingTokens].filter((token) => candidateTokens.has(token));

  if (!overlap.length) {
    return 0;
  }

  return Math.round((overlap.length / Math.max(candidateTokens.size, incomingTokens.size)) * 70);
}

function mapRawResult(result, protocol, aliasEntries) {
  const rawName = normalizeText(result.manualCanonicalTestName || result.rawTestName);
  const rawSection = normalizeSection(result.section);
  let bestMatch = null;

  for (const entry of aliasEntries) {
    if (rawSection && entry.normalizedSection && rawSection !== entry.normalizedSection) {
      continue;
    }

    const score = fuzzyScore(entry.normalizedAlias, rawName);
    if (!bestMatch || score > bestMatch.score) {
      bestMatch = { template: entry.template, score };
    }
  }

  if (!bestMatch || bestMatch.score < 45) {
    return {
      ...result,
      canonicalTestName: result.manualCanonicalTestName || "",
      protocolTestTemplateId: "",
      isMapped: false,
      isVerified: Boolean(result.manualCanonicalTestName),
      numericValue: numericValueFromText(result.valueText),
      isAbnormal: false,
      abnormalFlag: "",
      unit: result.unit || "",
      referenceRangeRaw: result.referenceRangeRaw || "",
    };
  }

  const template = protocol.tests.find((item) => item.id === bestMatch.template.id);
  const unit = result.unit || template.unit;
  const referenceRangeRaw = result.referenceRangeRaw || template.referenceRange;
  const abnormality = inferAbnormality(result.valueText, template.referenceRange, template);

  return {
    ...result,
    canonicalTestName: template.canonicalTestName,
    protocolTestTemplateId: template.id,
    isMapped: true,
    isVerified: bestMatch.score >= 85 || Boolean(result.manualCanonicalTestName),
    numericValue: numericValueFromText(result.valueText),
    unit,
    referenceRangeRaw,
    section: template.section,
    rowOrder: template.rowOrder,
    isAbnormal: abnormality.isAbnormal,
    abnormalFlag: abnormality.abnormalFlag,
  };
}

function reportEventDate(report) {
  return report.reportedDate || report.collectedDate || report.registeredDate || null;
}

function fileNameTokens(fileName) {
  return String(fileName || "")
    .toLowerCase()
    .replace(/\.pdf$/i, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function hasParentheticalDuplicateSuffix(fileName) {
  return /\(\d+\)\s*(?:\.pdf)?$/i.test(String(fileName || "").trim());
}

function normalizedDuplicateFileStem(fileName) {
  const normalizedFileName = hasParentheticalDuplicateSuffix(fileName)
    ? String(fileName || "").replace(/\(\d+\)\s*(?=\.pdf$|$)/i, "")
    : fileName;

  return fileNameTokens(normalizedFileName)
    .filter((token) => !["copy", "duplicate", "scan", "scanned", "annotated", "attachment"].includes(token))
    .join(" ");
}

function hasDuplicateFileHint(fileName) {
  return (
    hasParentheticalDuplicateSuffix(fileName) ||
    fileNameTokens(fileName).some((token) =>
      ["copy", "duplicate", "scan", "scanned", "annotated", "attachment"].includes(token),
    )
  );
}

function extractFilenameHints(fileName) {
  const tokens = fileNameTokens(fileName);
  const hints = {
    baseline: 0,
    follow_up_1: 0,
    final: 0,
  };

  if (
    tokens.includes("bl") ||
    tokens.includes("baseline") ||
    tokens.includes("base") ||
    tokens.includes("initial")
  ) {
    hints.baseline += 50;
  }

  if (
    tokens.includes("first") ||
    tokens.includes("1st") ||
    tokens.includes("fu1") ||
    tokens.some((token) => token.includes("followup1")) ||
    tokens.some((token) => token.includes("firstfollow"))
  ) {
    hints.follow_up_1 += 50;
  }

  if (
    tokens.includes("final") ||
    tokens.includes("last") ||
    tokens.includes("ffu") ||
    tokens.includes("fu2") ||
    tokens.some((token) => token.includes("finalfollow"))
  ) {
    hints.final += 50;
  }

  return hints;
}

function extractRegNoHints(regNo) {
  const text = normalizeText(regNo);
  const hints = {
    baseline: 0,
    follow_up_1: 0,
    final: 0,
  };

  if (/\b(bl|b l|baseline)\b/.test(text)) {
    hints.baseline += 60;
  }

  if (/\b(first|1st|visit1|visit 1)\b/.test(text)) {
    hints.follow_up_1 += 60;
  }

  if (/\b(final|last)\b/.test(text)) {
    hints.final += 60;
  }

  return hints;
}

function similarityBetweenMappedResults(leftReport, rightReport) {
  const leftMap = new Map();
  const rightMap = new Map();

  for (const result of leftReport.testResults) {
    if (result.protocolTestTemplateId) {
      leftMap.set(result.protocolTestTemplateId, normalizeValueText(result.valueText));
    }
  }

  for (const result of rightReport.testResults) {
    if (result.protocolTestTemplateId) {
      rightMap.set(result.protocolTestTemplateId, normalizeValueText(result.valueText));
    }
  }

  if (!leftMap.size || !rightMap.size) {
    return 0;
  }

  const sharedKeys = [...leftMap.keys()].filter((key) => rightMap.has(key));
  if (!sharedKeys.length) {
    return 0;
  }

  const exactMatches = sharedKeys.filter((key) => leftMap.get(key) === rightMap.get(key)).length;
  const overlapRatio = sharedKeys.length / Math.max(leftMap.size, rightMap.size);
  const valueRatio = exactMatches / sharedKeys.length;

  return Math.round((overlapRatio * 50) + (valueRatio * 60));
}

function comparableResultMap(report) {
  const mappedResults = Array.isArray(report?.testResults)
    ? report.testResults
        .filter(
          (result) =>
            result?.protocolTestTemplateId && String(result.valueText || "").trim(),
        )
        .map((result) => [
          String(result.protocolTestTemplateId),
          normalizeValueText(result.valueText),
        ])
    : [];

  if (mappedResults.length) {
    return new Map(mappedResults);
  }

  const rawResults = Array.isArray(report?.rawResults)
    ? report.rawResults
        .filter((result) => String(result?.valueText || "").trim())
        .map((result) => [
          normalizeText(result?.manualCanonicalTestName || result?.rawTestName || ""),
          normalizeValueText(result?.valueText || ""),
        ])
        .filter(([key, value]) => key && value)
    : [];

  return new Map(rawResults);
}

function similarityBetweenComparableResults(leftReport, rightReport) {
  const leftMap = comparableResultMap(leftReport);
  const rightMap = comparableResultMap(rightReport);

  if (!leftMap.size || !rightMap.size) {
    return 0;
  }

  const sharedKeys = [...leftMap.keys()].filter((key) => rightMap.has(key));
  if (!sharedKeys.length) {
    return 0;
  }

  const exactMatches = sharedKeys.filter((key) => leftMap.get(key) === rightMap.get(key)).length;
  const overlapRatio = sharedKeys.length / Math.max(leftMap.size, rightMap.size);
  const valueRatio = exactMatches / sharedKeys.length;

  return Math.round((overlapRatio * 50) + (valueRatio * 60));
}

function normalizedSourceIdentity(report) {
  return String(report?.resolvedReportUrl || report?.sourceUrl || "")
    .trim()
    .toLowerCase();
}

function bestVisitHint(report) {
  const combined = {
    ...extractFilenameHints(report?.sourceFileName),
  };
  const regNoHints = extractRegNoHints(report?.regNo);
  for (const [label, score] of Object.entries(regNoHints)) {
    combined[label] = (combined[label] || 0) + score;
  }

  const winner = Object.entries(combined).sort((left, right) => right[1] - left[1])[0];
  return winner?.[1] ? winner[0] : "";
}

function mappedResultCount(report) {
  return (report?.testResults || []).filter(
    (entry) => entry.protocolTestTemplateId && String(entry.valueText || "").trim(),
  ).length;
}

function isUsableReport(report) {
  return mappedResultCount(report) > 0;
}

function extractionStateScore(report) {
  return {
    success: 3,
    partial: 2,
    failed: 1,
  }[report?.extractionState || ""] || 0;
}

function reportRetentionScore(report) {
  let score = 0;
  score += extractionStateScore(report) * 1000;
  score += Math.round(Number(report?.extractionConfidence || 0) * 100);
  score += mappedResultCount(report) * 12;

  if (!hasDuplicateFileHint(report?.sourceFileName)) {
    score += 140;
  }
  if ((report?.extractionMethods || []).includes("pdf_text")) {
    score += 60;
  }
  if ((report?.ocrFailedPageCount || 0) === 0) {
    score += 18;
  }
  if (report?.regNo) {
    score += 12;
  }
  if (reportEventDate(report)) {
    score += 12;
  }
  if (report?.patientName) {
    score += 10;
  }

  return score;
}

function isClearlyBetterParseable(candidateReport, siblingReport) {
  const candidateUsable = isUsableReport(candidateReport);
  const siblingUsable = isUsableReport(siblingReport);
  if (candidateUsable !== siblingUsable) {
    return candidateUsable;
  }

  const candidateStateScore = extractionStateScore(candidateReport);
  const siblingStateScore = extractionStateScore(siblingReport);
  const candidateMappedCount = mappedResultCount(candidateReport);
  const siblingMappedCount = mappedResultCount(siblingReport);
  const countGap = candidateMappedCount - siblingMappedCount;
  const confidenceGap =
    Number(candidateReport?.extractionConfidence || 0) -
    Number(siblingReport?.extractionConfidence || 0);
  const candidateHasPdfText = (candidateReport?.extractionMethods || []).includes("pdf_text");
  const siblingHasPdfText = (siblingReport?.extractionMethods || []).includes("pdf_text");
  const candidateHasCleanOcr = (candidateReport?.ocrFailedPageCount || 0) === 0;
  const siblingHasCleanOcr = (siblingReport?.ocrFailedPageCount || 0) === 0;
  const materialResultGap = Math.max(
    3,
    Math.ceil(Math.max(candidateMappedCount, siblingMappedCount, 1) * 0.2),
  );

  if (candidateStateScore - siblingStateScore >= 2) {
    return true;
  }

  if (countGap >= materialResultGap && candidateStateScore >= siblingStateScore) {
    return true;
  }

  if (
    candidateStateScore > siblingStateScore &&
    (countGap >= 2 || confidenceGap >= 0.18 || candidateHasPdfText !== siblingHasPdfText)
  ) {
    return true;
  }

  if (
    candidateStateScore > siblingStateScore &&
    candidateHasCleanOcr &&
    !siblingHasCleanOcr &&
    countGap >= 1
  ) {
    return true;
  }

  if (
    countGap >= 2 &&
    confidenceGap >= 0.2 &&
    candidateHasPdfText &&
    !siblingHasPdfText
  ) {
    return true;
  }

  return false;
}

function shouldPreferCurrentReport(currentReport, siblingReport) {
  const currentClearlyBetter = isClearlyBetterParseable(currentReport, siblingReport);
  const siblingClearlyBetter = isClearlyBetterParseable(siblingReport, currentReport);

  if (currentClearlyBetter !== siblingClearlyBetter) {
    return currentClearlyBetter;
  }

  const currentHasCopyHint = hasDuplicateFileHint(currentReport?.sourceFileName);
  const siblingHasCopyHint = hasDuplicateFileHint(siblingReport?.sourceFileName);
  if (currentHasCopyHint !== siblingHasCopyHint) {
    return !currentHasCopyHint;
  }

  const currentScore = reportRetentionScore(currentReport);
  const siblingScore = reportRetentionScore(siblingReport);
  if (currentScore !== siblingScore) {
    return currentScore > siblingScore;
  }

  return toDateValue(reportEventDate(currentReport)) >= toDateValue(reportEventDate(siblingReport));
}

function duplicateRejectionReason(omittedReport, keptReport) {
  const explicitCopy = hasDuplicateFileHint(omittedReport?.sourceFileName);
  const keptIsCopy = hasDuplicateFileHint(keptReport?.sourceFileName);
  const lowQualityCopy =
    ["partial", "failed"].includes(omittedReport?.extractionState || "") ||
    (omittedReport?.ocrFailedPageCount || 0) > 0;

  if (!explicitCopy && keptIsCopy && lowQualityCopy) {
    return "Rejected because this file is low-quality / non-parseable, and a better parseable duplicate was retained.";
  }
  if (explicitCopy && lowQualityCopy) {
    return "Rejected because this file is a duplicate and also low-quality / non-parseable.";
  }
  if (explicitCopy) {
    return "Rejected because this file is a duplicate copy; the original/preferred file was retained.";
  }
  if (reportRetentionScore(keptReport) > reportRetentionScore(omittedReport)) {
    return "Rejected because a better parseable version of the same report was retained.";
  }
  return "Rejected because this duplicate file was not needed in the final dataset.";
}

export function choosePreferredDuplicateReport(currentReport, siblingReport) {
  if (!currentReport || !siblingReport) {
    return {
      preferredReport: currentReport || siblingReport || null,
      omittedReport: null,
      rejectionReason: "",
    };
  }

  const preferredReport = shouldPreferCurrentReport(currentReport, siblingReport)
    ? currentReport
    : siblingReport;
  const omittedReport = preferredReport.id === currentReport.id ? siblingReport : currentReport;

  return {
    preferredReport,
    omittedReport,
    rejectionReason: duplicateRejectionReason(omittedReport, preferredReport),
  };
}

function classifyDuplicateOutcome(omittedReport, keptReport, score, evidence) {
  const filenameHints = extractFilenameHints(omittedReport?.sourceFileName);
  const explicitCopy = hasDuplicateFileHint(omittedReport?.sourceFileName);
  const lowQualityCopy =
    (omittedReport?.handwritingDetections?.length || 0) > 0 ||
    ["partial", "failed"].includes(omittedReport?.extractionState || "") ||
    (omittedReport?.ocrFailedPageCount || 0) > 0;
  const shouldOmit = score >= DUPLICATE_THRESHOLD || explicitCopy;

  let duplicateStatus = "duplicate_review";
  if (shouldOmit) {
    if (lowQualityCopy) {
      duplicateStatus = "extra_test_attachment";
    } else if (explicitCopy || filenameHints.final > 0) {
      duplicateStatus = "annotated_copy";
    } else {
      duplicateStatus = "duplicate_scan";
    }
  }

  return {
    duplicateStatus,
    shouldOmit,
    duplicateOfReportId: keptReport.id,
    duplicateScore: score,
    evidence,
    rejectionReason: duplicateRejectionReason(omittedReport, keptReport),
  };
}

function findRelatedReportForRejection(report, reports) {
  const ownStem = normalizedDuplicateFileStem(report?.sourceFileName);
  const ownVisitHint = bestVisitHint(report);
  let bestMatch = null;

  for (const sibling of reports) {
    if (!sibling || sibling.id === report.id) {
      continue;
    }

    let score = 0;

    if (ownStem && ownStem === normalizedDuplicateFileStem(sibling.sourceFileName)) {
      score += 150;
    }

    if (ownVisitHint && ownVisitHint === bestVisitHint(sibling)) {
      score += 18;
    }

    if (
      normalizeText(report.regNo) &&
      normalizeText(report.regNo) === normalizeText(sibling.regNo)
    ) {
      score += 28;
    }

    if (
      normalizeName(report.patientName) &&
      normalizeName(report.patientName) === normalizeName(sibling.patientName)
    ) {
      score += 20;
    }

    if (
      reportEventDate(report) &&
      formatDate(reportEventDate(report)) === formatDate(reportEventDate(sibling))
    ) {
      score += 18;
    }

    if (!bestMatch || score > bestMatch.score) {
      bestMatch = {
        score,
        sibling,
      };
    }
  }

  return bestMatch && bestMatch.score >= 140 ? bestMatch.sibling : null;
}

function unusableRejectionReason(report, relatedReport) {
  if (relatedReport && isUsableReport(relatedReport)) {
    if (hasDuplicateFileHint(report?.sourceFileName)) {
      return "Rejected because this file is a duplicate and also low-quality / non-parseable.";
    }
    return "Rejected because usable data could not be extracted, and a better parseable version of the same report was retained.";
  }

  if (relatedReport) {
    if (hasDuplicateFileHint(report?.sourceFileName)) {
      return "Rejected because this file is a duplicate and also low-quality / non-parseable.";
    }
    if ((report?.ocrFailedPageCount || 0) > 0) {
      return "Rejected because OCR failed and the file did not contribute usable data to the final dataset.";
    }
    return "Rejected because this is a low-quality scanned PDF/image and usable data could not be extracted.";
  }

  if ((report?.ocrFailedPageCount || 0) > 0) {
    return "Rejected because OCR failed and the file did not contribute usable data to the final dataset.";
  }

  return "Rejected because this is a low-quality scanned PDF/image and usable data could not be extracted.";
}

function detectDuplicateReport(report, siblings) {
  let bestMatch = null;

  for (const sibling of siblings) {
    if (sibling.id === report.id) {
      continue;
    }

    const sameRegNo = normalizeText(sibling.regNo) === normalizeText(report.regNo);
    const sameDate = formatDate(reportEventDate(sibling)) === formatDate(reportEventDate(report));
    const sameName = normalizeName(sibling.patientName) === normalizeName(report.patientName);
    const similarity = similarityBetweenMappedResults(report, sibling);
    const sameResolvedUrl =
      normalizedSourceIdentity(report) &&
      normalizedSourceIdentity(report) === normalizedSourceIdentity(sibling);
    const sameFileName =
      normalizeText(sibling.sourceFileName) === normalizeText(report.sourceFileName);
    const sameComparableFileName =
      normalizedDuplicateFileStem(report.sourceFileName) &&
      normalizedDuplicateFileStem(report.sourceFileName) === normalizedDuplicateFileStem(sibling.sourceFileName);
    const sameVisitHint =
      bestVisitHint(report) && bestVisitHint(report) === bestVisitHint(sibling);
    const duplicateLikeFileName = hasDuplicateFileHint(report.sourceFileName);

    let score = 0;
    const evidence = [];

    if (sameResolvedUrl) {
      score += 180;
      evidence.push("Same QR-resolved report source as an earlier import");
    }

    if (sameRegNo && report.regNo) {
      score += 45;
      evidence.push("Same registration number as an earlier report");
    }

    if (sameDate && reportEventDate(report)) {
      score += 35;
      evidence.push("Same reported/collected date as an earlier report");
    }

    if (sameName) {
      score += 20;
      evidence.push("Same normalized patient identity");
    }

    if (sameRegNo && sameDate) {
      score += 34;
      evidence.push("Same registration number and report date combination");
    }

    if (sameName && sameDate) {
      score += 18;
      evidence.push("Same patient identity and report date combination");
    }

    if (sameVisitHint) {
      score += 14;
      evidence.push("Same visit hint was inferred from filename / registration details");
    }

    if (sameFileName && report.sourceFileName) {
      score += 16;
      evidence.push("Same uploaded file name as an earlier report");
    }

    if (sameComparableFileName && duplicateLikeFileName) {
      score += 180;
      evidence.push("Filename matches an earlier upload after removing copy / duplicate markers");
    } else if (sameComparableFileName) {
      score += 60;
      evidence.push("Filename stem closely matches an earlier upload");
    }

    if (similarity >= 75) {
      score += similarity;
      evidence.push(`Result content similarity score ${similarity}`);
    }

    if (!bestMatch || score > bestMatch.score) {
      bestMatch = {
        score,
        sibling,
        similarity,
        evidence,
      };
    }
  }

  if (!bestMatch || bestMatch.score < DUPLICATE_REVIEW_THRESHOLD) {
    return null;
  }

  return {
    sibling: bestMatch.sibling,
    score: bestMatch.score,
    evidence: bestMatch.evidence,
    duplicateOfReportId: bestMatch.sibling.id,
  };
}

function namesLikelyMatch(leftReport, rightReport) {
  const leftName = normalizeName(leftReport?.normalizedName || leftReport?.patientName || "");
  const rightName = normalizeName(rightReport?.normalizedName || rightReport?.patientName || "");

  if (!leftName || !rightName) {
    return false;
  }

  if (leftName === rightName) {
    return true;
  }

  return leftName.includes(rightName) || rightName.includes(leftName);
}

function intakeDuplicateRejectionReason({ sameSource, sameRegNo, sameDate, sameVisitHint }) {
  if (sameSource) {
    return "Rejected because this report is already present in the current dataset and is a duplicate.";
  }

  if (sameRegNo && sameDate) {
    return "Rejected because the same visit/report has already been added earlier and this import is a duplicate.";
  }

  if (sameVisitHint) {
    return "Rejected because this QR-imported report is a duplicate of an existing report.";
  }

  return "Rejected because this report is already present in the current dataset and is a duplicate.";
}

export function detectExistingWorkspaceDuplicate(report, existingReports = []) {
  if (!report || !existingReports.length) {
    return null;
  }

  let bestMatch = null;

  for (const sibling of existingReports) {
    if (!sibling || sibling.id === report.id) {
      continue;
    }

    const sameProtocol =
      !report.protocolId ||
      !sibling.protocolId ||
      String(report.protocolId) === String(sibling.protocolId);
    if (!sameProtocol) {
      continue;
    }

    const sameSource =
      normalizedSourceIdentity(report) &&
      normalizedSourceIdentity(report) === normalizedSourceIdentity(sibling);
    const sameRegNo =
      normalizeText(report?.regNo) &&
      normalizeText(report?.regNo) === normalizeText(sibling?.regNo);
    const sameDate =
      reportEventDate(report) &&
      reportEventDate(sibling) &&
      formatDate(reportEventDate(report)) === formatDate(reportEventDate(sibling));
    const sameName = namesLikelyMatch(report, sibling);
    const sameVisitHint =
      bestVisitHint(report) && bestVisitHint(report) === bestVisitHint(sibling);
    const sameComparableFileName =
      normalizedDuplicateFileStem(report?.sourceFileName) &&
      normalizedDuplicateFileStem(report?.sourceFileName) ===
        normalizedDuplicateFileStem(sibling?.sourceFileName);
    const resultSimilarity = similarityBetweenComparableResults(report, sibling);

    let score = 0;
    const evidence = [];

    if (sameSource) {
      score += 240;
      evidence.push("Same QR/source report identity already exists in the workspace");
    }

    if (sameRegNo) {
      score += 60;
      evidence.push("Same registration number / UHID");
    }

    if (sameDate) {
      score += 52;
      evidence.push("Same report date");
    }

    if (sameName) {
      score += 30;
      evidence.push("Same patient identity");
    }

    if (sameVisitHint) {
      score += 20;
      evidence.push("Same inferred visit stage");
    }

    if (sameComparableFileName) {
      score += 24;
      evidence.push("Same comparable report filename stem");
    }

    if (sameRegNo && sameDate) {
      score += 60;
    }

    if (sameName && sameDate) {
      score += 28;
    }

    if (sameName && resultSimilarity >= 75) {
      score += resultSimilarity;
      evidence.push(`Same report values/content similarity score ${resultSimilarity}`);
    } else if (resultSimilarity >= 98) {
      score += resultSimilarity;
      evidence.push(`Very high report values/content similarity score ${resultSimilarity}`);
    }

    const isDuplicate =
      sameSource ||
      score >= DUPLICATE_THRESHOLD ||
      (sameRegNo && sameDate) ||
      (sameName && sameDate && sameVisitHint) ||
      resultSimilarity >= 98;

    if (!isDuplicate) {
      continue;
    }

    if (!bestMatch || score > bestMatch.score) {
      bestMatch = {
        sibling,
        score,
        evidence,
        sameSource,
        sameRegNo,
        sameDate,
        sameVisitHint,
        reason: intakeDuplicateRejectionReason({
          sameSource,
          sameRegNo,
          sameDate,
          sameVisitHint,
        }),
      };
    }
  }

  return bestMatch;
}

function buildVisitScores(report, position, totalReports, protocol) {
  const protocolVisitLabels = getProtocolVisitLabels(protocol);
  const scores = Object.fromEntries(protocolVisitLabels.map((label) => [label, 0]));

  const evidence = [];
  const filenameHints = extractFilenameHints(report.sourceFileName);
  const regNoHints = extractRegNoHints(report.regNo);

  for (const [label, value] of Object.entries(filenameHints)) {
    if (value && Object.hasOwn(scores, label)) {
      scores[label] += value;
      evidence.push(`Filename hint supports ${VISIT_LABEL_META[label].title} (+${value})`);
    }
  }

  for (const [label, value] of Object.entries(regNoHints)) {
    if (value && Object.hasOwn(scores, label)) {
      scores[label] += value;
      evidence.push(`Reg no hint supports ${VISIT_LABEL_META[label].title} (+${value})`);
    }
  }

  if (position === 0 && Object.hasOwn(scores, "baseline")) {
    scores.baseline += 36;
    evidence.push("Earliest report in chronology favors Baseline (+36)");
  }

  if (position === 1 && Object.hasOwn(scores, "follow_up_1")) {
    scores.follow_up_1 += 34;
    evidence.push("Second chronologic report favors 1st Follow-up (+34)");
  }

  if (position === totalReports - 1 && totalReports > 1 && Object.hasOwn(scores, "final")) {
    scores.final += 28;
    evidence.push("Latest chronologic report can represent Final Follow-up if other evidence agrees (+28)");
  }

  if (totalReports === 2 && position === 1 && Object.hasOwn(scores, "follow_up_1")) {
    scores.follow_up_1 += 10;
    evidence.push("With only two reports uploaded so far, the second report still leans toward 1st Follow-up (+10)");
  }

  if (
    totalReports >= 2 &&
    position === totalReports - 1 &&
    !Object.hasOwn(scores, "follow_up_1") &&
    Object.hasOwn(scores, "final")
  ) {
    scores.final += 14;
    evidence.push("Two-visit protocol chronology favors Final Follow-up for the latest report (+14)");
  }

  return { scores, evidence };
}

function bestVisitLabel(scores) {
  return Object.entries(scores).sort((left, right) => right[1] - left[1])[0]?.[0] || "baseline";
}

function blankVisitColumn(visitLabel) {
  return {
    id: `blank-${visitLabel}`,
    reportId: "",
    visitLabel,
    visitTitle: VISIT_LABEL_META[visitLabel]?.title || visitLabel,
    visitDate: "",
    sourceFileName: "",
  };
}

function comparisonVisitLabels(protocol, viewMode, visits, selectedVisitId = "") {
  const protocolVisitLabels = getProtocolVisitLabels(protocol);

  if (viewMode === "baseline-final") {
    return protocolVisitLabels.filter((visitLabel) => ["baseline", "final"].includes(visitLabel));
  }

  if (viewMode === "single-visit") {
    const selectedVisit = visits.find((visit) => visit.id === selectedVisitId);
    return [selectedVisit?.visitLabel || visits[0]?.visitLabel || protocolVisitLabels[0] || VISIT_LABELS[0]];
  }

  return protocolVisitLabels;
}

function selectVisitReport(reportCandidates, visits, visitLabel) {
  const candidates = reportCandidates
    .filter((report) => report.inferredVisitLabel === visitLabel)
    .map((report) => ({
      report,
      visit: visits.find((item) => item.reportId === report.id) || null,
    }))
    .sort((left, right) => {
      const leftManual = left.report.manualVisitLabel ? 1 : 0;
      const rightManual = right.report.manualVisitLabel ? 1 : 0;

      return (
        rightManual - leftManual ||
        (right.report.visitConfidence || 0) - (left.report.visitConfidence || 0) ||
        toDateValue(reportEventDate(right.report)) - toDateValue(reportEventDate(left.report))
      );
    });

  return candidates[0] || null;
}

function scorePossibleExistingPatient(report, patient) {
  const reportFirstName = firstName(report.patientName);
  const patientFirstName = firstName(patient.name);
  const reportNormalized = normalizeName(report.patientName);
  const patientNormalized = normalizeName(patient.name);
  const reportTokens = new Set(reportNormalized.split(" ").filter(Boolean));
  const patientTokens = new Set(patientNormalized.split(" ").filter(Boolean));
  const overlap = [...reportTokens].filter((token) => patientTokens.has(token)).length;
  const oneNameContainsOther =
    reportNormalized &&
    patientNormalized &&
    (reportNormalized.includes(patientNormalized) || patientNormalized.includes(reportNormalized));

  let score = 0;
  if (reportFirstName && patientFirstName && reportFirstName === patientFirstName) {
    score += 42;
  }

  if (overlap) {
    score += Math.min(20, overlap * 7);
  }

  if (
    reportFirstName &&
    patientFirstName &&
    reportFirstName === patientFirstName &&
    oneNameContainsOther
  ) {
    score += 16;
  }

  if (
    oneNameContainsOther &&
    (!reportFirstName || !patientFirstName || reportFirstName !== patientFirstName)
  ) {
    score += 16;
  }

  if (report.sex && patient.sex && report.sex === patient.sex) {
    score += 22;
  }

  if (Number.isFinite(report.age) && Number.isFinite(patient.age)) {
    const difference = Math.abs(report.age - patient.age);
    if (difference === 0) {
      score += 16;
    } else if (difference <= 1) {
      score += 12;
    } else if (difference <= 3) {
      score += 7;
    }
  }

  if (report.protocolId && patient.protocolId && report.protocolId === patient.protocolId) {
    score += 18;
  }

  return {
    score,
    likelySamePatient: score >= POSSIBLE_PATIENT_THRESHOLD,
  };
}

function assignPatients(reports, protocol) {
  const patients = [];
  const reportsWithPatients = [];

  for (const report of reports.sort((left, right) => toDateValue(reportEventDate(left)) - toDateValue(reportEventDate(right)))) {
    let bestCandidate = null;

    for (const patient of patients) {
      const similarity = scorePossibleExistingPatient(report, patient);
      if (!bestCandidate || similarity.score > bestCandidate.score) {
        bestCandidate = { patient, ...similarity };
      }
    }

    if (!bestCandidate || !bestCandidate.likelySamePatient) {
      const patientId = `patient-${patients.length + 1}`;
      const newPatient = {
        id: patientId,
        name: report.patientName,
        normalizedName: normalizeName(report.patientName),
        sex: report.sex || "",
        age: report.age || null,
        protocolId: protocol.id,
        reportIds: [report.id],
        aliases: [report.patientName],
      };
      patients.push(newPatient);
      reportsWithPatients.push({
        ...report,
        patientId,
        patientMatchScore: 100,
        patientLinkMessage: "New patient created from first compatible report.",
      });
      continue;
    }

    bestCandidate.patient.reportIds.push(report.id);
    if (!bestCandidate.patient.aliases.includes(report.patientName)) {
      bestCandidate.patient.aliases.push(report.patientName);
    }

    reportsWithPatients.push({
      ...report,
      patientId: bestCandidate.patient.id,
      patientMatchScore: bestCandidate.score,
      patientLinkMessage:
        bestCandidate.score < 90
          ? "Possible existing patient found. Auto-linked, but keep verification enabled."
          : "Strong patient match based on normalized identity, sex, age, and protocol.",
    });
  }

  return { patients, reportsWithPatients };
}

function evaluateExtractionQuality(report, protocol, testResults) {
  const mappedResults = testResults.filter(
    (entry) => entry.isMapped && String(entry.valueText || "").trim(),
  );
  const mappedTemplateIds = new Set(mappedResults.map((entry) => entry.protocolTestTemplateId));
  const mappedSections = new Set(mappedResults.map((entry) => entry.section).filter(Boolean));
  const headerSignals = [
    report.patientName,
    report.regNo,
    report.reportedDate || report.collectedDate || report.registeredDate,
    report.sex,
    Number.isFinite(report.age) ? String(report.age) : "",
  ].filter(Boolean).length;

  let confidence = 0;

  if (mappedResults.length >= 18) {
    confidence += 0.46;
  } else if (mappedResults.length >= 10) {
    confidence += 0.34;
  } else if (mappedResults.length >= 4) {
    confidence += 0.22;
  } else if (mappedResults.length > 0) {
    confidence += 0.12;
  }

  if (headerSignals >= 3) {
    confidence += 0.2;
  } else if (headerSignals >= 2) {
    confidence += 0.14;
  } else if (headerSignals >= 1) {
    confidence += 0.08;
  }

  if (mappedSections.size >= 3) {
    confidence += 0.16;
  } else if (mappedSections.size >= 2) {
    confidence += 0.1;
  } else if (mappedSections.size >= 1) {
    confidence += 0.05;
  }

  if ((report.ocrFailedPageCount || 0) === 0) {
    confidence += 0.08;
  }

  if ((report.extractionMethods || []).includes("pdf_text")) {
    confidence += 0.08;
  } else if ((report.extractionMethods || []).includes("ocr")) {
    confidence += 0.05;
  }

  if (report.fileNamePatientHint && !report.regNo) {
    confidence += 0.03;
  }

  confidence = Math.max(
    report.extractionConfidenceHint || 0.05,
    Math.min(0.99, confidence),
  );

  const missingTemplates = protocol.tests.filter((template) => !mappedTemplateIds.has(template.id));

  if (mappedResults.length >= 10 && confidence >= 0.68 && (headerSignals >= 1 || mappedSections.size >= 2)) {
    return {
      extractionState: "success",
      extractionConfidence: confidence,
      extractionMessage:
        report.extractionMessageHint ||
        "Extraction succeeded and the mapped values are ready for review.",
      extractionWarnings: report.extractionWarningsHint || [],
      manualEntryRecommended: false,
      missingTemplateNames: missingTemplates.map((template) => template.canonicalTestName),
    };
  }

  if (
    mappedResults.length > 0 ||
    headerSignals > 0 ||
    report.fileNamePatientHint ||
    (report.ocrFailedPageCount || 0) > 0
  ) {
    return {
      extractionState: "partial",
      extractionConfidence: confidence,
      extractionMessage:
        report.extractionMessageHint ||
        "This file appears to be a scanned or low-text report. OCR could only detect partial data. Please verify extracted values or enter missing values manually.",
      extractionWarnings: report.extractionWarningsHint || [],
      manualEntryRecommended: true,
      missingTemplateNames: missingTemplates.map((template) => template.canonicalTestName),
    };
  }

  return {
    extractionState: "failed",
    extractionConfidence: confidence,
    extractionMessage:
      report.extractionMessageHint ||
      "This upload did not produce reliable structured text. Please use the protocol-template manual entry fallback.",
    extractionWarnings: report.extractionWarningsHint || [
      "No reliable protocol rows were detected from the upload.",
    ],
    manualEntryRecommended: true,
    missingTemplateNames: missingTemplates.map((template) => template.canonicalTestName),
  };
}

function mapResultsAndFields(rawReport, protocol, aliasEntries) {
  const testResults = rawReport.rawResults.map((resultEntry, index) => {
    const mappedResult = mapRawResult(resultEntry, protocol, aliasEntries);

    return {
      id: `${rawReport.id}-result-${index + 1}`,
      patientId: "",
      visitId: "",
      reportId: rawReport.id,
      rawTestName: mappedResult.rawTestName,
      canonicalTestName: mappedResult.canonicalTestName,
      valueText: mappedResult.valueText || "",
      numericValue: mappedResult.numericValue,
      unit: mappedResult.unit || "",
      referenceRangeRaw: mappedResult.referenceRangeRaw || "",
      section: mappedResult.section || resultEntry.section || "",
      rowOrder: mappedResult.rowOrder || 999,
      isVerified: mappedResult.isVerified,
      isAbnormal: mappedResult.isAbnormal,
      abnormalFlag: mappedResult.abnormalFlag,
      protocolTestTemplateId: mappedResult.protocolTestTemplateId,
      isMapped: mappedResult.isMapped,
      manualCanonicalTestName: resultEntry.manualCanonicalTestName || "",
    };
  });

  const extractionQuality = evaluateExtractionQuality(rawReport, protocol, testResults);

  return {
    ...rawReport,
    normalizedName: normalizeName(rawReport.patientName),
    protocolCode: protocol.shortCode || protocol.id.toUpperCase(),
    testResults,
    unmappedTests: testResults.filter((entry) => !entry.isMapped),
    extractionState: extractionQuality.extractionState,
    extractionConfidence: extractionQuality.extractionConfidence,
    extractionMessage: extractionQuality.extractionMessage,
    extractionWarnings: extractionQuality.extractionWarnings,
    manualEntryRecommended: extractionQuality.manualEntryRecommended,
    missingTemplateNames: extractionQuality.missingTemplateNames,
  };
}

function enrichPatientReports(patient, reports, protocol) {
  const chronologic = [...reports].sort(
    (left, right) => toDateValue(reportEventDate(left)) - toDateValue(reportEventDate(right)),
  );
  const usableChronologic = chronologic.filter((report) => isUsableReport(report));

  const duplicateMap = new Map();
  const protocolVisitCount = getProtocolVisitLabels(protocol).length;
  const shouldDetectDuplicates = usableChronologic.length > protocolVisitCount;
  const exactChronologyVisitLabels = new Map();

  if (shouldDetectDuplicates) {
    for (let index = 0; index < usableChronologic.length; index += 1) {
      const report = usableChronologic[index];
      const priorReports = usableChronologic.slice(0, index).filter((item) => !duplicateMap.has(item.id));
      const duplicate = detectDuplicateReport(report, priorReports);
      if (duplicate) {
        const preferredReport = shouldPreferCurrentReport(report, duplicate.sibling)
          ? report
          : duplicate.sibling;
        const omittedReport = preferredReport.id === report.id ? duplicate.sibling : report;
        duplicateMap.set(
          omittedReport.id,
          classifyDuplicateOutcome(omittedReport, preferredReport, duplicate.score, duplicate.evidence),
        );
      }
    }
  }

  const nonDuplicates = usableChronologic.filter((report) => !duplicateMap.has(report.id));
  const protocolVisitLabels = getProtocolVisitLabels(protocol);
  const canUseExactChronologyAssignment =
    nonDuplicates.length === protocolVisitLabels.length &&
    nonDuplicates.every((report) => !report.manualVisitLabel);

  if (canUseExactChronologyAssignment) {
    nonDuplicates.forEach((report, index) => {
      const visitLabel = protocolVisitLabels[index];
      if (visitLabel) {
        exactChronologyVisitLabels.set(report.id, visitLabel);
      }
    });
  }

  const visits = [];
  const enrichedReports = [];

  for (const report of chronologic) {
    if (!isUsableReport(report)) {
      const relatedReport = findRelatedReportForRejection(
        report,
        chronologic.filter((item) => item.id !== report.id),
      );
      const qualityRejectedStatus =
        relatedReport && hasDuplicateFileHint(report?.sourceFileName)
          ? "extra_test_attachment"
          : "quality_rejected";
      enrichedReports.push({
        ...report,
        inferredVisitLabel: report.manualVisitLabel || bestVisitHint(report) || bestVisitHint(relatedReport) || "baseline",
        visitConfidence: 0,
        duplicateStatus: qualityRejectedStatus,
        duplicateOfReportId: relatedReport?.id || "",
        visitEvidence: ["No usable mapped report data was extracted from this file."],
        rejectionReason: unusableRejectionReason(report, relatedReport),
        contributesToDataset: false,
      });
      continue;
    }

    const duplicate = duplicateMap.get(report.id);
    if (duplicate) {
      const originalVisit = visits.find((visit) => visit.reportId === duplicate.duplicateOfReportId);
      const inheritedVisitLabel = originalVisit?.visitLabel || "baseline";
      const inheritedVisitDate =
        originalVisit?.visitDate ||
        reportEventDate(nonDuplicates.find((item) => item.id === duplicate.duplicateOfReportId));

      enrichedReports.push({
        ...report,
        inferredVisitLabel: inheritedVisitLabel,
        visitConfidence: 0.96,
        duplicateStatus: duplicate.duplicateStatus,
        duplicateOfReportId: duplicate.duplicateOfReportId,
        visitEvidence: duplicate.evidence,
        rejectionReason: duplicate.rejectionReason,
        contributesToDataset: false,
        notes: [report.notes, "Detected as a likely duplicate / annotated copy."].filter(Boolean).join(" "),
      });
      continue;
    }

    const nonDuplicatePosition = nonDuplicates.findIndex((item) => item.id === report.id);
    const visitScoring = buildVisitScores(report, nonDuplicatePosition, nonDuplicates.length, protocol);
    const inferredVisitLabel = bestVisitLabel(visitScoring.scores);
    const highestScore = visitScoring.scores[inferredVisitLabel] || 0;
    const secondScore = Object.values(visitScoring.scores)
      .sort((left, right) => right - left)[1] || 0;
    const isAmbiguous = highestScore - secondScore < 18;

    const finalVisitLabel =
      report.manualVisitLabel ||
      exactChronologyVisitLabels.get(report.id) ||
      inferredVisitLabel;
    const duplicateStatus =
      report.manualDuplicateStatus ||
      duplicate?.duplicateStatus ||
      (isAmbiguous ? "ambiguous_review" : "unique");

    const visitId = `visit-${patient.id}-${finalVisitLabel}-${visits.length + 1}`;
    const visitDate = reportEventDate(report);
    const visit = {
      id: visitId,
      patientId: patient.id,
      protocolId: protocol.id,
      reportId: report.id,
      visitLabel: finalVisitLabel,
      visitDate,
      sequenceOrder: VISIT_LABEL_META[finalVisitLabel]?.order || 99,
    };

    visits.push(visit);

    enrichedReports.push({
      ...report,
      inferredVisitLabel: finalVisitLabel,
      visitConfidence: report.manualVisitLabel ? 1 : Math.min(0.99, highestScore / 120),
      duplicateStatus,
      duplicateOfReportId: duplicate?.duplicateOfReportId || "",
      visitEvidence: [...visitScoring.evidence, ...(duplicate?.evidence || [])],
      visitId,
      rejectionReason: "",
      contributesToDataset: ELIGIBLE_REPORT_STATUSES.includes(duplicateStatus),
      notes:
        duplicate?.duplicateStatus === "duplicate_review"
          ? [report.notes, "Possible duplicate detected. Review before relying on this upload."].filter(Boolean).join(" ")
          : report.notes,
    });
  }

  return {
    patient: {
      ...patient,
      reportIds: chronologic.map((report) => report.id),
    },
    visits: visits.sort((left, right) => left.sequenceOrder - right.sequenceOrder),
    reports: enrichedReports,
  };
}

export function buildComparison(
  protocol,
  patient,
  reports,
  visits,
  viewMode,
  selectedVisitId = "",
  referenceRangeOverrides = {},
  highlightOverrides = {},
) {
  const eligibleReports = reports
    .filter(
      (report) =>
        ELIGIBLE_REPORT_STATUSES.includes(report.duplicateStatus) &&
        report.contributesToDataset !== false,
    )
    .sort((left, right) => {
      const leftVisit = visits.find((visit) => visit.reportId === left.id);
      const rightVisit = visits.find((visit) => visit.reportId === right.id);

      return (
        (leftVisit?.sequenceOrder || 99) - (rightVisit?.sequenceOrder || 99) ||
        toDateValue(reportEventDate(left)) - toDateValue(reportEventDate(right))
      );
    });
  const visitLabels = comparisonVisitLabels(protocol, viewMode, visits, selectedVisitId);
  const visitColumns = visitLabels.map((visitLabel) => {
    const candidate = selectVisitReport(eligibleReports, visits, visitLabel);
    if (!candidate) {
      return blankVisitColumn(visitLabel);
    }

    return {
      id: candidate.visit?.id || candidate.report.id,
      reportId: candidate.report.id,
      visitLabel,
      visitTitle: VISIT_LABEL_META[visitLabel]?.title || visitLabel,
      visitDate: candidate.visit?.visitDate || reportEventDate(candidate.report),
      sourceFileName: candidate.report.sourceFileName,
    };
  });

  const rows = protocol.tests
    .slice()
    .sort((left, right) => left.rowOrder - right.rowOrder)
    .map((template) => {
      const effectiveReferenceRange =
        referenceRangeOverrides?.[template.id] || template.referenceRange;
      const values = visitColumns.map((column) => {
        const supportsVisit =
          !Array.isArray(template.allowedVisitLabels) ||
          !template.allowedVisitLabels.length ||
          template.allowedVisitLabels.includes(column.visitLabel);
        if (!supportsVisit) {
          return {
            visitId: column.id,
            reportId: column.reportId,
            valueText: "",
            unit: template.unit,
            abnormalFlag: "",
            isAbnormal: false,
            highlightMode: "auto",
            isSupported: false,
          };
        }

        const report = eligibleReports.find((entry) => entry.id === column.reportId);
        const result = report?.testResults.find(
          (entry) => entry.protocolTestTemplateId === template.id,
        );
        const abnormality = inferAbnormality(
          result?.valueText || "",
          effectiveReferenceRange,
          template,
        );
        const resolvedHighlight = applyHighlightOverride(
          abnormality,
          highlightOverrides?.[highlightOverrideKey(column.visitLabel, template.id)] || "auto",
          result?.valueText || "",
        );

        return {
          visitId: column.id,
          reportId: column.reportId,
          valueText: result?.valueText || "",
          unit: result?.unit || template.unit,
          abnormalFlag: resolvedHighlight.abnormalFlag || result?.abnormalFlag || "",
          isAbnormal: Boolean(resolvedHighlight.isAbnormal),
          highlightMode: resolvedHighlight.highlightMode || "auto",
          isSupported: true,
        };
      });

      return {
        protocolTestTemplateId: template.id,
        section: template.section,
        testName: template.canonicalTestName,
        unit: template.unit,
        referenceRange: effectiveReferenceRange,
        rowOrder: template.rowOrder,
        interpretation: protocol.showInterpretation
          ? interpretVisitSequence(protocol, visitColumns, values, effectiveReferenceRange)
          : "",
        values,
      };
    });

  return {
    patient,
    protocol,
    visitColumns,
    rows,
  };
}

export function evaluateWorkspace(workspace, options = {}) {
  const protocol = getProtocolById(workspace.protocolId);
  const aliasEntries = buildProtocolAliasIndex(protocol);
  const mappedReports = workspace.reports.map((report) => mapResultsAndFields(report, protocol, aliasEntries));
  const { patients, reportsWithPatients } = assignPatients(mappedReports, protocol);

  const patientBundles = patients.map((patient) => {
    const patientReports = reportsWithPatients.filter((report) => report.patientId === patient.id);
    const enriched = enrichPatientReports(patient, patientReports, protocol);
    return {
      patient: enriched.patient,
      reports: enriched.reports,
      visits: enriched.visits,
    };
  });

  const finalizedBundles = patientBundles.map((bundle) => {
    const timelineComparison = buildComparison(
      protocol,
      bundle.patient,
      bundle.reports,
      bundle.visits,
      "timeline",
      "",
      workspace.referenceRangeOverrides?.[bundle.patient.id] || {},
      workspace.highlightOverrides?.[bundle.patient.id] || {},
    );
    const contributingReportIds = new Set(
      timelineComparison.visitColumns.map((column) => column.reportId).filter(Boolean),
    );

    return {
      ...bundle,
      visits: bundle.visits.filter((visit) => contributingReportIds.has(visit.reportId)),
      reports: bundle.reports.map((report) => {
        if (!report.contributesToDataset) {
          return report;
        }

        if (contributingReportIds.has(report.id)) {
          return report;
        }

        return {
          ...report,
          contributesToDataset: false,
          rejectionReason:
            report.rejectionReason ||
            "Rejected because this file did not contribute usable data to the final dataset.",
        };
      }),
    };
  });

  const firstPatientId = options.selectedPatientId || finalizedBundles[0]?.patient.id || "";
  const selectedBundle = finalizedBundles.find((bundle) => bundle.patient.id === firstPatientId) || finalizedBundles[0];
  const comparison = selectedBundle
      ? buildComparison(
          protocol,
          selectedBundle.patient,
          selectedBundle.reports,
          selectedBundle.visits,
          options.viewMode || "timeline",
          options.selectedVisitId || "",
          workspace.referenceRangeOverrides?.[selectedBundle.patient.id] || {},
          workspace.highlightOverrides?.[selectedBundle.patient.id] || {},
        )
    : buildBlankComparison(protocol, options.viewMode || "timeline");

  const reports = finalizedBundles.flatMap((bundle) => bundle.reports);
  const visits = finalizedBundles.flatMap((bundle) => bundle.visits);

  return {
    protocol,
    patients: finalizedBundles.map((bundle) => bundle.patient),
    patientBundles: finalizedBundles,
    reports,
    visits,
    comparison,
    selectedPatientId: selectedBundle?.patient.id || "",
  };
}

function buildBlankComparison(protocol, viewMode) {
  const protocolVisitLabels = getProtocolVisitLabels(protocol);
  const fullVisitColumns = protocolVisitLabels.map((visitLabel) => blankVisitColumn(visitLabel));

  const visitColumns =
    viewMode === "baseline-final"
      ? fullVisitColumns.filter((column) => ["baseline", "final"].includes(column.visitLabel))
      : viewMode === "single-visit"
        ? fullVisitColumns.slice(0, 1)
        : fullVisitColumns;

  const rows = protocol.tests
    .slice()
    .sort((left, right) => left.rowOrder - right.rowOrder)
    .map((template) => ({
      protocolTestTemplateId: template.id,
      section: template.section,
      testName: template.canonicalTestName,
      unit: template.unit,
      referenceRange: template.referenceRange,
      rowOrder: template.rowOrder,
      interpretation: "",
      values: visitColumns.map((column) => ({
        visitId: column.id,
        reportId: "",
        valueText: "",
        unit: template.unit,
        abnormalFlag: "",
        isAbnormal: false,
        highlightMode: "auto",
        isSupported:
          !Array.isArray(template.allowedVisitLabels) ||
          !template.allowedVisitLabels.length ||
          template.allowedVisitLabels.includes(column.visitLabel),
      })),
    }));

  return {
    patient: null,
    protocol,
    visitColumns,
    rows,
  };
}

export function buildSummaryModel(protocol, patient, reports, visits) {
  const protocolVisitLabels = getProtocolVisitLabels(protocol);
  const uniqueReports = reports.filter((report) => report.duplicateStatus === "unique");
  const eligibleReports = reports.filter((report) => ELIGIBLE_REPORT_STATUSES.includes(report.duplicateStatus));
  const eligibleReportIds = new Set(eligibleReports.map((report) => report.id));
  const warnings = reports.filter((report) =>
    ["ambiguous_review", "annotated_copy", "duplicate_scan", "extra_test_attachment", "duplicate_review"].includes(
      report.duplicateStatus,
    ) || report.manualEntryRecommended,
  );
  const occupiedVisitLabels = new Set(
    eligibleReports
      .map((report) => report.inferredVisitLabel)
      .filter(Boolean),
  );
  const firstVisitByLabel = new Map();
  for (const visit of [...visits].sort((left, right) => left.sequenceOrder - right.sequenceOrder)) {
    if (!eligibleReportIds.has(visit.reportId)) {
      continue;
    }
    if (!firstVisitByLabel.has(visit.visitLabel)) {
      firstVisitByLabel.set(visit.visitLabel, visit);
    }
  }
  const addOnTests = reports.flatMap((report) =>
    (report.handwritingDetections || []).map((item) => ({
      reportId: report.id,
      sourceFileName: report.sourceFileName,
      label: item,
    })),
  );

  return {
    patient,
    protocol,
    visitDates: protocolVisitLabels.map((visitLabel) => {
      const visit = firstVisitByLabel.get(visitLabel);
      return {
        label: VISIT_LABEL_META[visitLabel]?.title || visitLabel,
        date: visit ? formatDate(visit.visitDate) : "—",
        visitId: visit?.id || `blank-${visitLabel}`,
        isAvailable: Boolean(visit),
      };
    }),
    totals: {
      reports: reports.length,
      uniqueReports: uniqueReports.length,
      validReports: eligibleReports.length,
      filledVisitColumns: occupiedVisitLabels.size,
      totalVisitColumns: protocolVisitLabels.length,
      ambiguousReports: reports.filter((report) => report.duplicateStatus === "ambiguous_review").length,
      duplicateOmitted: reports.filter((report) => OMITTED_DUPLICATE_STATUSES.includes(report.duplicateStatus)).length,
      duplicateNeedsReview: reports.filter((report) => REVIEW_DUPLICATE_STATUSES.includes(report.duplicateStatus)).length,
      addOnFlags: addOnTests.length,
      mappedTests: eligibleReports.reduce(
        (total, report) => total + report.testResults.filter((entry) => entry.isMapped).length,
        0,
      ),
      unmappedTests: eligibleReports.reduce(
        (total, report) => total + report.testResults.filter((entry) => !entry.isMapped).length,
        0,
      ),
    },
    warnings,
    addOnTests,
  };
}

export function summarizeReport(report, protocol) {
  const mappedCount = report.testResults.filter((entry) => entry.isMapped).length;
  const abnormalCount = report.testResults.filter((entry) => entry.isAbnormal).length;
  const unmappedCount = report.testResults.filter((entry) => !entry.isMapped).length;

  return {
    reportId: report.id,
    sourceFileName: report.sourceFileName,
    patientName: report.patientName,
    reportDate: formatDateTime(reportEventDate(report)),
    visitLabel: VISIT_LABEL_META[report.inferredVisitLabel]?.title || report.inferredVisitLabel,
    visitConfidence: `${Math.round((report.visitConfidence || 0) * 100)}%`,
    duplicateStatus: report.duplicateStatus,
    extractionState: report.extractionState,
    mappedCount,
    abnormalCount,
    unmappedCount,
    protocolName: protocol.name,
  };
}

export function createBlankReport(protocolId) {
  const id = `report-${Date.now()}`;
  return {
    id,
    sourceFileName: `manual-report-${id}.json`,
    protocolId,
    patientName: "",
    normalizedName: "",
    age: null,
    sex: "",
    registeredDate: "",
    collectedDate: "",
    reportedDate: "",
    regNo: "",
    referredBy: "",
    notes: "Manual report created in verification workspace.",
    rawResults: [],
    handwritingDetections: [],
    manualVisitLabel: "",
    manualDuplicateStatus: "",
  };
}

export function createBlankResult(sectionName = "Haematology") {
  return {
    id: `raw-result-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    rawTestName: "",
    valueText: "",
    unit: "",
    referenceRangeRaw: "",
    section: sectionName,
    manualCanonicalTestName: "",
  };
}

export function availableVisitOptions(protocolOrId = "ra") {
  return getProtocolVisitLabels(protocolOrId).map((value) => ({
    value,
    label: VISIT_LABEL_META[value]?.title || value,
  }));
}

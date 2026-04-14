export type AppProtocolId = 'asthma' | 'ra' | 'nazla';
export type VisitSlot = 'baseline' | 'follow_up_1' | 'final';

type FieldConfig = {
  key: string;
  selectors: string[];
};

type ProtocolVisitConfig = Record<VisitSlot, FieldConfig[]>;
const MISSING_LAB_VALUE = '-';

export const vendorProtocolIds: Record<AppProtocolId, string> = {
  asthma: 'bronchial-asthma',
  ra: 'ra',
  nazla: 'nazla',
};

const asthmaFields: FieldConfig[] = [
  { key: 'hb', selectors: ['hemoglobin', 'hb'] },
  { key: 'ige', selectors: ['ige', 'immunoglobulin e', 'serum ige'] },
  { key: 'tlc', selectors: ['total leukocyte count', 'total leucocyte count', 'tlc'] },
  { key: 'dlc_n', selectors: ['neutrophils'] },
  { key: 'dlc_l', selectors: ['lymphocyte', 'lymphocytes'] },
  { key: 'dlc_e', selectors: ['eosinophils'] },
  { key: 'dlc_m', selectors: ['monocytes'] },
  { key: 'dlc_b', selectors: ['basophils'] },
  { key: 'esr_1', selectors: ['esr', 'erythrocyte sedimentation rate'] },
  { key: 'aec', selectors: ['absolute eosinophil count', 'aec'] },
  { key: 'bilirubin_total', selectors: ['serum bilirubin total', 'serum bilirubin', 'total bilirubin'] },
  { key: 'sgot', selectors: ['sgot ast', 'sgot', 'ast'] },
  { key: 'sgpt', selectors: ['sgpt alt', 'sgpt', 'alt'] },
  { key: 'alp', selectors: ['serum alkaline phosphatase', 'alkaline phosphatase', 'alp'] },
  { key: 'creatinine', selectors: ['serum creatinine', 'creatinine'] },
  { key: 'urea', selectors: ['serum urea', 'bun', 'blood urea nitrogen', 'urea'] },
  { key: 'urine_colour', selectors: ['urine colour', 'colour'] },
  { key: 'urine_transparency', selectors: ['transparency'] },
  { key: 'urine_specific_gravity', selectors: ['specific gravity'] },
  { key: 'urine_reaction', selectors: ['ph'] },
  { key: 'urine_albumin', selectors: ['urine protein albumin', 'protein albumin'] },
  { key: 'urine_sugar', selectors: ['urine sugar glucose', 'sugar glucose'] },
  { key: 'urine_rbc', selectors: ['urine rbc', 'r b c', 'rbc hpf'] },
  { key: 'urine_pus_cells', selectors: ['urine pus cells', 'pus cells'] },
  { key: 'urine_epithelial', selectors: ['epithelial cells', 'epithilial cells'] },
  { key: 'urine_crystals', selectors: ['crystals'] },
  { key: 'urine_cast', selectors: ['casts', 'cast'] },
  { key: 'urine_other', selectors: ['others', 'other'] },
];

const raBaselineFields: FieldConfig[] = [
  { key: 'hb', selectors: ['hemoglobin', 'hb'] },
  { key: 'tlc', selectors: ['total leukocyte count', 'total leucocyte count', 'tlc'] },
  { key: 'dlc_n', selectors: ['neutrophils'] },
  { key: 'dlc_l', selectors: ['lymphocyte', 'lymphocytes'] },
  { key: 'dlc_e', selectors: ['eosinophils'] },
  { key: 'dlc_m', selectors: ['monocytes'] },
  { key: 'dlc_b', selectors: ['basophils'] },
  { key: 'esr_1', selectors: ['esr', 'erythrocyte sedimentation rate'] },
  { key: 'bilirubin_total', selectors: ['serum bilirubin total', 'serum bilirubin', 'total bilirubin'] },
  { key: 'sgot', selectors: ['sgot ast', 'sgot', 'ast'] },
  { key: 'sgpt', selectors: ['sgpt alt', 'sgpt', 'alt'] },
  { key: 'alp', selectors: ['serum alkaline phosphatase', 'alkaline phosphatase', 'alp'] },
  { key: 'creatinine', selectors: ['serum creatinine', 'creatinine'] },
  { key: 'bun', selectors: ['bun', 'blood urea nitrogen', 'serum urea', 'urea'] },
  { key: 'uric_acid', selectors: ['serum uric acid', 'uric acid'] },
  { key: 'crp', selectors: ['crp', 'c reactive protein'] },
  { key: 'hba1c', selectors: ['hba1c', 'glycated hemoglobin', 'hemoglobin a1c'] },
  { key: 'anti_ccp', selectors: ['anti ccp accpa', 'accpa', 'anti ccp', 'anti ccp antibody'] },
  { key: 'ra_factor', selectors: ['rheumatoid factor', 'rf', 'ra quantitative'] },
];

const raFollowUpFields: FieldConfig[] = [
  { key: 'hb', selectors: ['hemoglobin', 'hb'] },
  { key: 'tlc', selectors: ['total leukocyte count', 'total leucocyte count', 'tlc'] },
  { key: 'dlc_n', selectors: ['neutrophils'] },
  { key: 'dlc_l', selectors: ['lymphocyte', 'lymphocytes'] },
  { key: 'dlc_e', selectors: ['eosinophils'] },
  { key: 'dlc_m', selectors: ['monocytes'] },
  { key: 'dlc_b', selectors: ['basophils'] },
  { key: 'esr_1', selectors: ['esr', 'erythrocyte sedimentation rate'] },
  { key: 'esr_2', selectors: ['esr 2nd hr', 'erythrocyte sedimentation rate 2nd hr', 'second hour esr'] },
  { key: 'bilirubin_total', selectors: ['serum bilirubin total', 'serum bilirubin', 'total bilirubin'] },
  { key: 'sgot', selectors: ['sgot ast', 'sgot', 'ast'] },
  { key: 'sgpt', selectors: ['sgpt alt', 'sgpt', 'alt'] },
  { key: 'alp', selectors: ['serum alkaline phosphatase', 'alkaline phosphatase', 'alp'] },
  { key: 'creatinine', selectors: ['serum creatinine', 'creatinine'] },
  { key: 'bun', selectors: ['bun', 'blood urea nitrogen', 'serum urea', 'urea'] },
  { key: 'uric_acid', selectors: ['serum uric acid', 'uric acid'] },
  { key: 'urine_routine', selectors: ['urine routine examination', 'urine routine'] },
  { key: 'urine_microscopic', selectors: ['urine microscopic examination', 'urine microscopic'] },
  { key: 'xray_joint', selectors: ['x ray affected joint ap lateral view', 'x ray joint', 'x ray affected joint'] },
];

const nazlaFields: FieldConfig[] = [
  { key: 'hb', selectors: ['hemoglobin', 'hb'] },
  { key: 'tlc', selectors: ['total leukocyte count', 'total leucocyte count', 'tlc'] },
  { key: 'dlc_n', selectors: ['neutrophils'] },
  { key: 'dlc_l', selectors: ['lymphocyte', 'lymphocytes'] },
  { key: 'dlc_e', selectors: ['eosinophils'] },
  { key: 'dlc_m', selectors: ['monocytes'] },
  { key: 'dlc_b', selectors: ['basophils'] },
  { key: 'esr_1', selectors: ['esr', 'erythrocyte sedimentation rate'] },
  { key: 'bilirubin_total', selectors: ['serum bilirubin total', 'serum bilirubin', 'total bilirubin'] },
  { key: 'sgot', selectors: ['sgot ast', 'sgot', 'ast'] },
  { key: 'sgpt', selectors: ['sgpt alt', 'sgpt', 'alt'] },
  { key: 'alp', selectors: ['serum alkaline phosphatase', 'alkaline phosphatase', 'alp'] },
  { key: 'creatinine', selectors: ['serum creatinine', 'creatinine'] },
  { key: 'bun', selectors: ['bun', 'blood urea nitrogen', 'serum urea', 'urea'] },
  { key: 'hba1c', selectors: ['hba1c', 'glycated hemoglobin', 'hemoglobin a1c'] },
  { key: 'urine_colour', selectors: ['urine colour', 'colour'] },
  { key: 'urine_transparency', selectors: ['transparency'] },
  { key: 'urine_specific_gravity', selectors: ['specific gravity'] },
  { key: 'urine_reaction', selectors: ['ph'] },
  { key: 'urine_albumin', selectors: ['urine protein albumin', 'protein albumin'] },
  { key: 'urine_sugar', selectors: ['urine sugar glucose', 'sugar glucose'] },
  { key: 'urine_rbc', selectors: ['urine rbc', 'r b c', 'rbc hpf'] },
  { key: 'urine_pus_cells', selectors: ['urine pus cells', 'pus cells'] },
  { key: 'urine_epithelial', selectors: ['epithelial cells', 'epithilial cells'] },
  { key: 'urine_crystals', selectors: ['crystals'] },
  { key: 'urine_cast', selectors: ['casts', 'cast'] },
  { key: 'urine_other', selectors: ['others', 'other'] },
];

export const protocolFieldMappings: Record<AppProtocolId, ProtocolVisitConfig> = {
  asthma: {
    baseline: asthmaFields,
    follow_up_1: asthmaFields,
    final: asthmaFields,
  },
  ra: {
    baseline: raBaselineFields,
    follow_up_1: raFollowUpFields,
    final: raFollowUpFields,
  },
  nazla: {
    baseline: nazlaFields,
    follow_up_1: nazlaFields,
    final: nazlaFields,
  },
};

export function normalizeLookupText(value: string) {
  return String(value || '')
    .toLowerCase()
    .replace(/[\(\)\[\]\.,:/\\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function mapReportResultsToVisitFields(
  protocolId: AppProtocolId,
  visitLabel: VisitSlot,
  rawResults: Array<{ manualCanonicalTestName?: string; rawTestName?: string; valueText?: string }>,
) {
  const fieldConfigs = protocolFieldMappings[protocolId]?.[visitLabel] || [];
  const indexedValues = new Map<string, string>();

  const getExactMatch = (selectors: string[]) =>
    selectors
      .map((selector) => indexedValues.get(normalizeLookupText(selector)))
      .find((value) => Boolean(String(value || '').trim()));

  const buildSummary = (entries: Array<[string, string | undefined]>) => {
    const presentEntries = entries.filter(([, value]) => {
      const trimmed = String(value || '').trim();
      return trimmed && trimmed !== MISSING_LAB_VALUE;
    });

    if (!presentEntries.length) {
      return MISSING_LAB_VALUE;
    }

    return presentEntries
      .map(([label, value]) => `${label} ${String(value).trim()}`)
      .join('; ');
  };

  for (const result of rawResults || []) {
    const names = [result.manualCanonicalTestName, result.rawTestName];
    for (const name of names) {
      const normalized = normalizeLookupText(String(name || ''));
      if (!normalized || indexedValues.has(normalized)) {
        continue;
      }
      indexedValues.set(normalized, String(result.valueText || '').trim());
    }
  }

  const mappedValues: Record<string, string> = {};
  for (const field of fieldConfigs) {
    mappedValues[field.key] = getExactMatch(field.selectors) || MISSING_LAB_VALUE;
  }

  if (protocolId === 'ra') {
    mappedValues.urine_routine = buildSummary([
      ['Colour', getExactMatch(['urine colour', 'colour'])],
      ['Transparency', getExactMatch(['transparency'])],
      ['SG', getExactMatch(['specific gravity'])],
      ['pH', getExactMatch(['ph'])],
      ['Protein', getExactMatch(['urine protein albumin', 'protein albumin'])],
      ['Sugar', getExactMatch(['urine sugar glucose', 'sugar glucose'])],
    ]);

    mappedValues.urine_microscopic = buildSummary([
      ['RBC', getExactMatch(['urine rbc', 'r b c', 'rbc hpf'])],
      ['Pus Cells', getExactMatch(['urine pus cells', 'pus cells'])],
      ['Epithelial Cells', getExactMatch(['epithelial cells', 'epithilial cells'])],
      ['Casts', getExactMatch(['casts', 'cast'])],
      ['Crystals', getExactMatch(['crystals'])],
      ['Bacteria', getExactMatch(['bacteria'])],
      ['Others', getExactMatch(['others', 'other'])],
    ]);
  }

  return mappedValues;
}

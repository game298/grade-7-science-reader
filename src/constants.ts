export const PROTOCOLS = {
  asthma: {
    id: 'asthma',
    name: 'Clinical Validation of Habb-e-Sadr in Zeequn Nafas (Bronchial Asthma)',
    code: 'ZN/BA/HS/CLNVAL/22-23',
    drug: 'Habb-e-Sadr',
    followUps: [2, 4, 6], // weeks
    inclusion: [
      "Males and females of 18-65 years",
      "Objective evidence for reversible airway obstruction (≥12% and ≥200 mL change in FEV1 and/or a 25% and 60 L/min change in PEFR) either spontaneously or after treatment",
      "Asthma for at least 3 months before enrolment",
      "Asthma Control Questionnaire Score > 1.5"
    ],
    exclusion: [
      "FEV1/FVC ratio < 50%",
      "Patient with co morbidities, Diabetes Mellitus, Hepatic and Renal Insufficiency",
      "Patient with other Respiratory Tract Infections, tuberculosis and malignancy.",
      "Patient with regular use of oral or systemic corticosteroids for conditions other than asthma.",
      "Pregnant and lactating mother",
      "Patient of Presence of chronic cough with expectoration for 2-3 months in each of 2 successive years.",
      "Tobacco smoking"
    ]
  },
  ra: {
    id: 'ra',
    name: 'Comparative Clinical Validation of Itrifal-e-Muqil Mullaiyan & Roghan e Babuna Qawi vs Habb-e-Suranjan & Roghan e Suranjan in Waja ul Mafasil (Rheumatoid Arthritis)',
    code: 'WF/RA/IMM/RBQ/HS/RS/CLNVAL/CCRUM/23-24',
    drug: 'Itrifal-e-Muqil Mullaiyan & Roghan e Babuna Qawi',
    followUps: [2, 4, 6, 8, 10, 12], // weeks
    inclusion: [
      "Patients of either sex in the age group of 18-60 years",
      "Patients fulfilling the ACR criteria for rheumatoid arthritis"
    ],
    exclusion: [
      "Severe cases of RA (Stage III & IV) & diagnosed cases of ankylosing spondylosis/ Gout",
      "Cases with systemic manifestation of Rheumatoid arthritis",
      "Abnormality in any investigation done at baseline (SGOT, SGPT, ALP, Sr Creatinine, B. Urea > 2½ times normal), GFR < 60",
      "Patient with High grade fever",
      "Disorders requiring long term treatment",
      "Patient is on treatment for any illness related to Endocrine & metabolic disorders",
      "Pregnancy and lactation.",
      "Drug addicts (Alcohol, drugs)"
    ]
  },
  nazla: {
    id: 'nazla',
    name: 'Clinical Validation of Lauq-e-Nazli in Nazla (Common Cold)',
    code: 'N/CC/LN/CLN/VLDN/2023-24',
    drug: 'Lauq-e-Nazli',
    followUps: [1], // weeks (7th day)
    inclusion: [
      "Patients of either sex in the age group of 18-65 years",
      "Patients of Nazla presenting symptoms: Sneezing, Nasal obstruction, Nasal discharge, Sore throat, Cough, Headache, Chilliness, Malaise"
    ],
    exclusion: [
      "Patients of acute or chronic lower respiratory tract infection like pneumonia, Bronchitis, Asthma and Bronchiectasis.",
      "Fever >100°F.",
      "History of hepatic, renal disorders, diabetes mellitus, hypertension, or any other ailment needing long term therapy.",
      "Known case of malignancy",
      "Known cases of any other acute illness.",
      "Pregnant and lactating women.",
      "History of Addiction (smoking, alcohol)."
    ]
  }
};

export const PROTOCOL_WORKFLOW_CONFIG = {
  asthma: {
    baselineLabel: 'Baseline',
    visitLabels: ['1st FU', '2nd FU', '3rd FU'],
    followUpIntervalsDays: [14, 28, 42],
    windowDays: 2,
    endOfTreatmentVisitIndex: 2,
    reminderEnabled: true,
    approvalRequired: true,
    patientReminderAllowed: true,
    languageSupport: ['en', 'hi'] as const,
  },
  ra: {
    baselineLabel: 'Baseline',
    visitLabels: ['1st FU', '2nd FU', '3rd FU', '4th FU', '5th FU', '6th FU / End of Treatment'],
    followUpIntervalsDays: [14, 28, 42, 56, 70, 84],
    windowDays: 2,
    endOfTreatmentVisitIndex: 5,
    reminderEnabled: true,
    approvalRequired: true,
    patientReminderAllowed: true,
    languageSupport: ['en', 'hi'] as const,
  },
  nazla: {
    baselineLabel: 'Baseline',
    visitLabels: ['1st FU / End of Treatment'],
    followUpIntervalsDays: [7],
    windowDays: 2,
    endOfTreatmentVisitIndex: 0,
    reminderEnabled: true,
    approvalRequired: true,
    patientReminderAllowed: true,
    languageSupport: ['en', 'hi'] as const,
  },
} as const;

export const NABZ_PARAMS = [
  { id: 1, name: "Miqdar-i-Inbisaat", a: "'Azim / Ghaliz", b: "Saghir / Raqeeq", c: "Motadil" },
  { id: 2, name: "Kaifiyat al-Qara", a: "Qawi", b: "Zayeef", c: "Motadil" },
  { id: 3, name: "Zamana-i-Harkat", a: "Saree", b: "Batee", c: "Motadil" },
  { id: 4, name: "Zamana-i-Sukun", a: "Mutawatir", b: "Mutafawit", c: "Motadil" },
  { id: 5, name: "Qiwam al-Alah", a: "Sulb", b: "Laiyin", c: "Motadil" },
  { id: 6, name: "Khala wa Imtila", a: "Mumtali", b: "Khali", c: "Motadil" },
  { id: 7, name: "Malmas", a: "Haar", b: "Barid", c: "Motadil" },
  { id: 8, name: "Istewa wa Ikhtilaf", a: "Mustawi", b: "Mukhtalif", c: "Motadil" },
  { id: 9, name: "Nizam wa Adam-i-Nizam", a: "Muntazim", b: "Ghair Muntazim", c: "" },
  { id: 10, name: "Wazan", a: "Jaiyid-al-Wazan", b: "Radi-al-wazan", c: "" }
];

export const ADVERSE_EVENTS = [
  "Nausea", "Vomiting", "Abdominal Discomfort/ Pain", "Anorexia", 
  "Heartburn", "Skin Rash/ Pruritus", "Malaise", "Dizziness"
];

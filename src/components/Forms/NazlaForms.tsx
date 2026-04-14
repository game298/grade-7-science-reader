import React, { useRef, useState } from 'react';
import { NABZ_PARAMS } from '../../constants';
import { usePatient } from '../../context/PatientContext';
import {
  BinaryChoiceLine,
  InlineOptionCheckGroup,
  ScreeningCriteriaTable,
  StatementCheckboxLine,
  getVacantFieldClass,
  getVacantSelectionClass,
  selectionInputClass,
  useVacantFieldStyling,
} from './SelectionControls';
import { InvestigationImportPanel, LabFieldInput } from './LabImportControls';

const STUDY_TITLE = 'Clinical Validation of Unani Pharmacopoeial Formulation Lauq-e-Nazli in Nazla (Common Cold)';
const PROTOCOL_NO = 'N/CC/LN/CLN/VLDN/2023-24';
const PAGE_CLASS =
  'a4-page bg-white p-8 shadow-sm border border-gray-200 text-sm font-serif text-black space-y-6';
const JCS_ITEMS = [
  'Sneezing',
  'Nasal obstruction',
  'Nasal discharge',
  'Sore throat',
  'Cough',
  'Headache',
  'Chilliness',
  'Malaise',
] as const;
const TEMPERAMENTS = [
  'Damwi (Sanguine)',
  'Balghami (Phlegmatic)',
  'Safrawi (Bilious)',
  'Sawdawi (Melancholic)',
];
const SYSTEMIC_SYSTEMS = [
  'Cardiovascular',
  'Respiratory',
  'Urogenital',
  'Nervous',
  'Endocrine',
  'Haemolymphatic',
  'Musculoskeletal',
];
const FOLLOW_UP_ADVERSE_EVENTS = [
  'Nausea',
  'Vomiting',
  'Abdominal Discomfort / Pain',
  'Anorexia',
  'Heartburn',
  'Skin Rash / Pruritus',
  'Malaise',
  'Headache',
  'Dizziness',
  'Any other adverse effect',
];
const DIARY_DAYS = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];

type ScoreMap = Record<string, number>;

type NazlaWorkflowContextValue = {
  baselineScores: ScoreMap;
  setBaselineScores: React.Dispatch<React.SetStateAction<ScoreMap>>;
  followupScores: ScoreMap;
  setFollowupScores: React.Dispatch<React.SetStateAction<ScoreMap>>;
};

const NazlaWorkflowContext = React.createContext<NazlaWorkflowContextValue | null>(null);

export function NazlaWorkflowProvider({ children }: { children: React.ReactNode }) {
  const [baselineScores, setBaselineScores] = useState<ScoreMap>({});
  const [followupScores, setFollowupScores] = useState<ScoreMap>({});

  return (
    <NazlaWorkflowContext.Provider
      value={{ baselineScores, setBaselineScores, followupScores, setFollowupScores }}
    >
      {children}
    </NazlaWorkflowContext.Provider>
  );
}

function useNazlaWorkflow() {
  const context = React.useContext(NazlaWorkflowContext);
  if (!context) {
    throw new Error('useNazlaWorkflow must be used within NazlaWorkflowProvider');
  }
  return context;
}

function PageShell({
  annexure,
  title,
  children,
}: {
  annexure?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className={PAGE_CLASS}>
      {annexure ? <div className="text-right font-bold">{annexure}</div> : null}
      <h1 className="text-center font-bold text-lg">CENTRAL COUNCIL FOR RESEARCH IN UNANI MEDICINE</h1>
      <h2 className="text-center font-bold uppercase">{title}</h2>
      <h3 className="text-center font-bold leading-snug">{STUDY_TITLE}</h3>
      <div className="text-center font-semibold">Protocol No: {PROTOCOL_NO} Version: 01</div>
      {children}
    </div>
  );
}

function SignatureRow({
  leftLabel = 'Name & Signature of the Investigator',
  rightLabel = 'Counter Signature of the Incharge',
}: {
  leftLabel?: string;
  rightLabel?: string;
}) {
  const { data, updateData } = usePatient();
  return (
    <div className="pt-10 grid grid-cols-2 gap-8">
      <div className="text-center">
        <input type="text" className="border-b border-black outline-none w-full h-12 mb-2 bg-transparent text-center" value={data.investigatorSignatureName} onChange={(event) => updateData('investigatorSignatureName', event.target.value)} />
        <div className="font-bold">{leftLabel}</div>
      </div>
      <div className="text-center">
        <input type="text" className="border-b border-black outline-none w-full h-12 mb-2 bg-transparent text-center" value={data.inchargeSignatureName} onChange={(event) => updateData('inchargeSignatureName', event.target.value)} />
        <div className="font-bold">{rightLabel}</div>
      </div>
    </div>
  );
}

function ScreeningHeader() {
  const { data, updateData } = usePatient();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Centre Name:</span>
          <input
            type="text"
            className={getVacantFieldClass(data.centreName, 'w-full')}
            value={data.centreName}
            onChange={(event) => updateData('centreName', event.target.value)}
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Reg. No.:</span>
          <input
            type="text"
            className={getVacantFieldClass(data.regNo, 'w-full')}
            value={data.regNo}
            onChange={(event) => updateData('regNo', event.target.value)}
          />
        </label>
      </div>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Date of Screening:</span>
        <input
          type="date"
          className={getVacantFieldClass(data.dateOfScreening, 'w-full')}
          value={data.dateOfScreening}
          onChange={(event) => updateData('dateOfScreening', event.target.value)}
        />
      </label>
    </div>
  );
}

function BaselineHeader() {
  const { data, updateData } = usePatient();

  return (
    <div className="grid grid-cols-2 gap-4">
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Centre&apos;s Name:</span>
        <input
          type="text"
          className="border-b border-black outline-none w-full"
          value={data.centreName}
          onChange={(event) => updateData('centreName', event.target.value)}
        />
      </label>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Reg. No.:</span>
        <input
          type="text"
          className="border-b border-black outline-none w-full"
          value={data.regNo}
          onChange={(event) => updateData('regNo', event.target.value)}
        />
      </label>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Date of Registration:</span>
        <input
          type="date"
          className="border-b border-black outline-none w-full"
          value={data.dateOfRegistration}
          onChange={(event) => updateData('dateOfRegistration', event.target.value)}
        />
      </label>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Date of Follow-up:</span>
        <input
          type="date"
          className="border-b border-black outline-none w-full"
          value={data.dateOfFollowUp}
          onChange={(event) => updateData('dateOfFollowUp', event.target.value)}
        />
      </label>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Date of starting Treatment:</span>
        <input
          type="date"
          className="border-b border-black outline-none w-full"
          value={data.dateOfStartingTreatment}
          onChange={(event) => updateData('dateOfStartingTreatment', event.target.value)}
        />
      </label>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Date of Completion:</span>
        <input
          type="date"
          className="border-b border-black outline-none w-full"
          value={data.dateOfCompletion}
          onChange={(event) => updateData('dateOfCompletion', event.target.value)}
        />
      </label>
    </div>
  );
}

function PatientDemographics() {
  const { data, updateData } = usePatient();

  return (
    <div className="space-y-4">
      <div className="font-bold">DEMOGRAPHIC DATA</div>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Patient&apos;s Name:</span>
        <input
          type="text"
          className="border-b border-black outline-none w-full"
          value={data.patientName}
          onChange={(event) => updateData('patientName', event.target.value)}
        />
      </label>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Father&apos;s/Guardian&apos;s/Husband&apos;s Name:</span>
        <input
          type="text"
          className="border-b border-black outline-none w-full"
          value={data.fatherName}
          onChange={(event) => updateData('fatherName', event.target.value)}
        />
      </label>
      <div className="grid grid-cols-3 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Age:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full text-center"
            value={data.age}
            onChange={(event) => updateData('age', event.target.value)}
          />
          <span>Years</span>
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Sex:</span>
          <select
            className="border-b border-black outline-none bg-transparent w-full"
            value={data.sex}
            onChange={(event) => updateData('sex', event.target.value)}
          >
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Transgender">Transgender</option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Contact No.:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.contactNo}
            onChange={(event) => updateData('contactNo', event.target.value)}
          />
        </label>
      </div>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Address:</span>
        <input
          type="text"
          className="border-b border-black outline-none w-full"
          value={data.address}
          onChange={(event) => updateData('address', event.target.value)}
        />
      </label>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Religion:</span>
          <input type="text" className="border-b border-black outline-none w-full" />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Nationality:</span>
          <input type="text" className="border-b border-black outline-none w-full" />
        </label>
        <div className="flex items-center gap-2">
          <span className="font-bold shrink-0">Marital Status:</span>
          <span>Married / Unmarried</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold shrink-0">Patient&apos;s Status:</span>
          <span>New / Known Case</span>
        </div>
      </div>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Duration of Disease:</span>
        <input type="text" className="border-b border-black outline-none w-full" />
      </label>
    </div>
  );
}

function MedicalHistorySection() {
  const line = <div className="border-b border-black min-h-6" />;

  return (
    <div className="space-y-4">
      <div className="font-bold">MEDICAL HISTORY</div>
      <div className="space-y-2">
        <div className="font-bold italic">Mawjuda Shikayat Ma&apos;Muddat (Present complaints with duration)</div>
        {line}
        {line}
      </div>
      <div className="space-y-2">
        <div className="font-bold italic">Rudad Marz Mawjuda (History of Present Illness)</div>
        {line}
        {line}
        {line}
      </div>
      <div className="space-y-2">
        <div className="font-bold italic">Rudad Marz Sabiqa (Past Medical History)</div>
        {line}
        {line}
        {line}
      </div>
      <div className="space-y-2">
        <div className="font-bold italic">Rudad Shakhsi (Personal History)</div>
        <div>Dietary Habit: Veg. / Non-veg. / Mixed / Fast Food / Spicy Food</div>
        <div>Appetite: Increased / Decreased / Normal</div>
        <div>Bowel Habits: i. Day / Night ii. Regular / Irregular</div>
        <div>iii. Altered Bowel Habits: Diarrhoea / Constipation / Diarrhoea alternating with Constipation</div>
        <div>Micturition: Day: ______ Night: ______</div>
        <div>Sleep: Sound / Disturbed</div>
        <div>Addiction: Smoking / Tobacco chewing / Betel chewing / Alcohol / Drug(s) / other</div>
      </div>
      <div className="space-y-2">
        <div className="font-bold italic">Rudad Khandani (Family History)</div>
        <div>Father / Mother / Brother(s): ____ / Sister(s): ____ / Wife / Husband / Son(s): ____ / Daughter(s): ____</div>
        <div>H/o any significant disease in the family: Yes / No</div>
      </div>
      <div className="space-y-2">
        <div className="font-bold italic">Rudad Samaji wa Mihni (Social & Occupational History)</div>
        <div>Socio-economic Status: Lower / Middle / Higher</div>
        <div>Home surroundings: Sanitary condition: hygienic / unhygienic / overcrowding / loneliness</div>
        <div>Occupation: Nature of Work: Sedentary / Moderate / Strenuous</div>
        <div>Level of Education: Uneducated / Literate; Qualification: ____________________</div>
      </div>
      <div className="space-y-2">
        <div className="font-bold italic">Rudad al-&apos;Ilaj (Treatment History)</div>
        <div>Treatment taken: Yes / No</div>
        <div>Type of Treatment: Allopathic / Ayurvedic / Homoeopathic / Unani / Other</div>
        <div>Drug(s) used: ____________________ Duration of Treatment: ______</div>
        <div>Response to Treatment: ____________________ Any Complication: ____________________</div>
      </div>
    </div>
  );
}

function GeneralPhysicalExam({ draftPrefix }: { draftPrefix: string }) {
  const { getDraftValue, setDraftValue } = usePatient();
  const draft = (field: string) => getDraftValue(`${draftPrefix}-${field}`);
  const setDraft = (field: string, value: string) => setDraftValue(`${draftPrefix}-${field}`, value);
  const splitSelections = (value: string) => value ? value.split('||').filter(Boolean) : [];
  const renderRecordedText = () => null;

  return (
    <div className="space-y-3">
      <div className="font-bold">GENERAL PHYSICAL EXAMINATION</div>
      <InlineOptionCheckGroup
        legend="General Appearance:"
        options={['Healthy', 'Well', 'Unwell', 'Ill']}
        value={draft('generalAppearance')}
        onChange={(nextValue) => setDraft('generalAppearance', nextValue as string)}
      />
      <InlineOptionCheckGroup
        legend="Built:"
        options={['Average', 'Short', 'Tall', 'Fat', 'Muscular', 'Thin', 'Asthenic']}
        value={draft('built')}
        onChange={(nextValue) => setDraft('built', nextValue as string)}
      />
      <InlineOptionCheckGroup
        legend="Nutritional Status:"
        options={['Good', 'Average', 'Poor (malnourished)']}
        value={draft('nutritionalStatus')}
        onChange={(nextValue) => setDraft('nutritionalStatus', nextValue as string)}
      />
      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-wrap items-center gap-2">
          <span>Blood Pressure:</span>
          <input type="text" aria-label="Blood Pressure" className="border-b border-black outline-none w-32" value={draft('bloodPressure')} onChange={(event) => setDraft('bloodPressure', event.target.value)} />
          <span>mmHg</span>
          {renderRecordedText(draft('bloodPressure'), value => `${value} mmHg`)}
        </label>
        <label className="flex flex-wrap items-center gap-2">
          <span>Pulse Rate:</span>
          <input type="text" aria-label="Pulse Rate" className="border-b border-black outline-none w-28" value={draft('pulseRate')} onChange={(event) => setDraft('pulseRate', event.target.value)} />
          <span>BPM</span>
          {renderRecordedText(draft('pulseRate'), value => `${value} BPM`)}
        </label>
        <label className="flex flex-wrap items-center gap-2">
          <span>Respiratory Rate:</span>
          <input type="text" aria-label="Respiratory Rate" className="border-b border-black outline-none w-28" value={draft('respiratoryRate')} onChange={(event) => setDraft('respiratoryRate', event.target.value)} />
          <span>/m</span>
          {renderRecordedText(draft('respiratoryRate'), value => `${value} /m`)}
        </label>
        <label className="flex flex-wrap items-center gap-2">
          <span>Temperature:</span>
          <input type="text" aria-label="Temperature" className="border-b border-black outline-none w-28" value={draft('temperature')} onChange={(event) => setDraft('temperature', event.target.value)} />
          <span>°F</span>
          {renderRecordedText(draft('temperature'), value => `${value} °F`)}
        </label>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-wrap items-center gap-2">
          <span>Jugular Venous Pressure (JVP):</span>
          <input type="text" aria-label="Jugular Venous Pressure" className="border-b border-black outline-none w-full" value={draft('jugularVenousPressure')} onChange={(event) => setDraft('jugularVenousPressure', event.target.value)} />
          {renderRecordedText(draft('jugularVenousPressure'))}
        </label>
        <label className="flex flex-wrap items-center gap-2">
          <span>Pedal Oedema:</span>
          <input type="text" aria-label="Pedal Oedema" className="border-b border-black outline-none w-full" value={draft('pedalOedema')} onChange={(event) => setDraft('pedalOedema', event.target.value)} />
          {renderRecordedText(draft('pedalOedema'))}
        </label>
      </div>
      <InlineOptionCheckGroup
        legend="Finger nails:"
        options={['Normal', 'Dystrophic', 'Clubbing']}
        value={draft('fingernails')}
        onChange={(nextValue) => setDraft('fingernails', nextValue as string)}
      />
      <InlineOptionCheckGroup
        legend="Skin:"
        options={['Pallor', 'Cyanosis', 'Icterus', 'Pigmentation', 'Purpura', 'Rashes', 'Nodules']}
        value={splitSelections(draft('skinFindings'))}
        onChange={(nextValue) => setDraft('skinFindings', (nextValue as string[]).join('||'))}
        multiple
      />
      <label className="flex flex-wrap items-center gap-2">
        <span>Lymph Nodes:</span>
        <input type="text" aria-label="Lymph Nodes" className="border-b border-black outline-none w-full" value={draft('lymphNodes')} onChange={(event) => setDraft('lymphNodes', event.target.value)} />
        {renderRecordedText(draft('lymphNodes'))}
      </label>
      <label className="flex flex-wrap items-center gap-2">
        <span>Any other specific finding:</span>
        <input type="text" aria-label="Any other specific finding" className="border-b border-black outline-none w-full" value={draft('otherSpecificFinding')} onChange={(event) => setDraft('otherSpecificFinding', event.target.value)} />
        {renderRecordedText(draft('otherSpecificFinding'))}
      </label>
    </div>
  );
}

function PulseTable({ columnLabel }: { columnLabel: string }) {
  const [selectedValues, setSelectedValues] = useState<Record<string, string>>({});

  return (
    <div className="space-y-2">
      <div className="font-bold">EXAMINATION OF NABZ (PULSE) (Please record the characteristics present)</div>
      <table className="w-full border-collapse border border-black text-center">
        <thead>
          <tr>
            <th className="border border-black p-2" rowSpan={2}>
              S. No.
            </th>
            <th className="border border-black p-2 text-left" rowSpan={2}>
              Adilla al-Nabz
            </th>
            <th className="border border-black p-2" colSpan={3}>
              Characters
            </th>
            <th className="border border-black p-2" rowSpan={2}>
              {columnLabel}
            </th>
          </tr>
          <tr>
            <th className="border border-black p-2">A</th>
            <th className="border border-black p-2">B</th>
            <th className="border border-black p-2">C</th>
          </tr>
        </thead>
        <tbody>
          {NABZ_PARAMS.map((param) => (
            <tr key={param.id}>
              <td className="border border-black p-2">{param.id}</td>
              <td className="border border-black p-2 text-left">{param.name}</td>
              {[param.a, param.b, param.c].map((value) => {
                const checked = selectedValues[String(param.id)] === value;
                return (
                  <td key={`${param.id}-${value}`} className="border border-black p-0">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedValues((current) => ({
                          ...current,
                          [String(param.id)]: current[String(param.id)] === value ? '' : value,
                        }))
                      }
                      className={`flex min-h-[44px] w-full items-center gap-2 px-2 py-2 text-left ${checked ? 'bg-gray-100 font-semibold' : ''}`}
                    >
                      <span className="inline-flex h-4 w-4 items-center justify-center border border-black text-[11px] leading-none">
                        {checked ? '✓' : ''}
                      </span>
                      <span>{value}</span>
                    </button>
                  </td>
                );
              })}
              <td className="border border-black p-2 font-semibold">{selectedValues[String(param.id)] || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MizajSelectionTable({ columnLabel }: { columnLabel: string }) {
  const [selected, setSelected] = useState('');

  return (
    <div className="space-y-2">
      <div className="font-bold">ASSESSMENT OF MIZAJ (TEMPERAMENT)</div>
      <table className="w-full border-collapse border border-black">
        <thead>
          <tr>
            <th className="border border-black p-2 text-left">Mizaj (Temperament)</th>
            <th className="border border-black p-2">{columnLabel}</th>
          </tr>
        </thead>
        <tbody>
          {TEMPERAMENTS.map((temperament) => (
            <tr key={temperament}>
              <td className="border border-black p-2">{temperament}</td>
              <td className="border border-black p-2 text-center">
                <input
                  type="radio"
                  name={`nazla-mizaj-${columnLabel}`}
                  className={selectionInputClass}
                  checked={selected === temperament}
                  onChange={() => setSelected(temperament)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="italic text-center">(The chart for assessment of Mizaj (Temperament) is attached as Annexure-V)</div>
    </div>
  );
}

function SystemicExaminationTable() {
  return (
    <div className="space-y-2">
      <div className="font-bold">SYSTEMIC EXAMINATION</div>
      <table className="w-full border-collapse border border-black">
        <thead>
          <tr>
            <th className="border border-black p-2 text-left">Body System</th>
            <th className="border border-black p-2">Finding</th>
            <th className="border border-black p-2">Normal</th>
            <th className="border border-black p-2">Abnormal</th>
            <th className="border border-black p-2 text-left">Comments (if abnormal, give brief description)</th>
          </tr>
        </thead>
        <tbody>
          {SYSTEMIC_SYSTEMS.map((system) => (
            <tr key={system}>
              <td className="border border-black p-2">{system}</td>
              <td className="border border-black p-2"><input type="text" className="w-full outline-none" /></td>
              <td className="border border-black p-2 text-center"><input type="radio" name={`system-${system}`} className={selectionInputClass} /></td>
              <td className="border border-black p-2 text-center"><input type="radio" name={`system-${system}`} className={selectionInputClass} /></td>
              <td className="border border-black p-2"><input type="text" className="w-full outline-none" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function JacksonColdScale({
  title,
  scores,
  setScores,
}: {
  title?: string;
  scores: ScoreMap;
  setScores: React.Dispatch<React.SetStateAction<ScoreMap>>;
}) {
  const total = JCS_ITEMS.reduce((sum, item) => sum + (scores[item] ?? 0), 0);

  return (
    <div className="space-y-2">
      <div className="font-bold">CLINICAL ASSESSMENT</div>
      {title ? <div>{title}</div> : null}
      <div>The clinical assessment will be done on the basis of Jackson Cold Scale (JCS).</div>
      <table className="w-full border-collapse border border-black text-center">
        <thead>
          <tr>
            <th className="border border-black p-2">Sr. No.</th>
            <th className="border border-black p-2 text-left">Clinical Features</th>
            <th className="border border-black p-2" colSpan={4}>Scoring</th>
            <th className="border border-black p-2">Score</th>
          </tr>
          <tr>
            <th className="border border-black p-2" />
            <th className="border border-black p-2" />
            <th className="border border-black p-2">None</th>
            <th className="border border-black p-2">Mild</th>
            <th className="border border-black p-2">Moderate</th>
            <th className="border border-black p-2">Severe</th>
            <th className="border border-black p-2" />
          </tr>
        </thead>
        <tbody>
          {JCS_ITEMS.map((item, index) => (
            <tr key={item}>
              <td className="border border-black p-2">{index + 1}</td>
              <td className="border border-black p-2 text-left">{item}</td>
              {[0, 1, 2, 3].map((value) => (
                <td key={`${item}-${value}`} className="border border-black p-2">
                  <label className="inline-flex items-center gap-2">
                    <span>{value}</span>
                    <input
                      type="radio"
                      name={`jcs-${title || 'baseline'}-${item}`}
                      className={selectionInputClass}
                      checked={scores[item] === value}
                      onChange={() =>
                        setScores((current) => ({
                          ...current,
                          [item]: value,
                        }))
                      }
                    />
                  </label>
                </td>
              ))}
              <td className="border border-black p-2 font-bold">{scores[item] ?? '-'}</td>
            </tr>
          ))}
          <tr>
            <td className="border border-black p-2 font-bold" colSpan={6}>Grand Total</td>
            <td className="border border-black p-2 font-bold">{total}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function LaboratoryInvestigationsTable({ columnLabel }: { columnLabel: string }) {
  const sections = [
    {
      group: '1. Haemogram',
      items: [
        ['hb', 'Hb (g/dL)'],
        ['tlc', 'TLC/mm3'],
        ['dlc_n', 'N (%)'],
        ['dlc_l', 'L (%)'],
        ['dlc_e', 'E (%)'],
        ['dlc_m', 'M (%)'],
        ['dlc_b', 'B (%)'],
        ['esr_1', 'ESR 1st hr.'],
        ['esr_2', 'ESR 2nd hr.'],
      ],
    },
    {
      group: '2. LFTs',
      items: [
        ['bilirubin_total', 'S. Bilirubin (mg/dL)'],
        ['sgot', 'SGOT (U/L)'],
        ['sgpt', 'SGPT (U/L)'],
        ['alp', 'S. ALP (U/L)'],
      ],
    },
    {
      group: '3. KFTs',
      items: [
        ['creatinine', 'S. Creatinine (mg/dL)'],
        ['bun', 'BUN (mg/dL)'],
      ],
    },
    {
      group: '4. HbA1c',
      items: [['hba1c', 'HbA1c']],
    },
    {
      group: '5. Urine Examination',
      items: [
        ['urine_colour', 'Routine - Colour'],
        ['urine_transparency', 'Routine - Transparency'],
        ['urine_deposit', 'Routine - Deposit'],
        ['urine_specific_gravity', 'Routine - Specific gravity'],
        ['urine_reaction', 'Chemical - Reaction'],
        ['urine_albumin', 'Chemical - Albumin'],
        ['urine_phosphate', 'Chemical - Phosphate'],
        ['urine_sugar', 'Chemical - Sugar'],
        ['urine_rbc', 'Microscopic - RBC'],
        ['urine_pus_cells', 'Microscopic - Pus cell'],
        ['urine_epithelial', 'Microscopic - Epithelial Cell'],
        ['urine_crystals', 'Microscopic - Crystals'],
        ['urine_cast', 'Microscopic - Cast'],
        ['urine_other', 'Microscopic - Other'],
      ],
    },
  ];
  const visitLabel = columnLabel.toLowerCase().includes('end of treatment') ? 'final' : 'baseline';

  return (
    <div className="space-y-2">
      <div className="font-bold">LABORATORY INVESTIGATIONS</div>
      <div>(Please record the findings of the investigations in concerned column)</div>
      <InvestigationImportPanel protocolId="nazla" visitLabel={visitLabel} />
      <table className="w-full border-collapse border border-black text-sm">
        <thead>
          <tr>
            <th className="border border-black p-2">S. No.</th>
            <th className="border border-black p-2 text-left">Laboratory Investigations</th>
            <th className="border border-black p-2">{columnLabel}</th>
          </tr>
        </thead>
        <tbody>
          {sections.map((section) =>
            section.items.map(([fieldKey, item], index) => (
              <tr key={`${section.group}-${item}`}>
                {index === 0 ? (
                  <td className="border border-black p-2 align-top" rowSpan={section.items.length}>
                    {section.group}
                  </td>
                ) : null}
                <td className="border border-black p-2">{item}</td>
                <td className="border border-black p-2">
                  <LabFieldInput protocolId="nazla" visitLabel={visitLabel} fieldKey={fieldKey} className="w-full outline-none text-center" />
                </td>
              </tr>
            )),
          )}
        </tbody>
      </table>
    </div>
  );
}

function DrugDispensedSection() {
  const { data, updateData } = usePatient();

  return (
    <div className="space-y-4">
      <div className="font-bold">Drug dispensed</div>
      <table className="w-full border-collapse border border-black">
        <thead>
          <tr>
            <th className="border border-black p-2">Drug</th>
            <th className="border border-black p-2">Dosage form</th>
            <th className="border border-black p-2">Dose &amp; Frequency</th>
            <th className="border border-black p-2">Route</th>
            <th className="border border-black p-2">Quantity of medicine given</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-black p-2">Lauq-e-Nazli</td>
            <td className="border border-black p-2 text-center">Semi solid</td>
            <td className="border border-black p-2 text-center">5 gm Twice Daily</td>
            <td className="border border-black p-2 text-center">Oral</td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
          </tr>
        </tbody>
      </table>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Date of Next follow up:</span>
        <input
          type="date"
          className="border-b border-black outline-none w-full"
          value={data.dateOfFollowUp}
          onChange={(event) => updateData('dateOfFollowUp', event.target.value)}
        />
      </label>
    </div>
  );
}

function FollowUpHeader() {
  const { data, updateData } = usePatient();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Centre&apos;s Name:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.centreName}
            onChange={(event) => updateData('centreName', event.target.value)}
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Reg. No.:</span>
          <input
            type="text"
            className="border-b border-black outline-none w-full"
            value={data.regNo}
            onChange={(event) => updateData('regNo', event.target.value)}
          />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Date of Follow-up:</span>
          <input
            type="date"
            className="border-b border-black outline-none w-full"
            value={data.dateOfFollowUp}
            onChange={(event) => updateData('dateOfFollowUp', event.target.value)}
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Date of last visit:</span>
          <input
            type="date"
            className="border-b border-black outline-none w-full"
            value={data.dateOfLastVisit}
            onChange={(event) => updateData('dateOfLastVisit', event.target.value)}
          />
        </label>
      </div>
      <label className="flex items-center gap-2">
        <span className="font-bold shrink-0">Patient&apos;s Name:</span>
        <input
          type="text"
          className="border-b border-black outline-none w-full"
          value={data.patientName}
          onChange={(event) => updateData('patientName', event.target.value)}
        />
      </label>
    </div>
  );
}

function ComplianceSection() {
  const [missedDoses, setMissedDoses] = useState<'YES' | 'NO' | ''>('');
  const [overallCompliance, setOverallCompliance] = useState('');

  return (
    <div className="space-y-3">
      <div className="font-bold">Compliance</div>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Quantity of medicine given:</span>
          <input type="text" className="border-b border-black outline-none w-full" />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Quantity of medicine returned:</span>
          <input type="text" className="border-b border-black outline-none w-full" />
        </label>
      </div>
      <BinaryChoiceLine
        label="Were any doses missed?"
        name="nazla-missed-doses"
        value={missedDoses}
        onChange={setMissedDoses}
      />
      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">If yes, how many:</span>
          <input type="text" className="border-b border-black outline-none w-full" />
        </label>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Reasons for missed doses:</span>
          <input type="text" className="border-b border-black outline-none w-full" />
        </label>
      </div>
      <div className="space-y-2">
        <div className="font-bold">Overall compliance:</div>
        <div className="flex flex-wrap gap-4">
          {['1. Excellent', '2. Good', '3. Poor'].map((option) => (
            <label key={option} className="flex items-center gap-2">
              <input
                type="radio"
                name="nazla-overall-compliance"
                className={selectionInputClass}
                checked={overallCompliance === option}
                onChange={() => setOverallCompliance(option)}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

function FollowUpAdverseEventsSection() {
  const [selections, setSelections] = useState<Record<string, 'YES' | 'NO' | ''>>({});

  return (
    <div className="space-y-2">
      <div className="font-bold">Adverse events</div>
      <div>Whether the patient experienced any of the following:</div>
      <table className="w-full border-collapse border border-black">
        <thead>
          <tr>
            <th className="border border-black p-2 text-left">Event</th>
            <th className="border border-black p-2">Yes</th>
            <th className="border border-black p-2">No</th>
          </tr>
        </thead>
        <tbody>
          {FOLLOW_UP_ADVERSE_EVENTS.map((event) => (
            <tr key={event}>
              <td className="border border-black p-2">{event}</td>
              <td className="border border-black p-2 text-center">
                <input
                  type="radio"
                  name={`ae-${event}`}
                  className={selectionInputClass}
                  checked={selections[event] === 'YES'}
                  onChange={() => setSelections((current) => ({ ...current, [event]: 'YES' }))}
                />
              </td>
              <td className="border border-black p-2 text-center">
                <input
                  type="radio"
                  name={`ae-${event}`}
                  className={selectionInputClass}
                  checked={selections[event] === 'NO'}
                  onChange={() => setSelections((current) => ({ ...current, [event]: 'NO' }))}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ResultCategory({ label, checked }: { label: string; checked: boolean }) {
  return (
    <label className="flex items-center gap-2">
      <input type="radio" name="nazla-result-category" className={selectionInputClass} checked={checked} readOnly />
      <span>{label}</span>
    </label>
  );
}

export function NazlaScreeningForm() {
  const { data, updateData } = usePatient();
  const [inclusionSelections, setInclusionSelections] = useState<Record<number, 'YES' | 'NO' | ''>>({});
  const [exclusionSelections, setExclusionSelections] = useState<Record<number, 'YES' | 'NO' | ''>>({});
  const [participationChoice, setParticipationChoice] = useState<'YES' | 'NO' | ''>('');
  const [objectivesExplained, setObjectivesExplained] = useState(false);
  const [pisProvided, setPisProvided] = useState(false);
  const [eligibilityConfirmed, setEligibilityConfirmed] = useState(false);
  const [screeningFields, setScreeningFields] = useState({
    education: '',
    occupation: '',
    relativePhone: '',
    income: '',
    email: '',
  });

  const inclusion = [
    'Patients of either sex in the age group of 18-65 years',
    'Patients of Nazla presenting any of the following signs and symptoms: Sneezing, Nasal obstruction, Nasal discharge, Sore throat, Cough, Headache, Chilliness, Malaise',
  ];
  const exclusion = [
    'Patients of acute or chronic lower respiratory tract infection like pneumonia, Bronchitis, Asthma and Bronchiectasis.',
    'Fever >100°F.',
    'History of hepatic, renal disorders, diabetes mellitus, hypertension, or any other ailment needing long term therapy.',
    'Known case of malignancy',
    'Known cases of any other acute illness.',
    'Pregnant and lactating women.',
    'History of Addiction (smoking, alcohol).',
  ];

  return (
    <PageShell annexure="Annexure-I" title="Screening Form">
      <ScreeningHeader />
      <table className="w-full border-collapse border border-black">
        <tbody>
          <tr>
            <td className="border border-black p-2">
              <span className="font-bold">Name:</span>{' '}
              <input
                type="text"
                className={getVacantFieldClass(data.patientName, 'w-full')}
                value={data.patientName}
                onChange={(event) => updateData('patientName', event.target.value)}
              />
            </td>
            <td className="border border-black p-2">
              <span className="font-bold">Age/Sex:</span>{' '}
              <input
                type="text"
                className={getVacantFieldClass(data.age, 'w-16 text-center')}
                value={data.age}
                onChange={(event) => updateData('age', event.target.value)}
              />{' '}
              /{' '}
              <select
                className={getVacantSelectionClass(data.sex)}
                value={data.sex}
                onChange={(event) => updateData('sex', event.target.value)}
              >
                <option value="">-</option>
                <option value="Male">M</option>
                <option value="Female">F</option>
                <option value="Transgender">T</option>
              </select>
            </td>
            <td className="border border-black p-2">M/S: Single / Married / Divorced</td>
          </tr>
          <tr>
            <td className="border border-black p-2">EDU: <input type="text" className={getVacantFieldClass(screeningFields.education, 'w-full')} value={screeningFields.education} onChange={(event) => setScreeningFields((current) => ({ ...current, education: event.target.value }))} /></td>
            <td className="border border-black p-2">OCC: <input type="text" className={getVacantFieldClass(screeningFields.occupation, 'w-full')} value={screeningFields.occupation} onChange={(event) => setScreeningFields((current) => ({ ...current, occupation: event.target.value }))} /></td>
            <td className="border border-black p-2">
              Phone: <input type="text" className={getVacantFieldClass(data.contactNo, 'w-full')} value={data.contactNo} onChange={(event) => updateData('contactNo', event.target.value)} />
            </td>
          </tr>
          <tr>
            <td className="border border-black p-2">Phone(relative): <input type="text" className={getVacantFieldClass(screeningFields.relativePhone, 'w-full')} value={screeningFields.relativePhone} onChange={(event) => setScreeningFields((current) => ({ ...current, relativePhone: event.target.value }))} /></td>
            <td className="border border-black p-2">Income: <input type="text" className={getVacantFieldClass(screeningFields.income, 'w-full')} value={screeningFields.income} onChange={(event) => setScreeningFields((current) => ({ ...current, income: event.target.value }))} /></td>
            <td className="border border-black p-2">E mail: <input type="text" className={getVacantFieldClass(screeningFields.email, 'w-full')} value={screeningFields.email} onChange={(event) => setScreeningFields((current) => ({ ...current, email: event.target.value }))} /></td>
          </tr>
          <tr>
            <td className="border border-black p-2">Nature of Work: Sedentary / Moderate / Strenuous</td>
            <td className="border border-black p-2" colSpan={2}>Socio-economic Status: Lower / Middle / Higher</td>
          </tr>
          <tr>
            <td className="border border-black p-2" colSpan={3}>
              Address:{' '}
              <input
                type="text"
                className={getVacantFieldClass(data.address, 'w-full')}
                value={data.address}
                onChange={(event) => updateData('address', event.target.value)}
              />
            </td>
          </tr>
        </tbody>
      </table>
      <ScreeningCriteriaTable
        criteria={inclusion}
        namePrefix="nazla-inclusion"
        prompt="A response of 'No' disqualifies the patient from the study"
        selections={inclusionSelections}
        onSelectionChange={(index, value) => setInclusionSelections((current) => ({ ...current, [index]: value }))}
      />
      <ScreeningCriteriaTable
        criteria={exclusion}
        namePrefix="nazla-exclusion"
        prompt="A response of 'Yes' disqualifies the patient from the study"
        selections={exclusionSelections}
        onSelectionChange={(index, value) => setExclusionSelections((current) => ({ ...current, [index]: value }))}
      />
      <div className="space-y-4">
        <BinaryChoiceLine
          label="Patient willing to participate into the study."
          name="nazla-participation-choice"
          value={participationChoice}
          onChange={setParticipationChoice}
        />
        <StatementCheckboxLine
          checked={objectivesExplained}
          onChange={() => setObjectivesExplained((value) => !value)}
          text="Pt explained about the objectives, risk, benefits, common adverse event of the drug of the trial."
        />
        <StatementCheckboxLine
          checked={pisProvided}
          onChange={() => setPisProvided((value) => !value)}
          text="Pt has been provided with a copy of PIS & ICF in a language which he/she is comfortable for patient to read, write & understand."
        />
        <StatementCheckboxLine
          checked={eligibilityConfirmed}
          onChange={() => setEligibilityConfirmed((value) => !value)}
          text="Patient met all the inclusion criteria and did not meet any of the exclusion criteria."
        />
        <div className="pl-7">
          Patient was called-up to come for Registration on date{' '}
          <input
            type="date"
            className="border-b border-black outline-none"
            value={data.dateOfRegistration}
            onChange={(event) => updateData('dateOfRegistration', event.target.value)}
          />
        </div>
      </div>
      <SignatureRow rightLabel="Counter Signature of the In-charge" />
    </PageShell>
  );
}

export function NazlaBaselineForm() {
  const { baselineScores, setBaselineScores } = useNazlaWorkflow();

  return (
    <PageShell annexure="Annexure-II" title="Case Record Form (Baseline)">
      <BaselineHeader />
      <PatientDemographics />
      <MedicalHistorySection />
      <GeneralPhysicalExam draftPrefix="nazla-baseline" />
      <PulseTable columnLabel="At Baseline" />
      <MizajSelectionTable columnLabel="At Baseline" />
      <SystemicExaminationTable />
      <JacksonColdScale scores={baselineScores} setScores={setBaselineScores} />
      <LaboratoryInvestigationsTable columnLabel="At Baseline" />
      <DrugDispensedSection />
      <SignatureRow />
    </PageShell>
  );
}

export function NazlaFollowUpForm() {
  const { followupScores, setFollowupScores } = useNazlaWorkflow();

  return (
    <PageShell title="1st Follow-Up Sheet (7th Day) End of Treatment">
      <FollowUpHeader />
      <ComplianceSection />
      <FollowUpAdverseEventsSection />
      <GeneralPhysicalExam draftPrefix="nazla-followup-1" />
      <PulseTable columnLabel="End of treatment" />
      <MizajSelectionTable columnLabel="End of treatment" />
      <JacksonColdScale title="End of treatment" scores={followupScores} setScores={setFollowupScores} />
      <LaboratoryInvestigationsTable columnLabel="At End of Treatment" />
      <SignatureRow />
    </PageShell>
  );
}

export function NazlaGlobalEvaluation() {
  const [pgart, setPgart] = useState('');
  const [igart, setIgart] = useState('');
  const [completedStudy, setCompletedStudy] = useState<'YES' | 'NO' | ''>('');

  return (
    <PageShell title="Global Evaluation">
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="font-bold">Patient Global Assessment of Response to Therapy (PGART):</div>
          <div className="flex flex-wrap gap-6">
            {['Poor', 'Satisfactory', 'Good', 'Excellent'].map((option) => (
              <label key={option} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="nazla-pgart"
                  className={selectionInputClass}
                  checked={pgart === option}
                  onChange={() => setPgart(option)}
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <div className="font-bold">Investigator Global Assessment of Response to Therapy (IGART):</div>
          <div className="flex flex-wrap gap-6">
            {['Not Effective', 'Effective', 'Very Effective'].map((option) => (
              <label key={option} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="nazla-igart"
                  className={selectionInputClass}
                  checked={igart === option}
                  onChange={() => setIgart(option)}
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </div>
        <BinaryChoiceLine
          label="Patient completed study:"
          name="nazla-completed-study"
          value={completedStudy}
          onChange={setCompletedStudy}
        />
        <div className="space-y-2">
          <div className="font-bold">If No, Reason for drop out / Discontinuation:</div>
          <div>1. Poor Compliance</div>
          <div>2. Lost to Follow-up</div>
          <div>3. Adverse event</div>
          <div>4. Abnormal Laboratory parameter</div>
          <div>5. Poor efficacy</div>
          <div>6. Concurrent illness</div>
          <div>7. Any other reason: Give details: <input type="text" className="border-b border-black outline-none w-96" /></div>
          <div className="border-b border-black min-h-6" />
          <div className="border-b border-black min-h-6" />
        </div>
      </div>
      <SignatureRow />
    </PageShell>
  );
}

export function NazlaAdverseEvents() {
  return (
    <PageShell title="Adverse Events">
      <div className="space-y-4">
        {[
          'Abdominal Discomfort',
          'Nausea',
          'Vomiting',
          'Dizziness',
          'Skin Rash',
          'Malaise',
          'Any other adverse effect',
        ].map((item) => (
          <div key={item} className="space-y-1">
            <div className="font-bold">{item}:</div>
            <div className="border-b border-black min-h-8" />
          </div>
        ))}
      </div>
    </PageShell>
  );
}

export function NazlaSummaryDataSheet() {
  const { data, updateData } = usePatient();
  const [sideEffects, setSideEffects] = useState<'YES' | 'NO' | ''>('');
  const [clinicalAbnormalities, setClinicalAbnormalities] = useState<'YES' | 'NO' | ''>('');
  const [labAbnormalities, setLabAbnormalities] = useState<'YES' | 'NO' | ''>('');
  const [otherMedication, setOtherMedication] = useState<'YES' | 'NO' | ''>('');
  const [impression, setImpression] = useState('');

  return (
    <PageShell title="Summary Data Sheet">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">Centre:</span>
            <input type="text" className="border-b border-black outline-none w-full" value={data.centreName} onChange={(event) => updateData('centreName', event.target.value)} />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">S. No.:</span>
            <input type="text" className="border-b border-black outline-none w-full" value={data.sNo} onChange={(event) => updateData('sNo', event.target.value)} />
          </label>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">Subject ID:</span>
            <input type="text" className="border-b border-black outline-none w-full" value={data.sNo} onChange={(event) => updateData('sNo', event.target.value)} />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">Age:</span>
            <input type="text" className="border-b border-black outline-none w-full" value={data.age} onChange={(event) => updateData('age', event.target.value)} />
            <span>Years</span>
          </label>
          <div className="flex items-center gap-2">
            <span className="font-bold shrink-0">Gender:</span>
            <span>{data.sex === 'Male' ? 'M' : 'F'}</span>
          </div>
        </div>
        <label className="flex items-center gap-2">
          <span className="font-bold shrink-0">Date of start of Treatment:</span>
          <input
            type="date"
            className="border-b border-black outline-none w-full"
            value={data.dateOfStartingTreatment}
            onChange={(event) => updateData('dateOfStartingTreatment', event.target.value)}
          />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">Date of completion of treatment:</span>
            <input
              type="date"
              className="border-b border-black outline-none w-full"
              value={data.dateOfCompletion}
              onChange={(event) => updateData('dateOfCompletion', event.target.value)}
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">Quantity of Study Drug consumed:</span>
            <input type="text" className="border-b border-black outline-none w-full" />
          </label>
        </div>
        <BinaryChoiceLine label="Side-effects observed:" name="nazla-side-effects" value={sideEffects} onChange={setSideEffects} />
        <div>If yes, details: <input type="text" className="border-b border-black outline-none w-full" /></div>
        <BinaryChoiceLine label="Abnormalities detected on Clinical Examination:" name="nazla-clinical-abnormalities" value={clinicalAbnormalities} onChange={setClinicalAbnormalities} />
        <div>If yes, details: <input type="text" className="border-b border-black outline-none w-full" /></div>
        <BinaryChoiceLine label="Abnormalities detected on Laboratory Investigations:" name="nazla-lab-abnormalities" value={labAbnormalities} onChange={setLabAbnormalities} />
        <div>If yes, details: <input type="text" className="border-b border-black outline-none w-full" /></div>
        <BinaryChoiceLine label="Other medication given:" name="nazla-other-medication" value={otherMedication} onChange={setOtherMedication} />
        <div>If yes, details: <input type="text" className="border-b border-black outline-none w-full" /></div>
        <div className="space-y-2">
          <div className="font-bold">Overall impression of the Investigator about the drug:</div>
          <div className="flex flex-wrap gap-6">
            {['Safe', 'Doubtful', 'Unsafe'].map((option) => (
              <label key={option} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="nazla-impression"
                  className={selectionInputClass}
                  checked={impression === option}
                  onChange={() => setImpression(option)}
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
      <SignatureRow />
    </PageShell>
  );
}

export function NazlaAssessmentOfResult() {
  const { data, updateData } = usePatient();
  const { baselineScores, followupScores } = useNazlaWorkflow();

  const baselineTotal = JCS_ITEMS.reduce((sum, item) => sum + (baselineScores[item] ?? 0), 0);
  const followupTotal = JCS_ITEMS.reduce((sum, item) => sum + (followupScores[item] ?? 0), 0);
  const reduction = baselineTotal - followupTotal;
  const efficacy = baselineTotal > 0 ? Math.max(0, (reduction / baselineTotal) * 100) : 0;
  const roundedEfficacy = Number(efficacy.toFixed(2));
  let result = 'Not Relieved (<25%)';
  if (roundedEfficacy === 100) {
    result = 'Complete Relieved';
  } else if (roundedEfficacy >= 75) {
    result = 'Relieved (75-100%)';
  } else if (roundedEfficacy >= 50) {
    result = 'Relieved (50-74%)';
  } else if (roundedEfficacy >= 25) {
    result = 'Partial Relieved (25-49%)';
  }

  return (
    <PageShell title="Assessment of Results">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">S. No.:</span>
            <input type="text" className="border-b border-black outline-none w-full" value={data.sNo} onChange={(event) => updateData('sNo', event.target.value)} />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">Reg. No.:</span>
            <input type="text" className="border-b border-black outline-none w-full" value={data.regNo} onChange={(event) => updateData('regNo', event.target.value)} />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">Date of Registration:</span>
            <input type="date" className="border-b border-black outline-none w-full" value={data.dateOfRegistration} onChange={(event) => updateData('dateOfRegistration', event.target.value)} />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-bold shrink-0">Date of Completion:</span>
            <input type="date" className="border-b border-black outline-none w-full" value={data.dateOfCompletion} onChange={(event) => updateData('dateOfCompletion', event.target.value)} />
          </label>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <label className="flex items-center gap-2 col-span-2">
            <span className="font-bold shrink-0">Patient&apos;s Name:</span>
            <input type="text" className="border-b border-black outline-none w-full" value={data.patientName} onChange={(event) => updateData('patientName', event.target.value)} />
          </label>
          <div className="flex items-center gap-2">
            <span className="font-bold shrink-0">Age:</span>
            <input type="text" className="border-b border-black outline-none w-20" value={data.age} onChange={(event) => updateData('age', event.target.value)} />
            <span>Years</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-bold">Sex:</span>
          <span>{data.sex}</span>
          <label className="flex items-center gap-2 ml-6">
            <span className="font-bold shrink-0">Date:</span>
            <input type="date" className="border-b border-black outline-none" value={data.dateOfCompletion} onChange={(event) => updateData('dateOfCompletion', event.target.value)} />
          </label>
        </div>
      </div>
      <table className="w-full border-collapse border border-black text-center">
        <thead>
          <tr>
            <th className="border border-black p-2">Parameter</th>
            <th className="border border-black p-2">CC Baseline</th>
            <th className="border border-black p-2">CC I Follow-Up Score</th>
          </tr>
        </thead>
        <tbody>
          {JCS_ITEMS.map((item, index) => (
            <tr key={item}>
              <td className="border border-black p-2 text-left">{`Q-${index + 1} ${item}`}</td>
              <td className="border border-black p-2">{baselineScores[item] ?? '-'}</td>
              <td className="border border-black p-2">{followupScores[item] ?? '-'}</td>
            </tr>
          ))}
          <tr>
            <td className="border border-black p-2 font-bold">Total Score</td>
            <td className="border border-black p-2 font-bold">{baselineTotal}</td>
            <td className="border border-black p-2 font-bold">{followupTotal}</td>
          </tr>
        </tbody>
      </table>
      <div className="space-y-3">
        <div><span className="font-bold">Reduction in Score:</span> {reduction}</div>
        <div><span className="font-bold">Percentage Efficacy %:</span> {roundedEfficacy}</div>
        <div className="space-y-2">
          <div className="font-bold">RESULT:</div>
          <div className="flex flex-wrap gap-4">
            <ResultCategory label="Complete Relieved" checked={result === 'Complete Relieved'} />
            <ResultCategory label="Relieved (75-100%)" checked={result === 'Relieved (75-100%)'} />
            <ResultCategory label="Relieved (50-74%)" checked={result === 'Relieved (50-74%)'} />
            <ResultCategory label="Partial Relieved (25-49%)" checked={result === 'Partial Relieved (25-49%)'} />
            <ResultCategory label="Not Relieved (<25%)" checked={result === 'Not Relieved (<25%)'} />
          </div>
        </div>
        <div className="space-y-2">
          <div className="font-bold">SUMMARY:</div>
          <div className="border-b border-black min-h-6" />
          <div className="border-b border-black min-h-6" />
          <div className="border-b border-black min-h-6" />
        </div>
        <div className="space-y-2">
          <div className="font-bold">CONCLUSION:</div>
          <div className="border-b border-black min-h-6" />
          <div className="border-b border-black min-h-6" />
          <div className="border-b border-black min-h-6" />
        </div>
      </div>
      <SignatureRow leftLabel="Name & Signature of the Investigator (Stats)" />
    </PageShell>
  );
}

export function NazlaPIS() {
  const { data, updateData } = usePatient();
  return (
    <>
      <PageShell annexure="Annexure-III" title="Participant Information Sheet (PIS)">
        <div><span className="font-bold">Name of the Investigator:</span> <input type="text" className="border-b border-black outline-none w-80" value={data.investigatorName} onChange={(event) => updateData('investigatorName', event.target.value)} /></div>
        <div><span className="font-bold">Phone/ Mobile No.:</span> <input type="text" className="border-b border-black outline-none w-72" value={data.principalInvestigatorTelephone} onChange={(event) => updateData('principalInvestigatorTelephone', event.target.value)} /></div>
        <div className="space-y-4 leading-relaxed" style={{ textAlign: 'justify' }}>
          <div>
            <div className="font-bold">Invitation to Participate</div>
            <p>You are invited to participate in a research study on Nazla (Common Cold). The study is part of a multi-centric study sponsored by Director General, CCRUM, Ministry of AYUSH, Government of India. The study doctor or study staff will provide answers to any queries you may have regarding this form or the study. This form may contain words or information that you may not understand; in which case you could seek clarification from the study doctor or designated study staff. After going through the content you will be asked to sign the form or give your thumb impression. You will be provided with a copy of the signed consent form to take home and keep for your records.</p>
            <p>Before you decide whether or not to participate in this study, it is important for you to understand why the research is being done and what it will involve. Please take the time to read the following information carefully and discuss it with others if you wish.</p>
          </div>
          <div><div className="font-bold">1. What is the purpose of this study?</div><p>The purpose is to investigate whether the Unani Pharmacopoeial formulation Lauq-e-Nazli used in the management of Nazla (Common Cold) is useful and to study the safety profile of the same formulation in human subjects.</p></div>
          <div><div className="font-bold">2. Why have I been invited to participate in this study?</div><p>You are eligible to participate in this study because you are suffering from Nazla (Common Cold).</p></div>
          <div><div className="font-bold">3. What if I don&apos;t want to take part in this study, or if I want to withdraw later?</div><p>Participation in this study is voluntary. It is completely up to you whether or not you participate. If you decide not to participate, it will not affect the treatment you receive now or in the future. Whatever your decision, it will not affect your relationship with the staff caring for you. If you wish to withdraw from the study once it has started, you can do so at any time without having to give a reason.</p></div>
          <div><div className="font-bold">4. What does this study involve?</div><p>If you agree to participate in this study, you will be asked to sign the informed consent form (ICF). This study will be conducted for 1 week. There will be tests to be done during this period.</p></div>
          <div><div className="font-bold">5. How is this study being funded by?</div><p>The study is being sponsored and funded by CCRUM.</p></div>
          <div><div className="font-bold">6. Are there risks to me in taking part in this study?</div><p>All medical procedures involve some risk of injury. In addition, there may be risks associated with this study that are presently unknown or unforeseeable. In spite of all reasonable precautions, you might develop medical complications from participating in this study.</p></div>
          <div><div className="font-bold">7. What happens if I suffer injury or complications as a result of the study?</div><p>If you suffer any injuries or complications as a result of this study, you should contact the study doctor as soon as possible, who will assist you in arranging appropriate medical treatment.</p></div>
          <div><div className="font-bold">8. Will I benefit from the study?</div><p>This study aims to further medical knowledge and may improve future treatment of Nazla (Common Cold) and as a personal gain you may not go into chronic state and result in complications.</p></div>
        </div>
      </PageShell>

      <PageShell annexure="Annexure-III" title="Participant Information Sheet (PIS) - Continued">
        <div className="space-y-4 leading-relaxed" style={{ textAlign: 'justify' }}>
          <div><div className="font-bold">9. Will taking part in this study cost me anything, and will I be paid?</div><p>You will be provided free medicines and the laboratory tests will be conducted free of cost.</p></div>
          <div><div className="font-bold">10. What will happen to my blood sample after it has been used?</div><p>The blood sample you provide during the study will be destroyed after use.</p></div>
          <div><div className="font-bold">11. How will my confidentiality be protected?</div><p>Of the people treating you only will know whether or not you are participating in this study. Any identifiable information that is collected about you in connection with this study will remain confidential and will be disclosed only with your permission or except as required by law. Only the researchers named above will have access to your details and results that will be held secretly at institution.</p></div>
          <div><div className="font-bold">12. What will happen with the results?</div><p>If you give us your permission by signing the consent document, we plan to discuss/publish the results with the sponsor (DG, CCRUM) and the IEC for monitoring purposes, publication of the data in peer-reviewed journals and presentations at various conferences or other professional forums. In any publication, information will be provided in such a way that you cannot be identified. Results of the study will be provided to you, if you wish.</p></div>
          <div><div className="font-bold">13. What will happen if new information becomes available?</div><p>New information about the treatment being studied may become available during the course of the study. You will be kept informed of any significant new finding that may affect your willingness to continue in the study.</p></div>
          <div><div className="font-bold">14. What happens to my treatment when the study is finished?</div><p>The treatment will be available after the study finishes. You may be able to continue treatment following completion of this study if found to be of benefit to you. This decision will be made in consultation between you and your treating doctor about the most appropriate treatment for you at that time.</p></div>
          <div><div className="font-bold">15. What should I do if I want to discuss this study further before I decide?</div><p>When you have read this information, the researcher will discuss it with you and any queries which you may have will be answered. If you would like to know more at any stage, please do not hesitate to contact him/her.</p></div>
          <div><div className="font-bold">16. Who should I contact if I have concerns about the conduct of this study?</div><p>For further information/ questions, you can contact one of our following researchers:</p></div>
        </div>
        <div className="space-y-4 pt-2">
          <div>
            <div className="font-bold">Principal Investigator</div>
            <div className="grid grid-cols-[120px_16px_1fr] gap-x-2 gap-y-2 items-center">
              <span>Name</span><span>:</span><input data-field-binding="investigatorName" type="text" className="border-b border-black outline-none w-full" value={data.investigatorName} onChange={(event) => updateData('investigatorName', event.target.value)} />
              <span>Institute</span><span>:</span><input data-field-binding="principalInvestigatorInstitute" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorInstitute} onChange={(event) => updateData('principalInvestigatorInstitute', event.target.value)} />
              <span>Address</span><span>:</span><input data-field-binding="principalInvestigatorAddress" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorAddress} onChange={(event) => updateData('principalInvestigatorAddress', event.target.value)} />
              <span>Telephone</span><span>:</span><input data-field-binding="principalInvestigatorTelephone" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorTelephone} onChange={(event) => updateData('principalInvestigatorTelephone', event.target.value)} />
              <span>Fax</span><span>:</span><input data-field-binding="principalInvestigatorFax" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorFax} onChange={(event) => updateData('principalInvestigatorFax', event.target.value)} />
              <span>E-mail</span><span>:</span><input data-field-binding="principalInvestigatorEmail" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorEmail} onChange={(event) => updateData('principalInvestigatorEmail', event.target.value)} />
            </div>
          </div>
          <div>
            <div className="font-bold">Co-Investigator</div>
            <div className="grid grid-cols-[120px_16px_1fr] gap-x-2 gap-y-2 items-center">
              <span>Name</span><span>:</span><input data-field-binding="coInvestigatorName" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorName} onChange={(event) => updateData('coInvestigatorName', event.target.value)} />
              <span>Institute</span><span>:</span><input data-field-binding="coInvestigatorInstitute" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorInstitute} onChange={(event) => updateData('coInvestigatorInstitute', event.target.value)} />
              <span>Address</span><span>:</span><input data-field-binding="coInvestigatorAddress" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorAddress} onChange={(event) => updateData('coInvestigatorAddress', event.target.value)} />
              <span>Telephone</span><span>:</span><input data-field-binding="coInvestigatorTelephone" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorTelephone} onChange={(event) => updateData('coInvestigatorTelephone', event.target.value)} />
              <span>Fax</span><span>:</span><input data-field-binding="coInvestigatorFax" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorFax} onChange={(event) => updateData('coInvestigatorFax', event.target.value)} />
              <span>E-mail</span><span>:</span><input data-field-binding="coInvestigatorEmail" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorEmail} onChange={(event) => updateData('coInvestigatorEmail', event.target.value)} />
            </div>
          </div>
        </div>
        <p className="font-bold" style={{ textAlign: 'justify' }}>Thank you for taking the time to consider this study. If you wish to take part in it, please sign the attached consent form. This information sheet is for you to keep.</p>
      </PageShell>
    </>
  );
}

export function NazlaConsentForm() {
  const { data, updateData, getDraftValue, setDraftValue } = usePatient();
  const lang = (getDraftValue('nazlaConsentLanguage') || 'en') as 'en' | 'hi';
  const englishRelationLabel = data.sex === 'Male' ? 'son of' : data.sex === 'Female' ? 'daughter of' : 'spouse of';
  const hindiRelationLabel = data.sex === 'Male' ? 'पुत्र' : data.sex === 'Female' ? 'पुत्री' : 'पति/पत्नी';

  return (
    <PageShell annexure="Annexure-IV" title="Informed Consent Form (ICF)">
      <div className="flex justify-center gap-4 mb-2 no-print">
        <button
          onClick={() => setDraftValue('nazlaConsentLanguage', 'en')}
          className={`px-6 py-2 font-bold rounded-md transition-colors ${lang === 'en' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          English
        </button>
        <button
          onClick={() => setDraftValue('nazlaConsentLanguage', 'hi')}
          className={`px-6 py-2 font-bold rounded-md transition-colors ${lang === 'hi' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          हिंदी
        </button>
      </div>

      {lang === 'en' ? (
        <>
          <div>
            Patient Identification Number for this Study:{' '}
            <input
              type="text"
              className="border-b border-black outline-none w-64"
              value={data.sNo}
              onChange={(event) => updateData('sNo', event.target.value)}
            />
          </div>
          <p className="leading-relaxed">
            I{' '}
            <input
              type="text"
              className="border-b border-black outline-none w-64 text-center"
              value={data.patientName}
              onChange={(event) => updateData('patientName', event.target.value)}
            />{' '}
            {englishRelationLabel}{' '}
            <input
              type="text"
              className="border-b border-black outline-none w-64 text-center"
              value={data.fatherName}
              onChange={(event) => updateData('fatherName', event.target.value)}
            />{' '}
            agree to participate as a participant in the study described in the participant information sheet set out above (or attached to the form).
          </p>
          <ol className="list-decimal pl-6 space-y-3">
            <li>I acknowledge that I have read the participant information sheet, which explains why I have been selected, the aims of the study and the nature and the possible risks of the investigation and the information sheet has been explained to me to my satisfaction.</li>
            <li>Before signing this consent form, I have been given the opportunity of asking any question relating to any possible physical and mental harm I might suffer as a result of my participation and I have received satisfactory answers.</li>
            <li>I understand that I can withdraw from the study at any time without prejudice to my relationship to the (insert if applicable) University (name) and the Hospital, Research Institute).</li>
            <li>Confidentiality: I understand that my information can be accessed by the Ethics committee members and institutional/regulatory authorities, if required.</li>
            <li>I agree that research data gathered from the result of the study may be published, provided that I cannot be identified.</li>
            <li>I understand that if I have any question relating to my participation in this research, I may contact <input type="text" className="border-b border-black outline-none w-48 bg-transparent" /> on telephone.</li>
            <li>I acknowledge receipt of a copy of this consent form and the participant information sheet. Complaints may be directed to the Research Office. Details of office <input type="text" className="border-b border-black outline-none w-full bg-transparent" /></li>
          </ol>
          <div className="grid grid-cols-3 gap-8 pt-8">
            <div className="space-y-8">
              <div className="font-bold">Signature of Participant<input type="text" className="border-b border-black outline-none w-full bg-transparent mt-2" /></div>
              <div className="font-bold">Signature of Witness<input type="text" className="border-b border-black outline-none w-full bg-transparent mt-2" /></div>
              <div className="font-bold">Signature of Investigator<input type="text" className="border-b border-black outline-none w-full bg-transparent mt-2" /></div>
            </div>
            <div className="space-y-8">
              <div className="font-bold flex items-center gap-2">Name <input type="text" className="border-b border-black outline-none w-full bg-transparent" value={data.patientName} onChange={(event) => updateData('patientName', event.target.value)} /></div>
              <div className="font-bold flex items-center gap-2">Name <input type="text" className="border-b border-black outline-none w-full bg-transparent" /></div>
              <div className="font-bold flex items-center gap-2">Name <input type="text" className="border-b border-black outline-none w-full bg-transparent" /></div>
            </div>
            <div className="space-y-8">
              <div className="font-bold flex items-center gap-2">Date <input type="date" className="border-b border-black outline-none w-full bg-transparent" value={data.dateOfRegistration} onChange={(event) => updateData('dateOfRegistration', event.target.value)} /></div>
              <div className="font-bold flex items-center gap-2">Date <input type="date" className="border-b border-black outline-none w-full bg-transparent" /></div>
              <div className="font-bold flex items-center gap-2">Date <input type="date" className="border-b border-black outline-none w-full bg-transparent" /></div>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-6 leading-relaxed">
          <h2 className="text-center font-bold text-lg mb-2">केंद्रीय यूनानी चिकित्सा अनुसंधान परिषद</h2>
          <h3 className="text-center font-bold mb-2">(आयुष मंत्रालय, भारत सरकार)</h3>
          <p className="text-center font-bold mb-6">61–65, संस्थागत क्षेत्र, “डी” ब्लॉक के सामने, जनकपुरी, नई दिल्ली–110058</p>

          <h2 className="text-center font-bold text-lg mb-6 underline">सूचित सहमति प्रपत्र</h2>
          <h3 className="text-center font-bold mb-8">नज़ला (कॉमन कोल्ड) में यूनानी फार्माकोपियाई योग “लाऊक-ए-नज़ली” के नैदानिक प्रमाणीकरण का अध्ययन</h3>

          <div className="flex items-center gap-2 mb-6">
            <span className="font-bold">इस अध्ययन के लिए रोगी पहचान संख्या :</span>
            <input
              type="text"
              className="border-b border-black outline-none w-64 bg-transparent"
              value={data.sNo}
              onChange={(event) => updateData('sNo', event.target.value)}
            />
          </div>

          <div className="mb-6 leading-loose">
            मैं{' '}
            <input
              type="text"
              className="border-b border-black outline-none w-64 text-center bg-transparent font-bold text-blue-800"
              value={data.patientNameHi}
              onChange={(event) => updateData('patientNameHi', event.target.value)}
            />{' '}
            {hindiRelationLabel}{' '}
            <input
              type="text"
              className="border-b border-black outline-none w-64 text-center bg-transparent font-bold text-blue-800"
              value={data.fatherNameHi}
              onChange={(event) => updateData('fatherNameHi', event.target.value)}
            />
            <br />
            इस प्रपत्र में वर्णित अध्ययन में प्रतिभागी के रूप में भाग लेने के लिए सहमत/सहमत हूँ।
          </div>

          <p>मैं स्वीकार करता/करती हूँ कि मैंने प्रतिभागी सूचना पत्रक पढ़ लिया है, जिसमें यह बताया गया है कि मेरा चयन क्यों किया गया है, अध्ययन के उद्देश्य क्या हैं, जांच/अध्ययन की प्रकृति क्या है तथा इससे जुड़े संभावित जोखिम क्या हैं। यह सूचना पत्रक मुझे मेरी संतुष्टि के अनुसार समझा भी दिया गया है।</p>
          <p>इस सहमति प्रपत्र पर हस्ताक्षर करने से पहले मुझे यह अवसर दिया गया कि मैं अध्ययन में भाग लेने से संभावित शारीरिक या मानसिक हानि से संबंधित कोई भी प्रश्न पूछ सकूँ, और मुझे उनके संतोषजनक उत्तर प्राप्त हुए।</p>
          <p>मैं समझता/समझती हूँ कि मैं किसी भी समय, बिना किसी पूर्वाग्रह के, इस अध्ययन से अपना नाम वापस ले सकता/सकती हूँ, और इससे विश्वविद्यालय (यदि लागू हो), अस्पताल या अनुसंधान संस्थान के साथ मेरे संबंधों पर कोई प्रतिकूल प्रभाव नहीं पड़ेगा।</p>
          <p><strong>गोपनीयता :</strong> मैं समझता/समझती हूँ कि मेरी जानकारी, आवश्यकता पड़ने पर, एथिक्स कमेटी के सदस्यों तथा संस्थागत/नियामक प्राधिकरणों द्वारा देखी जा सकती है।</p>
          <p>मैं सहमत हूँ कि इस अध्ययन से प्राप्त शोध-संबंधी आँकड़े प्रकाशित किए जा सकते हैं, बशर्ते कि मेरी पहचान प्रकट न की जाए।</p>
          <p className="leading-loose">मैं समझता/समझती हूँ कि यदि इस शोध में मेरी भागीदारी से संबंधित मेरा कोई प्रश्न हो, तो मैं <input type="text" className="border-b border-black outline-none w-64 bg-transparent" /> से दूरभाष पर संपर्क कर सकता/सकती हूँ।</p>
          <p>मैं इस सहमति प्रपत्र तथा प्रतिभागी सूचना पत्रक की एक प्रति प्राप्त होने की पुष्टि करता/करती हूँ। शिकायतें अनुसंधान कार्यालय को दी जा सकती हैं। कार्यालय का विवरण <input type="text" className="border-b border-black outline-none w-full bg-transparent" /></p>

          <div className="grid grid-cols-3 gap-8 mt-16">
            <div className="space-y-8">
              <div className="font-bold">प्रतिभागी के हस्ताक्षर<input type="text" className="border-b border-black outline-none w-full bg-transparent mt-2" /></div>
              <div className="font-bold">गवाह के हस्ताक्षर<input type="text" className="border-b border-black outline-none w-full bg-transparent mt-2" /></div>
              <div className="font-bold">अन्वेषक के हस्ताक्षर<input type="text" className="border-b border-black outline-none w-full bg-transparent mt-2" /></div>
            </div>
            <div className="space-y-8">
              <div className="font-bold flex items-center gap-2">नाम <input type="text" className="border-b border-black outline-none w-full bg-transparent font-bold text-blue-800" value={data.patientNameHi} onChange={(event) => updateData('patientNameHi', event.target.value)} /></div>
              <div className="font-bold flex items-center gap-2">नाम <input type="text" className="border-b border-black outline-none w-full bg-transparent" /></div>
              <div className="font-bold flex items-center gap-2">नाम <input type="text" className="border-b border-black outline-none w-full bg-transparent" /></div>
            </div>
            <div className="space-y-8">
              <div className="font-bold flex items-center gap-2">दिनांक <input type="date" className="border-b border-black outline-none w-full bg-transparent" value={data.dateOfRegistration} onChange={(event) => updateData('dateOfRegistration', event.target.value)} /></div>
              <div className="font-bold flex items-center gap-2">दिनांक <input type="date" className="border-b border-black outline-none w-full bg-transparent" /></div>
              <div className="font-bold flex items-center gap-2">दिनांक <input type="date" className="border-b border-black outline-none w-full bg-transparent" /></div>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}

export function NazlaDailySymptomChecklist() {
  const [presence, setPresence] = useState<Record<string, 'YES' | 'NO' | ''>>({});
  const [severity, setSeverity] = useState<Record<string, string>>({});

  return (
    <PageShell title="Daily Symptom Checklist (Day 1 to Day 7)">
      <div className="font-bold">Below is a combined checklist for each symptom (as per JCS) with a Yes/No column and a 0-10 severity rating on daily basis.</div>
      <div className="space-y-6">
        {DIARY_DAYS.map((day) => (
          <div key={day} className="space-y-2">
            <div className="font-bold">{day}</div>
            <table className="w-full border-collapse border border-black">
              <thead>
                <tr>
                  <th className="border border-black p-2 text-left">Symptom</th>
                  <th className="border border-black p-2">Present</th>
                  <th className="border border-black p-2">Severity (0-10)</th>
                </tr>
              </thead>
              <tbody>
                {JCS_ITEMS.map((item) => {
                  const key = `${day}-${item}`;
                  return (
                    <tr key={key}>
                      <td className="border border-black p-2">{item}</td>
                      <td className="border border-black p-2">
                        <div className="flex justify-center gap-4">
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`${key}-present`}
                              className={selectionInputClass}
                              checked={presence[key] === 'NO'}
                              onChange={() => setPresence((current) => ({ ...current, [key]: 'NO' }))}
                            />
                            <span>No</span>
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`${key}-present`}
                              className={selectionInputClass}
                              checked={presence[key] === 'YES'}
                              onChange={() => setPresence((current) => ({ ...current, [key]: 'YES' }))}
                            />
                            <span>Yes</span>
                          </label>
                        </div>
                      </td>
                      <td className="border border-black p-2">
                        <input
                          type="number"
                          min="0"
                          max="10"
                          className="w-full outline-none text-center"
                          value={severity[key] || ''}
                          onChange={(event) => setSeverity((current) => ({ ...current, [key]: event.target.value }))}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </PageShell>
  );
}

export function NazlaTemperamentAnnexure() {
  return (
    <PageShell annexure="Annexure-V" title="Assessment of Mizaj (Temperament)">
      <table className="w-full border-collapse border border-black text-center">
        <thead>
          <tr>
            <th className="border border-black p-2 font-bold uppercase">Parameter</th>
            <th className="border border-black p-2 font-bold uppercase">Damwi (Sanguine)</th>
            <th className="border border-black p-2 font-bold uppercase">Balghami (Phlegmatic)</th>
            <th className="border border-black p-2 font-bold uppercase">Safrawi (Bilious)</th>
            <th className="border border-black p-2 font-bold uppercase">Sawdawi (Melancholic)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Complexion</td>
            <td className="border border-black p-2">Ruddy (Reddish / Wheatish Brown)</td>
            <td className="border border-black p-2">Chalky (Whitish)</td>
            <td className="border border-black p-2">Pale (Yellowish)</td>
            <td className="border border-black p-2">Purple (Blackish)</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Built</td>
            <td className="border border-black p-2">Muscular &amp; Broad</td>
            <td className="border border-black p-2">Fatty &amp; Broad</td>
            <td className="border border-black p-2">Muscular &amp; Thin</td>
            <td className="border border-black p-2">Skeleton</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Touch</td>
            <td className="border border-black p-2">Hot &amp; Soft</td>
            <td className="border border-black p-2">Cold &amp; Soft</td>
            <td className="border border-black p-2">Hot &amp; Dry</td>
            <td className="border border-black p-2">Cold &amp; Dry</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Hair</td>
            <td className="border border-black p-2">Black &amp; Lustry Thick, Rapid Growth</td>
            <td className="border border-black p-2">Black &amp; Thin Slow Growth</td>
            <td className="border border-black p-2">Brown &amp; Thin Rapid Growth</td>
            <td className="border border-black p-2">Brown &amp; Thin Slow Growth</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Movement</td>
            <td className="border border-black p-2">Active</td>
            <td className="border border-black p-2">Dull</td>
            <td className="border border-black p-2">Hyperactive</td>
            <td className="border border-black p-2">Less Active</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Diet (Most Liked)</td>
            <td className="border border-black p-2">Cold &amp; Dry</td>
            <td className="border border-black p-2">Hot &amp; Dry</td>
            <td className="border border-black p-2">Cold &amp; Moist</td>
            <td className="border border-black p-2">Hot &amp; Moist</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Weather (Most Suitable)</td>
            <td className="border border-black p-2">Spring</td>
            <td className="border border-black p-2">Summer</td>
            <td className="border border-black p-2">Winter</td>
            <td className="border border-black p-2">Autumn</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Sleep</td>
            <td className="border border-black p-2">Normal (6-8 hours)</td>
            <td className="border border-black p-2">In excess</td>
            <td className="border border-black p-2">Inadequate</td>
            <td className="border border-black p-2">Insomnia</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Pulse</td>
            <td className="border border-black p-2">Normal in Rate (70-80/min) Large in Volume</td>
            <td className="border border-black p-2">Slow in Rate (60-70/min) Normal in Volume</td>
            <td className="border border-black p-2">Rapid in Rate (80-100/min) Normal in Volume</td>
            <td className="border border-black p-2">Slow in Rate (60-70/min) Less in Volume</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Emotions</td>
            <td className="border border-black p-2">Normal</td>
            <td className="border border-black p-2">Calm &amp; Quiet</td>
            <td className="border border-black p-2">Angry</td>
            <td className="border border-black p-2">Nervous</td>
          </tr>
        </tbody>
      </table>
      <div className="text-center italic">
        (Maximum number of ticks in a particular column denotes the dominant temperament.)
      </div>
    </PageShell>
  );
}

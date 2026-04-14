import React, { useRef, useState } from 'react';
import { usePatient } from '../../context/PatientContext';
import { getVacantFieldClass, InlineOptionCheckGroup, useVacantFieldStyling } from './SelectionControls';
import { InvestigationImportPanel, LabFieldInput } from './LabImportControls';

export const BaselineForm = () => {
  const { data, updateData, getDraftValue, setDraftValue } = usePatient();
  const formRef = useRef<HTMLDivElement>(null);
  const prefix = 'asthma-baseline';
  const draft = (field: string) => getDraftValue(`${prefix}-${field}`);
  const setDraft = (field: string, value: string) => setDraftValue(`${prefix}-${field}`, value);
  const splitSelections = (value: string) => value ? value.split('||').filter(Boolean) : [];
  const renderRecordedText = () => null;
  useVacantFieldStyling(formRef);
  return (
  <div ref={formRef} className="a4-page bg-white p-8 shadow-sm border border-gray-200 text-sm font-serif text-black space-y-6">
    <h1 className="text-center font-bold text-lg mb-2">CENTRAL COUNCIL FOR RESEARCH IN UNANI MEDICINE</h1>
    <h2 className="text-center font-bold mb-6">CASE RECORD FORM (Baseline)</h2>
    <h3 className="text-center font-bold mb-8">Clinical Validation of a Unani Pharmacopoeial formulation Habb-e-Sadr in Zeequn Nafas (Bronchial Asthma).</h3>

    <div className="grid grid-cols-2 gap-4 mb-6">
      <div className="flex items-center gap-2">
        <span className="font-bold">Centre Name:</span>
        <input type="text" className={getVacantFieldClass(data.centreName, 'w-full')} value={data.centreName} onChange={e => updateData('centreName', e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <span className="font-bold">S. No:</span>
        <input type="text" className={getVacantFieldClass(data.sNo, 'w-full')} value={data.sNo} onChange={e => updateData('sNo', e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <span className="font-bold">Reg. No.:</span>
        <input type="text" className={getVacantFieldClass(data.regNo, 'w-full')} value={data.regNo} onChange={e => updateData('regNo', e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <span className="font-bold">Date of Registration:</span>
        <input type="date" className={getVacantFieldClass(data.dateOfRegistration, 'w-full')} value={data.dateOfRegistration} onChange={e => updateData('dateOfRegistration', e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <span className="font-bold">Date of Starting Treatment:</span>
        <input type="date" className="border-b border-black outline-none w-full" />
      </div>
      <div className="flex items-center gap-2">
        <span className="font-bold">Date of Stopping Treatment:</span>
        <input type="date" className="border-b border-black outline-none w-full" />
      </div>
      <div className="flex items-center gap-2 col-span-2">
        <span className="font-bold">Date of Completion:</span>
        <input type="date" className={getVacantFieldClass(data.dateOfCompletion, 'w-64')} value={data.dateOfCompletion} onChange={e => updateData('dateOfCompletion', e.target.value)} />
      </div>
    </div>

    <h4 className="font-bold text-lg mt-8 mb-4">DEMOGRAPHIC DATA</h4>
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="font-bold">Patient's Name:</span>
        <input type="text" className={getVacantFieldClass(data.patientName, 'w-full')} value={data.patientName} onChange={e => updateData('patientName', e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <span className="font-bold">Father's/ Guardian's name:</span>
        <input type="text" className={getVacantFieldClass(data.fatherName, 'w-full')} value={data.fatherName} onChange={e => updateData('fatherName', e.target.value)} />
      </div>
      <div className="grid grid-cols-[auto_1fr_auto_1fr_auto_2fr] gap-4 items-center">
        <span className="font-bold">Age:</span>
        <div className="flex items-center"><input type="text" className={getVacantFieldClass(data.age, 'w-16 text-center')} value={data.age} onChange={e => updateData('age', e.target.value)} /> Years</div>
        <span className="font-bold">Sex:</span>
        <div>{data.sex}</div>
        <span className="font-bold">Address:</span>
        <input type="text" className={getVacantFieldClass(data.address, 'w-full')} value={data.address} onChange={e => updateData('address', e.target.value)} />
      </div>
      <div><input type="text" className={getVacantFieldClass('', 'w-full')} /></div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-2">
          <span className="font-bold">Contact No.:</span>
          <input type="text" className={getVacantFieldClass(data.contactNo, 'w-full')} value={data.contactNo} onChange={e => updateData('contactNo', e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold">Religion:</span>
          <input type="text" className={getVacantFieldClass(draft('religion'), 'w-full')} value={draft('religion')} onChange={e => setDraft('religion', e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold">Nationality:</span>
          <input type="text" className={getVacantFieldClass(draft('nationality'), 'w-full')} value={draft('nationality')} onChange={e => setDraft('nationality', e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold">Marital Status:</span>
          <span>Married/Unmarried</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold">Patient's Status:</span>
          <span>New/Known Case</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold">Duration of Disease:</span>
          <input type="text" className={getVacantFieldClass(draft('durationOfDisease'), 'w-full')} value={draft('durationOfDisease')} onChange={e => setDraft('durationOfDisease', e.target.value)} />
        </div>
      </div>
      
      <ol className="list-decimal pl-8 space-y-2 mt-4">
        <li>Diet: Veg. / Non-veg. /Mixed</li>
        <li>Cough : Productive/Non-Productive</li>
        <li>Bowel: Regular/ irregular/constipation</li>
        <li>Habit: Tobacco chewing/ Betel chewing/ Smoking/ Alcoholism/ Drug addiction</li>
      </ol>
    </div>

    <h4 className="font-bold text-lg mt-8 mb-4">CLINICAL OBSERVATIONS</h4>
    <div className="space-y-6">
      <div>
        <div className="font-bold italic mb-2">Mawjūda Shikāyāt (Present complaints with duration):</div>
        <input type="text" className="border-b border-black outline-none w-full mb-2" />
        <input type="text" className="border-b border-black outline-none w-full mb-2" />
        <input type="text" className="border-b border-black outline-none w-full" />
      </div>
      <div>
        <div className="font-bold italic mb-2">Rūdād Marz Mawjūda (History of Present Illness):</div>
        <input type="text" className="border-b border-black outline-none w-full mb-2" />
        <input type="text" className="border-b border-black outline-none w-full mb-2" />
        <input type="text" className="border-b border-black outline-none w-full" />
      </div>
      <div>
        <div className="font-bold italic mb-2">Rūdād Marz Sābiqa (History of Past Illness):</div>
        <input type="text" className="border-b border-black outline-none w-full mb-2" />
        <input type="text" className="border-b border-black outline-none w-full mb-2" />
        <input type="text" className="border-b border-black outline-none w-full" />
      </div>
      <div>
        <div className="font-bold italic mb-2">Rūdād Shakhsī (Personal History):</div>
        <input type="text" className="border-b border-black outline-none w-full mb-2" />
        <input type="text" className="border-b border-black outline-none w-full mb-2" />
        <input type="text" className="border-b border-black outline-none w-full" />
      </div>
      <div>
        <div className="font-bold italic mb-2">Rūdād Khāndānī (Family History):</div>
        <input type="text" className="border-b border-black outline-none w-full mb-2" />
        <input type="text" className="border-b border-black outline-none w-full" />
      </div>
    </div>

    <div className="font-bold italic mt-8 mb-2">Rūdād Al-'Ilāj (Treatment History)</div>
    <table className="w-full border-collapse border border-black mb-8">
      <thead>
        <tr>
          <th className="border border-black p-2"></th>
          <th className="border border-black p-2 text-center">(Yes-1; No-2)</th>
          <th className="border border-black p-2 text-center">Duration (months)</th>
          <th className="border border-black p-2 text-center">Response</th>
        </tr>
      </thead>
      <tbody>
        {['Ayurvedic treatment', 'Homeopathic treatment', 'Unani treatment', 'Others'].map(t => (
          <tr key={t}>
            <td className="border border-black p-2">{t}</td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
          </tr>
        ))}
      </tbody>
    </table>

    <div className="font-bold italic mt-8 mb-2">Mizāj (TEMPERAMENT)</div>
    <table className="w-full border-collapse border border-black mb-2">
      <thead>
        <tr>
          <th className="border border-black p-2 text-left w-1/2">Mizāj</th>
          <th className="border border-black p-2 text-center w-1/2">At <br/> Baseline</th>
        </tr>
      </thead>
      <tbody>
        {['Damwī (Sanguine)', 'Balghamī (Phlegmatic)', 'Safrāwī (Bilious)', 'Sawdāwī (Melancholic)'].map(m => (
          <tr key={m}>
            <td className="border border-black p-2">{m}</td>
            <td className="border border-black p-2 text-center">
              <input 
                type="checkbox" 
                className="w-4 h-4 cursor-pointer" 
                checked={data.mizaj === m}
                onChange={() => updateData('mizaj', m)}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    <div className="italic text-center text-sm mb-8">(The chart for assessment of Mizāj (Temperament) is attached in Annexure -IV)</div>

    <h4 className="font-bold text-lg mt-8 mb-4">GENERAL PHYSICAL EXAMINATION</h4>
    <div className="space-y-4 mb-8">
      <div className="grid grid-cols-2 gap-4">
        <InlineOptionCheckGroup
          legend="Look of the patient:"
          options={['well', 'ill']}
          value={draft('generalAppearance')}
          onChange={(nextValue) => setDraft('generalAppearance', nextValue as string)}
        />
        <InlineOptionCheckGroup
          legend="Physique:"
          options={['Obese', 'Lean', 'Broad Muscular', 'Thin']}
          value={draft('physique')}
          onChange={(nextValue) => setDraft('physique', nextValue as string)}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <InlineOptionCheckGroup
          legend="Muscular Nutritional Status:"
          options={['Good', 'Average', 'Poor']}
          value={draft('nutritionalStatus')}
          onChange={(nextValue) => setDraft('nutritionalStatus', nextValue as string)}
        />
        <InlineOptionCheckGroup
          legend="Gait:"
          options={['Normal', 'Abnormal']}
          value={draft('gait')}
          onChange={(nextValue) => setDraft('gait', nextValue as string)}
        />
      </div>
      <div className="font-bold mt-4">Vital Signs:</div>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-wrap items-center gap-2">
          <span>Blood Pressure:</span>
          <input type="text" aria-label="Blood Pressure" className="border-b border-black outline-none w-32" value={draft('bloodPressure')} onChange={e => setDraft('bloodPressure', e.target.value)} />
          <span>mmHg</span>
          {renderRecordedText(draft('bloodPressure'), value => `${value} mmHg`)}
        </label>
        <label className="flex flex-wrap items-center gap-2">
          <span>Pulse Rate:</span>
          <input type="text" aria-label="Pulse Rate" className="border-b border-black outline-none w-28" value={draft('pulseRate')} onChange={e => setDraft('pulseRate', e.target.value)} />
          <span>BPM</span>
          {renderRecordedText(draft('pulseRate'), value => `${value} BPM`)}
        </label>
        <label className="flex flex-wrap items-center gap-2">
          <span>Respiratory Rate:</span>
          <input type="text" aria-label="Respiratory Rate" className="border-b border-black outline-none w-28" value={draft('respiratoryRate')} onChange={e => setDraft('respiratoryRate', e.target.value)} />
          <span>/m</span>
          {renderRecordedText(draft('respiratoryRate'), value => `${value} /m`)}
        </label>
        <label className="flex flex-wrap items-center gap-2">
          <span>Temperature:</span>
          <input type="text" aria-label="Temperature" className="border-b border-black outline-none w-28" value={draft('temperature')} onChange={e => setDraft('temperature', e.target.value)} />
          <span>°F</span>
          {renderRecordedText(draft('temperature'), value => `${value} °F`)}
        </label>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-wrap items-center gap-2">
          <span>Jugular Venous Pressure(JVP):</span>
          <input type="text" aria-label="Jugular Venous Pressure" className="border-b border-black outline-none w-full" value={draft('jugularVenousPressure')} onChange={e => setDraft('jugularVenousPressure', e.target.value)} />
          {renderRecordedText(draft('jugularVenousPressure'))}
        </label>
        <label className="flex flex-wrap items-center gap-2">
          <span>Pedal Oedema:</span>
          <input type="text" aria-label="Pedal Oedema" className="border-b border-black outline-none w-full" value={draft('pedalOedema')} onChange={e => setDraft('pedalOedema', e.target.value)} />
          {renderRecordedText(draft('pedalOedema'))}
        </label>
      </div>
        <InlineOptionCheckGroup
          legend="Pallor / Cyanosis / Icterus / Pigmentation / Purpura / Rashes / Nodules:"
          options={['Pallor', 'Cyanosis', 'Icterus', 'Pigmentation', 'Purpura', 'Rashes', 'Nodules']}
          value={splitSelections(draft('skinFindings'))}
          onChange={(nextValue) => setDraft('skinFindings', (nextValue as string[]).join('||'))}
          multiple
        />
      <div className="grid grid-cols-3 gap-4">
        <label className="flex flex-wrap items-center gap-2">
          <span>Buccal Mucosa:</span>
          <input type="text" aria-label="Buccal Mucosa" className="border-b border-black outline-none w-full" value={draft('buccalMucosa')} onChange={e => setDraft('buccalMucosa', e.target.value)} />
          {renderRecordedText(draft('buccalMucosa'))}
        </label>
        <label className="flex flex-wrap items-center gap-2">
          <span>Tongue:</span>
          <input type="text" aria-label="Tongue" className="border-b border-black outline-none w-full" value={draft('tongue')} onChange={e => setDraft('tongue', e.target.value)} />
          {renderRecordedText(draft('tongue'))}
        </label>
        <label className="flex flex-wrap items-center gap-2">
          <span>Nail/ Nail Beds:</span>
          <input type="text" aria-label="Nail Nail Beds" className="border-b border-black outline-none w-full" value={draft('nailBeds')} onChange={e => setDraft('nailBeds', e.target.value)} />
          {renderRecordedText(draft('nailBeds'))}
        </label>
      </div>
      <label className="flex flex-wrap items-center gap-2">
        <span>Lymph Nodes:</span>
        <input type="text" aria-label="Lymph Nodes" className="border-b border-black outline-none w-full" value={draft('lymphNodes')} onChange={e => setDraft('lymphNodes', e.target.value)} />
        {renderRecordedText(draft('lymphNodes'))}
      </label>
      <label className="flex flex-wrap items-center gap-2">
        <span>Any other specific finding</span>
        <input type="text" aria-label="Any other specific finding" className="border-b border-black outline-none w-full" value={draft('otherSpecificFinding')} onChange={e => setDraft('otherSpecificFinding', e.target.value)} />
        {renderRecordedText(draft('otherSpecificFinding'))}
      </label>
    </div>

    <h4 className="font-bold text-lg mt-8 mb-4">SYSTEMIC EXAMINATION (Normal/Abnormal)</h4>
    <table className="w-full border-collapse border border-black mb-8">
      <thead>
        <tr>
          <th className="border border-black p-2 text-left">Systems</th>
          <th className="border border-black p-2 text-left">(Normal-1; abnormal-0)</th>
          <th className="border border-black p-2 text-left">If abnormal (specify)</th>
        </tr>
      </thead>
      <tbody>
        {['CVS', 'R/S', 'GIT', 'CNS', 'Uro-genital system'].map(s => (
          <tr key={s}>
            <td className="border border-black p-2">{s}</td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none" /></td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none" /></td>
          </tr>
        ))}
      </tbody>
    </table>

    <h4 className="font-bold text-lg mt-8 mb-4">EXAMINATION OF PATIENTS:</h4>
    <table className="w-full border-collapse border border-black mb-8">
      <tbody>
        {[
          'Cough which aggravate at Night',
          'Difficult Breathing',
          'Shortness of Breathing',
          'Wheezing',
          'Restlessness',
          'Chest tightness'
        ].map((q, i) => (
          <tr key={i}>
            <td className="border border-black p-2 w-12 text-center">{i + 1}.</td>
            <td className="border border-black p-2">{q}</td>
            <td className="border border-black p-2 w-32">Yes /No</td>
          </tr>
        ))}
      </tbody>
    </table>

    <h4 className="font-bold text-lg mt-8 mb-4">EXAMINATION OF NABZ (PULSE)</h4>
    <table className="w-full border-collapse border border-black mb-8 text-center">
      <thead>
        <tr>
          <th rowSpan={2} className="border border-black p-2">S. No.</th>
          <th rowSpan={2} className="border border-black p-2 text-left">Adilla al-Nabz</th>
          <th colSpan={3} className="border border-black p-2">Characters</th>
          <th rowSpan={2} className="border border-black p-2">Baseline</th>
        </tr>
        <tr>
          <th className="border border-black p-2">A</th>
          <th className="border border-black p-2">B</th>
          <th className="border border-black p-2">C</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td rowSpan={2} className="border border-black p-2">1.</td>
          <td rowSpan={2} className="border border-black p-2 text-left">Miqdār al-Inbisāt</td>
          <td className="border border-black p-2">'Azīm</td>
          <td className="border border-black p-2">Saghīr</td>
          <td className="border border-black p-2">Mu'tadil</td>
          <td rowSpan={2} className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
        </tr>
        <tr>
          <td className="border border-black p-2">Ghalīz</td>
          <td className="border border-black p-2">Raqīq</td>
          <td className="border border-black p-2">Mu'tadil</td>
        </tr>
        <tr>
          <td className="border border-black p-2">2.</td>
          <td className="border border-black p-2 text-left">Kayfiya al-Qar'</td>
          <td className="border border-black p-2">Qawī</td>
          <td className="border border-black p-2">Za'īf</td>
          <td className="border border-black p-2">Mu'tadil</td>
          <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
        </tr>
        <tr>
          <td className="border border-black p-2">3.</td>
          <td className="border border-black p-2 text-left">Zamāna-i-Harakat</td>
          <td className="border border-black p-2">Sarī</td>
          <td className="border border-black p-2">Batī</td>
          <td className="border border-black p-2">Mu'tadil</td>
          <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
        </tr>
        <tr>
          <td className="border border-black p-2">4.</td>
          <td className="border border-black p-2 text-left">Zamāna-i-Sukūn</td>
          <td className="border border-black p-2">Mutawātir</td>
          <td className="border border-black p-2">Mutafāwit</td>
          <td className="border border-black p-2">Mu'tadil</td>
          <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
        </tr>
        <tr>
          <td className="border border-black p-2">5.</td>
          <td className="border border-black p-2 text-left">Qiwām-i-Āla</td>
          <td className="border border-black p-2">Sulb</td>
          <td className="border border-black p-2">Layyin</td>
          <td className="border border-black p-2">Mu'tadil</td>
          <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
        </tr>
        <tr>
          <td className="border border-black p-2">6.</td>
          <td className="border border-black p-2 text-left">Khalā-o-Imtilā'</td>
          <td className="border border-black p-2">Mumtalī</td>
          <td className="border border-black p-2">Khālī</td>
          <td className="border border-black p-2">Mu'tadil</td>
          <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
        </tr>
        <tr>
          <td className="border border-black p-2">7.</td>
          <td className="border border-black p-2 text-left">Malmas</td>
          <td className="border border-black p-2">Hārr</td>
          <td className="border border-black p-2">Bārid</td>
          <td className="border border-black p-2">Mu'tadil</td>
          <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
        </tr>
        <tr>
          <td className="border border-black p-2">8.</td>
          <td className="border border-black p-2 text-left">Istiwā'-o-Ikhtilāf</td>
          <td className="border border-black p-2">Mustawī</td>
          <td className="border border-black p-2">Mukhtalif</td>
          <td className="border border-black p-2">Mu'tadil</td>
          <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
        </tr>
        <tr>
          <td className="border border-black p-2">9.</td>
          <td className="border border-black p-2 text-left">Nizām-o-'Adm-i-Nizām</td>
          <td className="border border-black p-2 font-bold">A<br/>Muntazim</td>
          <td colSpan={2} className="border border-black p-2 font-bold">B<br/>Ghayr Muntazim</td>
          <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
        </tr>
        <tr>
          <td className="border border-black p-2">10.</td>
          <td className="border border-black p-2 text-left">Wazn</td>
          <td className="border border-black p-2 font-bold">A<br/>Jayyid-al-Wazn</td>
          <td colSpan={2} className="border border-black p-2 font-bold">B<br/>Radī-al-Wazn</td>
          <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
        </tr>
      </tbody>
    </table>

    <h4 className="font-bold text-lg mt-8 mb-4">CLINICAL ASSESSMENT</h4>
    <table className="w-full border-collapse border border-black mb-8">
      <thead>
        <tr>
          <th colSpan={3} className="border border-black p-2 text-center">ASTHMA CONTROL QUESTIONNAIRE (ACQ)</th>
        </tr>
        <tr>
          <th className="border border-black p-2 w-16 text-center">S. No</th>
          <th className="border border-black p-2 text-center w-1/2">Question</th>
          <th className="border border-black p-2 text-center w-1/2">Answers</th>
        </tr>
      </thead>
      <tbody>
        {/* ACQ Q1 */}
        <tr>
          <td rowSpan={7} className="border border-black p-2 text-center align-top">1.</td>
          <td rowSpan={7} className="border border-black p-2 align-top">On average, during the past week, how often were you woken by your asthma during the night?</td>
          <td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq1" value="0"/> 0 Never</label></td>
        </tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq1" value="1"/> 1 Hardly ever</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq1" value="2"/> 2 A few minutes,</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq1" value="3"/> 3 Several times</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq1" value="4"/> 4 Many times</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq1" value="5"/> 5 A great many times</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq1" value="6"/> 6 Unable to sleep because of asthma</label></td></tr>

        {/* ACQ Q2 */}
        <tr>
          <td rowSpan={7} className="border border-black p-2 text-center align-top">2.</td>
          <td rowSpan={7} className="border border-black p-2 align-top">On average, during the past week, how bad were your asthma symptoms when you woke up in the morning?</td>
          <td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq2" value="0"/> 0 No symptoms</label></td>
        </tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq2" value="1"/> 1 Very mild symptoms,</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq2" value="2"/> 2 Mild symptoms,</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq2" value="3"/> 3 Moderate symptoms</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq2" value="4"/> 4 Quite severe symptoms</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq2" value="5"/> 5 Severe symptoms</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq2" value="6"/> 6 Very severe symptoms</label></td></tr>

        {/* ACQ Q3 */}
        <tr>
          <td rowSpan={7} className="border border-black p-2 text-center align-top">3.</td>
          <td rowSpan={7} className="border border-black p-2 align-top">In general, during the past week, how limited were you in your activities because of your asthma?</td>
          <td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq3" value="0"/> 0 Not limited at all</label></td>
        </tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq3" value="1"/> 1 Very slightly limited</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq3" value="2"/> 2 Slightly limited</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq3" value="3"/> 3 Moderately limited</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq3" value="4"/> 4 Very limited</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq3" value="5"/> 5 Extremely limited</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq3" value="6"/> 6 Totally limited</label></td></tr>

        {/* ACQ Q4 */}
        <tr>
          <td rowSpan={7} className="border border-black p-2 text-center align-top">4.</td>
          <td rowSpan={7} className="border border-black p-2 align-top">In general, during the past week, how much of the time did you wheeze?</td>
          <td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq4" value="0"/> 0 Not at all</label></td>
        </tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq4" value="1"/> 1 Hardly any of the time</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq4" value="2"/> 2 A little of the time</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq4" value="3"/> 3 A moderate amount of the time</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq4" value="4"/> 4 A lot of the time</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq4" value="5"/> 5 Most of the time</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq4" value="6"/> 6 All the time</label></td></tr>

        {/* ACQ Q5 */}
        <tr>
          <td rowSpan={7} className="border border-black p-2 text-center align-top">5.</td>
          <td rowSpan={7} className="border border-black p-2 align-top">On average, during the past week, how many puffs of short-acting bronchodilator (e.g. Ventolin) have you used each day?</td>
          <td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq5" value="0"/> 0 None</label></td>
        </tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq5" value="1"/> 1 1-2 puffs most days</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq5" value="2"/> 2 3-4 puffs most days</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq5" value="3"/> 3 5-8 puffs most days</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq5" value="4"/> 4 9-12 puffs most days</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq5" value="5"/> 5 13-16 puffs most days,</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq5" value="6"/> 6 More than 16 puffs most days</label></td></tr>

        {/* ACQ Q6 */}
        <tr>
          <td rowSpan={7} className="border border-black p-2 text-center align-top">6.</td>
          <td rowSpan={7} className="border border-black p-2 align-top">FEV 1 % predicted</td>
          <td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq6" value="0"/> 0 {'>'}95% predicted</label></td>
        </tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq6" value="1"/> 1 95-90%</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq6" value="2"/> 2 89-80%</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq6" value="3"/> 3 79-70%</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq6" value="4"/> 4 69-60%</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq6" value="5"/> 5 59-50%</label></td></tr>
        <tr><td className="border border-black p-1"><label className="flex gap-2"><input type="radio" name="acq6" value="6"/> 6 {'<'}50% predicted</label></td></tr>
        
        <tr>
          <td colSpan={2} className="border border-black p-2 font-bold">Total score</td>
          <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center font-bold" /></td>
        </tr>
      </tbody>
    </table>

    <div className="mb-8">
      <span className="font-bold">Score Interpretation</span> Total score divided by the no of questions & interpreted as under:
      <table className="w-full border-collapse border border-black mt-2">
        <thead>
          <tr>
            <th className="border border-black p-2 text-left">Score</th>
            <th className="border border-black p-2 text-left">Result</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-black p-2">[0,0.75] [0,0.75]</td>
            <td className="border border-black p-2">Totally controlled</td>
          </tr>
          <tr>
            <td className="border border-black p-2">[0.75,1.5] [0.75,1.5]</td>
            <td className="border border-black p-2">Well controlled (but not 'confident')</td>
          </tr>
          <tr>
            <td className="border border-black p-2">[1.5,6] [1.5,6]</td>
            <td className="border border-black p-2">Not well controlled</td>
          </tr>
        </tbody>
      </table>
    </div>

    <table className="w-full border-collapse border border-black mb-8">
      <thead>
        <tr>
          <th className="border border-black p-2 w-16 text-center">S. No.</th>
          <th className="border border-black p-2 text-left">Parameters</th>
          <th className="border border-black p-2 text-center">Severity</th>
          <th className="border border-black p-2 text-center">Frequency</th>
        </tr>
      </thead>
      <tbody>
        <tr><td className="border border-black p-2 text-center">1.</td><td className="border border-black p-2">Cough</td><td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td><td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2 text-center">2.</td><td className="border border-black p-2">Shortness of Breathe</td><td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td><td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2 text-center">3.</td><td className="border border-black p-2">Wheezing</td><td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td><td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2 text-center">4.</td><td className="border border-black p-2">Chest Tightness</td><td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td><td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td></tr>
        <tr><td colSpan={2} className="border border-black p-2 font-bold">Total Score</td><td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td><td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td></tr>
      </tbody>
    </table>

    <table className="w-full border-collapse border border-black mb-8">
      <tbody>
        <tr>
          <td className="border border-black p-2 font-bold w-1/2">Chest X Ray</td>
          <td className="border border-black p-2 font-bold w-1/2">As and when required</td>
        </tr>
        <tr>
          <td className="border border-black p-2 h-16"><input type="text" className="w-full outline-none" /></td>
          <td className="border border-black p-2 h-16"><input type="text" className="w-full outline-none" /></td>
        </tr>
      </tbody>
    </table>

    <table className="w-full border-collapse border border-black mb-8">
      <tbody>
        <tr>
          <td className="border border-black p-2 font-bold w-1/2">FeNO test</td>
          <td className="border border-black p-2 font-bold w-1/2">SPIROMETORY</td>
        </tr>
        <tr>
          <td className="border border-black p-2 h-16"><input type="text" className="w-full outline-none" /></td>
          <td className="border border-black p-2 h-16"><input type="text" className="w-full outline-none" /></td>
        </tr>
      </tbody>
    </table>

    <h4 className="font-bold text-lg mt-8 mb-4">LABORATORY INVESTIGATIONS</h4>
    <InvestigationImportPanel protocolId="asthma" visitLabel="baseline" />
    <table className="w-full border-collapse border border-black mb-8">
      <thead>
        <tr>
          <th className="border border-black p-2 w-16 text-center">S. No.</th>
          <th colSpan={2} className="border border-black p-2 text-center">Laboratory Investigations</th>
          <th className="border border-black p-2 text-center w-1/4">Baseline</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td rowSpan={10} className="border border-black p-2 text-center align-top">1.</td>
          <td rowSpan={10} className="border border-black p-2 font-bold align-top">Haemogram</td>
          <td className="border border-black p-2">Hb%</td>
          <td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="hb" className="w-full outline-none text-center" /></td>
        </tr>
        <tr>
          <td className="border border-black p-2">IgE</td>
          <td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="ige" className="w-full outline-none text-center" /></td>
        </tr>
        <tr>
          <td className="border border-black p-2">TLC/mm³</td>
          <td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="tlc" className="w-full outline-none text-center" /></td>
        </tr>
        <tr>
          <td rowSpan={5} className="border border-black p-0">
            <table className="w-full h-full">
              <tbody>
                <tr><td rowSpan={5} className="border-r border-black p-2 w-16">DLC</td><td className="border-b border-black p-2">N (%)</td></tr>
                <tr><td className="border-b border-black p-2">L (%)</td></tr>
                <tr><td className="border-b border-black p-2">E (%)</td></tr>
                <tr><td className="border-b border-black p-2">M (%)</td></tr>
                <tr><td className="p-2">B (%)</td></tr>
              </tbody>
            </table>
          </td>
          <td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="dlc_n" className="w-full outline-none text-center" /></td>
        </tr>
        <tr><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="dlc_l" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="dlc_e" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="dlc_m" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="dlc_b" className="w-full outline-none text-center" /></td></tr>
        <tr>
          <td rowSpan={2} className="border border-black p-0">
            <table className="w-full h-full">
              <tbody>
                <tr><td rowSpan={2} className="border-r border-black p-2 w-16">ESR<br/>(mm)</td><td className="border-b border-black p-2">1st hr.</td></tr>
                <tr><td className="p-2">2nd hr.</td></tr>
              </tbody>
            </table>
          </td>
          <td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="esr_1" className="w-full outline-none text-center" /></td>
        </tr>
        <tr><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="esr_2" className="w-full outline-none text-center" /></td></tr>

        <tr>
          <td className="border border-black p-2 text-center">2.</td>
          <td colSpan={2} className="border border-black p-2 font-bold">AEC</td>
          <td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="aec" className="w-full outline-none text-center" /></td>
        </tr>
        <tr>
          <td className="border border-black p-2 text-center">3.</td>
          <td colSpan={2} className="border border-black p-2 font-bold">IgE</td>
          <td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="ige" className="w-full outline-none text-center" /></td>
        </tr>
        
        <tr>
          <td rowSpan={4} className="border border-black p-2 text-center align-top">4.</td>
          <td rowSpan={4} className="border border-black p-2 font-bold align-top">LFT</td>
          <td className="border border-black p-2">S. Bilirubin (mg/dL)</td>
          <td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="bilirubin_total" className="w-full outline-none text-center" /></td>
        </tr>
        <tr><td className="border border-black p-2">SGOT (U/L)</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="sgot" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2">SGPT (U/L)</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="sgpt" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2">S. Alkaline Phosphatase (U/L)</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="alp" className="w-full outline-none text-center" /></td></tr>

        <tr>
          <td rowSpan={2} className="border border-black p-2 text-center align-top">5.</td>
          <td rowSpan={2} className="border border-black p-2 font-bold align-top">KFT</td>
          <td className="border border-black p-2">S. Creatinine (mg/dL)</td>
          <td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="creatinine" className="w-full outline-none text-center" /></td>
        </tr>
        <tr><td className="border border-black p-2">B. Urea (mg/dL)</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="urea" className="w-full outline-none text-center" /></td></tr>

        <tr>
          <td rowSpan={14} className="border border-black p-2 text-center align-top">6.</td>
          <td rowSpan={14} className="border border-black p-2 font-bold align-top">Urine<br/><br/>Examination</td>
          <td className="border border-black p-2 font-bold">Routine</td>
          <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
        </tr>
        <tr><td className="border border-black p-2">Colour</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="urine_colour" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2">Transparency</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="urine_transparency" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2">Deposit</td><td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2">Specific gravity</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="urine_specific_gravity" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2 font-bold">Chemical</td><td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2">Reaction</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="urine_reaction" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2">Albumin</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="urine_albumin" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2">Phosphate</td><td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2">Sugar</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="urine_sugar" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2 font-bold">Microscopic</td><td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2">RBC</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="urine_rbc" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2">Pus cell</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="urine_pus_cells" className="w-full outline-none text-center" /></td></tr>
        <tr><td className="border border-black p-2">Epithelial Cell</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="urine_epithelial" className="w-full outline-none text-center" /></td></tr>
        <tr><td colSpan={2} className="border border-black p-2">Crystals</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="urine_crystals" className="w-full outline-none text-center" /></td></tr>
        <tr><td colSpan={2} className="border border-black p-2">Cast</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="urine_cast" className="w-full outline-none text-center" /></td></tr>
        <tr><td colSpan={2} className="border border-black p-2">Other</td><td className="border border-black p-2"><LabFieldInput protocolId="asthma" visitLabel="baseline" fieldKey="urine_other" className="w-full outline-none text-center" /></td></tr>
      </tbody>
    </table>

    <div className="font-bold mt-8 mb-2">Drug dispensed</div>
    <table className="w-full border-collapse border border-black mb-8">
      <thead>
        <tr>
          <th className="border border-black p-2 text-left">Drug</th>
          <th className="border border-black p-2 text-left">Dosage</th>
          <th className="border border-black p-2 text-left">Route</th>
          <th className="border border-black p-2 text-left">Duration</th>
          <th className="border border-black p-2 text-left">Quantity of medicine given</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className="border border-black p-2">Habb-e-Sadar</td>
          <td className="border border-black p-2">2 BD</td>
          <td className="border border-black p-2">Oral</td>
          <td className="border border-black p-2">14 days</td>
          <td className="border border-black p-2"><input type="text" className="w-full outline-none" /></td>
        </tr>
      </tbody>
    </table>

    <div className="font-bold mb-16">Date of Next follow up <input type="text" className="border-b border-black outline-none w-64" /></div>

    <table className="w-full border-collapse border border-black mt-16">
      <thead>
        <tr>
          <th className="border border-black p-2 text-left w-1/2">Name & Signature of the Investigator</th>
          <th className="border border-black p-2 text-left w-1/2">Counter Signature of the In charge</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className="border border-black p-2 h-24 align-bottom">
            <input type="text" className="border-b border-black outline-none w-full bg-transparent" value={data.investigatorSignatureName} onChange={e => updateData('investigatorSignatureName', e.target.value)} />
          </td>
          <td className="border border-black p-2 h-24 align-bottom">
            <input type="text" className="border-b border-black outline-none w-full bg-transparent" value={data.inchargeSignatureName} onChange={e => updateData('inchargeSignatureName', e.target.value)} />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  );
};

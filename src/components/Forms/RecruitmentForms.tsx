import React, { useState } from 'react';
import { usePatient } from '../../context/PatientContext';
import {
  BinaryChoiceLine,
  ScreeningCriteriaTable,
  StatementCheckboxLine,
  getVacantFieldClass,
  getVacantSelectionClass,
} from './SelectionControls';

export const ScreeningForm = () => {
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

  const inclusionCriteria = [
    "Males and females of 18-65 years",
    "Objective evidence for reversible airway obstruction (≥12% and ≥200 mL change in FEV1 and/or a 25% and 60 L/min change in PEFR) either spontaneously or after treatment",
    "Asthma for at least 3 months before enrolment",
    "Asthma Control Questionnaire Score > 1.5"
  ];

  const exclusionCriteria = [
    "FEV1/FVC ratio < 50%",
    "Patient with co morbidities, Diabetes Mellitus, Hepatic and Renal Insufficiency",
    "Patient with other Respiratory Tract Infections, tuberculosis and malignancy.",
    "Patient with regular use of oral or systemic corticosteroids for conditions other than asthma.",
    "Pregnant and lactating mother",
    "Patient of Presence of chronic cough with expectoration for 2-3 months in each of 2 successive years.",
    "Tobacco smoking"
  ];

  return (
  <div className="a4-page bg-white p-8 shadow-sm border border-gray-200 text-sm font-serif text-black">
    <div className="text-right font-bold mb-4">Annexure-I</div>
    <h1 className="text-center font-bold text-lg mb-2">CENTRAL COUNCIL FOR RESEARCH IN UNANI MEDICINE</h1>
    <h2 className="text-center font-bold mb-6">SCREENING FORM</h2>
    <h3 className="text-center font-bold mb-8">Clinical Validation of a Unani Pharmacopoeial formulation Habb-e-Sadr in Zeequn Nafas (Bronchial Asthma).</h3>

    <div className="flex justify-between mb-4">
      <div className="flex items-center gap-2">
        <span className="font-bold">Centre Name:</span>
        <input type="text" className={getVacantFieldClass(data.centreName, 'w-64')} value={data.centreName} onChange={e => updateData('centreName', e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <span className="font-bold">Reg. No.</span>
        <input type="text" className={getVacantFieldClass(data.regNo, 'w-32')} value={data.regNo} onChange={e => updateData('regNo', e.target.value)} />
      </div>
    </div>

    <div className="flex justify-between mb-6">
      <div className="flex items-center gap-2">
        <span className="font-bold">Date of Registration:</span>
        <input type="date" className={getVacantFieldClass(data.dateOfRegistration, 'w-40')} value={data.dateOfRegistration} onChange={e => updateData('dateOfRegistration', e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <span className="font-bold">Date of Completion:</span>
        <input type="date" className={getVacantFieldClass(data.dateOfCompletion, 'w-40')} value={data.dateOfCompletion} onChange={e => updateData('dateOfCompletion', e.target.value)} />
      </div>
    </div>

    <table className="w-full border-collapse border border-black mb-8">
      <tbody>
        <tr>
          <td className="border border-black p-2 w-1/3"><span className="font-bold">Name:</span> <input type="text" className={getVacantFieldClass(data.patientName, 'w-full')} value={data.patientName} onChange={e => updateData('patientName', e.target.value)} /></td>
          <td className="border border-black p-2 w-1/3"><span className="font-bold">Age/Sex:</span> 
            <input type="text" className={getVacantFieldClass(data.age, 'w-12 mx-1 text-center')} value={data.age} onChange={e => updateData('age', e.target.value)} /> / 
            <select className={getVacantSelectionClass(data.sex, 'ml-1')} value={data.sex} onChange={e => updateData('sex', e.target.value)}>
              <option value="">-</option>
              <option value="Male">M</option>
              <option value="Female">F</option>
              <option value="Transgender">T</option>
            </select>
          </td>
          <td className="border border-black p-2 w-1/3"><span className="font-bold">M/S:</span> Single /Married /Divorced</td>
        </tr>
        <tr>
          <td className="border border-black p-2"><span className="font-bold">EDU:</span> <input type="text" className={getVacantFieldClass(screeningFields.education, 'w-full')} value={screeningFields.education} onChange={e => setScreeningFields(current => ({ ...current, education: e.target.value }))} /></td>
          <td className="border border-black p-2"><span className="font-bold">OCC:</span> <input type="text" className={getVacantFieldClass(screeningFields.occupation, 'w-full')} value={screeningFields.occupation} onChange={e => setScreeningFields(current => ({ ...current, occupation: e.target.value }))} /></td>
          <td className="border border-black p-2"><span className="font-bold">Phone:</span> <input type="text" className={getVacantFieldClass(data.contactNo, 'w-full')} value={data.contactNo} onChange={e => updateData('contactNo', e.target.value)} /></td>
        </tr>
        <tr>
          <td className="border border-black p-2"><span className="font-bold">Phone(relative):</span> <input type="text" className={getVacantFieldClass(screeningFields.relativePhone, 'w-full')} value={screeningFields.relativePhone} onChange={e => setScreeningFields(current => ({ ...current, relativePhone: e.target.value }))} /></td>
          <td className="border border-black p-2"><span className="font-bold">Income:</span> <input type="text" className={getVacantFieldClass(screeningFields.income, 'w-full')} value={screeningFields.income} onChange={e => setScreeningFields(current => ({ ...current, income: e.target.value }))} /></td>
          <td className="border border-black p-2"></td>
        </tr>
        <tr>
          <td className="border border-black p-2"><span className="font-bold">Nature of Work:</span> Sedentary / Moderate / Strenuous</td>
          <td colSpan={2} className="border border-black p-2"><span className="font-bold">Socio-economic Status:</span> Lower/ Middle/ Higher</td>
        </tr>
        <tr>
          <td colSpan={2} className="border border-black p-2"><span className="font-bold">Address:</span> <input type="text" className={getVacantFieldClass(data.address, 'w-full')} value={data.address} onChange={e => updateData('address', e.target.value)} /></td>
          <td className="border border-black p-2"><span className="font-bold">E mail:</span> <input type="text" className={getVacantFieldClass(screeningFields.email, 'w-full')} value={screeningFields.email} onChange={e => setScreeningFields(current => ({ ...current, email: e.target.value }))} /></td>
        </tr>
      </tbody>
    </table>

    <div className="font-bold mb-2">INCLUSION CRITERIA (No- 0; Yes- 1) All should be YES to include</div>
    <div className="mb-8">
      <ScreeningCriteriaTable
        criteria={inclusionCriteria}
        namePrefix="asthma-inclusion"
        prompt="A response of 'No' disqualifies patient from the study"
        selections={inclusionSelections}
        onSelectionChange={(index, value) =>
          setInclusionSelections((current) => ({ ...current, [index]: value }))
        }
      />
    </div>

    <div className="font-bold mb-2 mt-8">EXCLUSION CRITERIA (No- 0; Yes- 1) All should be No to include</div>
    <div className="mb-8">
      <ScreeningCriteriaTable
        criteria={exclusionCriteria}
        namePrefix="asthma-exclusion"
        prompt="A response of 'Yes' disqualifies patient from the study"
        selections={exclusionSelections}
        onSelectionChange={(index, value) =>
          setExclusionSelections((current) => ({ ...current, [index]: value }))
        }
      />
    </div>

    <table className="w-full border-collapse border border-black mb-8">
      <tbody>
        <tr>
          <td className="border border-black p-4">
            <BinaryChoiceLine
              label="Patient willing to participate into the study:"
              name="asthma-willing"
              value={participationChoice}
              onChange={setParticipationChoice}
            />
          </td>
        </tr>
        <tr>
          <td className="border border-black p-4">
            <StatementCheckboxLine
              checked={objectivesExplained}
              onChange={() => setObjectivesExplained((value) => !value)}
              text="Pt has been explained about the objectives, risk, benefits, common adverse event of the drug of the trial."
            />
          </td>
        </tr>
        <tr>
          <td className="border border-black p-4">
            <StatementCheckboxLine
              checked={pisProvided}
              onChange={() => setPisProvided((value) => !value)}
              text="Pt has been provided with a copy of PIS & ICF in a language which he/she is comfortable for patient to read, write & understand."
            />
          </td>
        </tr>
        <tr>
          <td className="border border-black p-4">
            <StatementCheckboxLine
              checked={eligibilityConfirmed}
              onChange={() => setEligibilityConfirmed((value) => !value)}
              text="Patient met all the inclusion criteria and did not meet any of the exclusion criteria."
            />
            <div className="mt-3">
              Patient was called-up to come for Registration on date{' '}
              <input type="date" className="border-b border-black outline-none w-40" value={data.dateOfRegistration} onChange={e => updateData('dateOfRegistration', e.target.value)} />
            </div>
          </td>
        </tr>
      </tbody>
    </table>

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

export const PIS = () => {
  const { data, updateData } = usePatient();
  return (
    <>
      <div className="a4-page page-break bg-white p-8 shadow-sm border border-gray-200 text-sm font-serif text-black space-y-4">
        <div className="text-right font-bold mb-4">Annexure-II</div>
        <h2 className="text-center font-bold text-lg mb-6">PARTICIPANT INFORMATION SHEET (PIS)</h2>
        <h3 className="text-center font-bold mb-8">Clinical Validation of a Unani Pharmacopoeial formulation Habb-e-Sadr in Zeequn Nafas (Bronchial Asthma).</h3>

        <div className="space-y-2 font-bold mb-8">
          <div>Name of the Investigator: <input type="text" className="border-b border-black outline-none w-64" value={data.investigatorName} onChange={e => updateData('investigatorName', e.target.value)} /></div>
          <div>Phone/Mobile No. <input type="text" className="border-b border-black outline-none w-64" value={data.principalInvestigatorTelephone} onChange={e => updateData('principalInvestigatorTelephone', e.target.value)} /></div>
        </div>

        <div className="space-y-4 leading-relaxed" style={{ textAlign: 'justify' }}>
          <div>
            <h4 className="font-bold">Invitation</h4>
            <p>You are invited to participate in a research study on Zeequn Nafas. The study is part of a multi-centric study sponsored by Director General, CCRUM, Ministry of AYUSH, Government of India. Before you decide whether or not to participate in this study, it is important for you to understand why the research is being done and what it will involve. Please take the time to read the following information carefully and discuss it with others if you wish.</p>
            <p>The study doctor or study staff will provide answers to any queries you may have regarding this form or the study. This form may contain words or information that you may not understand; in which case you could seek clarification from the study doctor or designated study staff. After going through the content you will be asked to sign the form or give your thumb impression. You will be provided with a copy of the signed consent form to take home and keep for your records.</p>
          </div>
          <div>
            <h4 className="font-bold mt-6">1. What is the purpose of this study?</h4>
            <p>The purpose is to investigate whether the Unani Pharmacopoeial formulation of Habb-e-Sadr used in the management of Zeequn Nafas is useful and to study the safety profile of the same formulation in human participants.</p>
          </div>
          <div>
            <h4 className="font-bold mt-6">2. Why have I been invited to participate in this study?</h4>
            <p>You are eligible to participate in this study because you are suffering from Zeequn Nafas.</p>
            <p className="font-bold">What if I don&apos;t want to take part in this study, or if I want to withdraw?</p>
            <p>If you wish to withdraw from the study once it has started, you can do so at any time without giving any reason. Your routine care will not be affected even if you withdraw.</p>
          </div>
          <div>
            <h4 className="font-bold mt-6">3. What does this study involve?</h4>
            <p>If you agree to participate in this study, you will be asked to sign the informed consent form. This study will be conducted for 6 weeks. There will be tests to be done during this period.</p>
          </div>
          <div>
            <h4 className="font-bold mt-6">4. How is this study being funded?</h4>
            <p>The study is being sponsored and funded by CCRUM.</p>
          </div>
          <div>
            <h4 className="font-bold mt-6">5. Are there risks to me if I take part in this study?</h4>
            <p>All medical procedures involve some risk of injury. In addition, there may be risks associated with this study that are presently unknown or unforeseeable. In spite of all reasonable precautions, you might develop medical complications from participating in this study. The known risks of this study are if nausea and vomiting are not controlled you may have to take I.V. fluids or if the blood glucose levels do not come to normal in the specified period you have to take medicine for longer duration if you do not respond in 6 weeks.</p>
            <p>Pregnant women are not included in the study. However, during the course of the study if a female participant conceives then this may be notified to the doctor immediately. She should be withdrawn from the study as the formulation may cause risk to the unborn.</p>
          </div>
          <div>
            <h4 className="font-bold mt-6">6. What happens if I suffer injury or complications as a result of the study?</h4>
            <p>If you suffer any injuries or complications as a result of this study, you should contact the study doctor as soon as possible, who will assist you in arranging appropriate medical treatment/ compensation based on the policy developed by CCRUM as it is the sponsor of this study. This could be in the form of insurance for the participants arranged with one of the Indian Insurance companies or will have to create a fund for this purpose. In the event of death compensation will have to be given to the legal heirs. CCRUM could get insurance to take care of this.</p>
          </div>
          <div>
            <h4 className="font-bold mt-6">7. Will I benefit from the study?</h4>
            <p>You may or may not benefit from participating in the study which aims to further medical knowledge to improve future treatment of Zeequn Nafas so that the society benefits in the longer run.</p>
          </div>
        </div>
      </div>

      <div className="a4-page bg-white p-8 shadow-sm border border-gray-200 text-sm font-serif text-black space-y-4">
        <div className="text-right font-bold mb-4">Annexure-II</div>
        <h2 className="text-center font-bold text-lg mb-6">PARTICIPANT INFORMATION SHEET (PIS) - CONTINUED</h2>
        <h3 className="text-center font-bold mb-8">Clinical Validation of a Unani Pharmacopoeial formulation Habb-e-Sadr in Zeequn Nafas (Bronchial Asthma).</h3>

        <div className="space-y-4 leading-relaxed" style={{ textAlign: 'justify' }}>
          <div>
            <h4 className="font-bold">8. Will taking part in this study cost me anything, and will I be paid?</h4>
            <p>You will be provided free medicines and the laboratory tests will be conducted free of cost.</p>
          </div>
          <div>
            <h4 className="font-bold mt-6">9. How will my confidentiality be protected?</h4>
            <p>Identifiable information that is collected about you in connection with this study will remain confidential and will be disclosed only with your permission or except when required by law. Only the researcher named above, and if required ethics committee Members, institutional or regulatory authorities will have access to your details and results. These details will be held secretly at the institution.</p>
          </div>
          <div>
            <h4 className="font-bold mt-6">10. What will happen with the results?</h4>
            <p>You will be informed of your results and necessary advice/ treatment would be given based on that.</p>
          </div>
          <div>
            <h4 className="font-bold mt-6">11. What will happen if new information becomes available?</h4>
            <p>New information about the treatment being studied may become available during the course of the study. You will be kept informed of any significant new finding that may affect your willingness to continue in the study.</p>
          </div>
          <div>
            <h4 className="font-bold mt-6">12. What happens to my treatment when the study is finished?</h4>
            <p>The researcher will advise you appropriately after the completion of the clinical study. You may be able to continue drugs/ procedures following completion of this study if found to be of benefit to you. This decision will be made in consultation with you and your treating doctor about the most appropriate treatment for you at that time.</p>
          </div>
          <div>
            <h4 className="font-bold mt-6">13. Who should I contact if I have concerns about the conduct of this study?</h4>
            <p>This study has been approved by CCRUM. Any person with concerns or complaints about the conduct of this study should contact the research officer (contact details) who is responsible for the study. The Chairperson of ethics committee may be contacted (contact details) to receive complaints from research participants on ethical issues or violation of human rights. For further information / questions, you can contact one of our following researchers:</p>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <div>
            <div className="font-bold">Principal Investigator</div>
            <div className="grid grid-cols-[120px_16px_1fr] gap-x-2 gap-y-2 items-center">
              <span>Name</span><span>:</span><input data-field-binding="investigatorName" type="text" className="border-b border-black outline-none w-full" value={data.investigatorName} onChange={e => updateData('investigatorName', e.target.value)} />
              <span>Institute</span><span>:</span><input data-field-binding="principalInvestigatorInstitute" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorInstitute} onChange={e => updateData('principalInvestigatorInstitute', e.target.value)} />
              <span>Address</span><span>:</span><input data-field-binding="principalInvestigatorAddress" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorAddress} onChange={e => updateData('principalInvestigatorAddress', e.target.value)} />
              <span>Telephone</span><span>:</span><input data-field-binding="principalInvestigatorTelephone" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorTelephone} onChange={e => updateData('principalInvestigatorTelephone', e.target.value)} />
              <span>Fax</span><span>:</span><input data-field-binding="principalInvestigatorFax" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorFax} onChange={e => updateData('principalInvestigatorFax', e.target.value)} />
              <span>E-mail</span><span>:</span><input data-field-binding="principalInvestigatorEmail" type="text" className="border-b border-black outline-none w-full" value={data.principalInvestigatorEmail} onChange={e => updateData('principalInvestigatorEmail', e.target.value)} />
            </div>
          </div>
          <div>
            <div className="font-bold">Co-Investigator</div>
            <div className="grid grid-cols-[120px_16px_1fr] gap-x-2 gap-y-2 items-center">
              <span>Name</span><span>:</span><input data-field-binding="coInvestigatorName" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorName} onChange={e => updateData('coInvestigatorName', e.target.value)} />
              <span>Institute</span><span>:</span><input data-field-binding="coInvestigatorInstitute" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorInstitute} onChange={e => updateData('coInvestigatorInstitute', e.target.value)} />
              <span>Address</span><span>:</span><input data-field-binding="coInvestigatorAddress" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorAddress} onChange={e => updateData('coInvestigatorAddress', e.target.value)} />
              <span>Telephone</span><span>:</span><input data-field-binding="coInvestigatorTelephone" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorTelephone} onChange={e => updateData('coInvestigatorTelephone', e.target.value)} />
              <span>Fax</span><span>:</span><input data-field-binding="coInvestigatorFax" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorFax} onChange={e => updateData('coInvestigatorFax', e.target.value)} />
              <span>E-mail</span><span>:</span><input data-field-binding="coInvestigatorEmail" type="text" className="border-b border-black outline-none w-full" value={data.coInvestigatorEmail} onChange={e => updateData('coInvestigatorEmail', e.target.value)} />
            </div>
          </div>
        </div>

        <p className="font-bold mt-8" style={{ textAlign: 'justify' }}>Thank you for taking the time to consider this study. If you wish to take part in it, please sign the attached consent form. This information sheet is for you to keep.</p>
      </div>
    </>
  );
};

export const ConsentForm = () => {
  const { data, updateData, getDraftValue, setDraftValue } = usePatient();
  const lang = (getDraftValue('asthmaConsentLanguage') || 'en') as 'en' | 'hi';
  const englishRelationLabel = data.sex === 'Male' ? 'son of' : data.sex === 'Female' ? 'daughter of' : 'spouse of';
  const hindiRelationLabel = data.sex === 'Male' ? 'पुत्र' : data.sex === 'Female' ? 'पुत्री' : 'पति/पत्नी';

  return (
  <div className="a4-page bg-white p-8 shadow-sm border border-gray-200 text-sm font-serif text-black space-y-4">
    <div className="flex justify-center gap-4 mb-6 no-print">
      <button onClick={() => setDraftValue('asthmaConsentLanguage', 'en')} className={`px-6 py-2 font-bold rounded-md transition-colors ${lang === 'en' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>English</button>
      <button onClick={() => setDraftValue('asthmaConsentLanguage', 'hi')} className={`px-6 py-2 font-bold rounded-md transition-colors ${lang === 'hi' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>हिंदी</button>
    </div>

    {lang === 'en' ? (
      <>
        <h2 className="text-center font-bold text-lg mb-2">CENTRAL COUNCIL FOR RESEARCH IN UNANI MEDICINE</h2>
        <h3 className="text-center font-bold mb-2">(Ministry of AYUSH, Govt. of India)</h3>
        <p className="text-center mb-6">61-65, Institutional Area, Opposite "D" Block, Janakpuri, New Delhi-110058</p>
        
        <h2 className="text-center font-bold text-lg mb-6">CONSENT FORM</h2>
        <h3 className="text-center font-bold mb-8">Clinical Validation of a Unani Pharmacopoeial formulation Habb-e-Sadr in Zeequn Nafas (Bronchial Asthma).</h3>

        <div className="mb-6">
          <span className="font-bold">Patient Identification Number for this Study:</span>
          <input type="text" className="border-b border-black outline-none w-64 ml-2 bg-transparent" value={data.sNo} onChange={e => updateData('sNo', e.target.value)} />
        </div>

        <div className="mb-6 leading-loose">
          I <input type="text" className="border-b border-black outline-none w-64 bg-transparent text-center" value={data.patientName} onChange={e => updateData('patientName', e.target.value)} /> {englishRelationLabel} <input type="text" className="border-b border-black outline-none w-64 bg-transparent text-center" value={data.fatherName} onChange={e => updateData('fatherName', e.target.value)} /> agree to participate as a participant in the study described in the participant information sheet set out above (or attached to the form)
        </div>

        <ol className="list-decimal pl-5 space-y-4 mb-12">
          <li>I acknowledge that I have read the participant information sheet, which explains why I have been selected, the aims of the study and the nature and the possible risks of the investigation and the information sheet has been explained to me to my satisfaction.</li>
          <li>Before signing this consent form, I have been given the opportunity of asking any question relating to any possible physical and mental harm I might suffer as a result of my participation and I have received satisfactory answers.</li>
          <li>I understand that I can withdraw from the study at any time without prejudice to my relationship to the (insert if applicable ) University (name) and the Hospital, Research Institute)</li>
          <li>Confidentiality : I understand that my information can be accessed by the Ethics committee members and institutional/regulatory authorities ,if required</li>
          <li>I agree that research data gathered from the result of the study may be published, provided that I cannot be identified.</li>
          <li>I understand that if I have any question relating to my participation in this research, I may contact <input type="text" className="border-b border-black outline-none w-48 bg-transparent" /> on telephone.</li>
          <li>I acknowledge receipt of a copy of this consent form and the participant information sheet.</li>
        </ol>

        <div className="grid grid-cols-3 gap-8 mt-16">
          <div className="space-y-8">
            <div className="font-bold">Signature of Participant<input type="text" className="border-b border-black outline-none w-full bg-transparent mt-2" /></div>
            <div className="font-bold">Signature of Witness<input type="text" className="border-b border-black outline-none w-full bg-transparent mt-2" /></div>
            <div className="font-bold">Signature of Investigator<input type="text" className="border-b border-black outline-none w-full bg-transparent mt-2" /></div>
          </div>
          <div className="space-y-8">
            <div className="font-bold flex items-center gap-2">Name <input type="text" className="border-b border-black outline-none w-full bg-transparent" value={data.patientName} onChange={e => updateData('patientName', e.target.value)} /></div>
            <div className="font-bold flex items-center gap-2">Name <input type="text" className="border-b border-black outline-none w-full bg-transparent" /></div>
            <div className="font-bold flex items-center gap-2">Name <input type="text" className="border-b border-black outline-none w-full bg-transparent" /></div>
          </div>
          <div className="space-y-8">
            <div className="font-bold flex items-center gap-2">Date <input type="date" className="border-b border-black outline-none w-full bg-transparent" value={data.dateOfRegistration} onChange={e => updateData('dateOfRegistration', e.target.value)} /></div>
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

        <h2 className="text-center font-bold text-lg mb-6 underline">सहमति प्रपत्र</h2>

        <h3 className="text-center font-bold mb-8">ज़ीक़ुन्नफ़स (ब्रोंकियल अस्थमा) में यूनानी फार्माकोपियाई योग “हब्ब-ए-सद्र” के नैदानिक प्रमाणीकरण का अध्ययन</h3>

        <div className="flex items-center gap-2 mb-6">
          <span className="font-bold">इस अध्ययन के लिए रोगी पहचान संख्या :</span>
          <input type="text" className="border-b border-black outline-none w-64 bg-transparent" value={data.sNo} onChange={e => updateData('sNo', e.target.value)} />
        </div>

        <div className="mb-6 leading-loose">
          मैं <input type="text" className="border-b border-black outline-none w-64 text-center bg-transparent font-bold text-blue-800" value={data.patientNameHi} onChange={e => updateData('patientNameHi', e.target.value)} /> {hindiRelationLabel} <input type="text" className="border-b border-black outline-none w-64 text-center bg-transparent font-bold text-blue-800" value={data.fatherNameHi} onChange={e => updateData('fatherNameHi', e.target.value)} />
          <br/>इस प्रपत्र में वर्णित अध्ययन में प्रतिभागी के रूप में भाग लेने के लिए सहमत/सहमत हूँ।
        </div>

        <p>मैं स्वीकार करता/करती हूँ कि मैंने प्रतिभागी सूचना पत्रक पढ़ लिया है, जिसमें यह बताया गया है कि मेरा चयन क्यों किया गया है, अध्ययन के उद्देश्य क्या हैं, जांच/अध्ययन की प्रकृति क्या है तथा इससे जुड़े संभावित जोखिम क्या हैं। यह सूचना पत्रक मुझे मेरी संतुष्टि के अनुसार समझा भी दिया गया है।</p>
        <p>इस सहमति प्रपत्र पर हस्ताक्षर करने से पहले मुझे यह अवसर दिया गया कि मैं अध्ययन में भाग लेने से संभावित शारीरिक या मानसिक हानि से संबंधित कोई भी प्रश्न पूछ सकूँ, और मुझे उनके संतोषजनक उत्तर प्राप्त हुए।</p>
        <p>मैं समझता/समझती हूँ कि मैं किसी भी समय, बिना किसी पूर्वाग्रह के, इस अध्ययन से अपना नाम वापस ले सकता/सकती हूँ, और इससे विश्वविद्यालय (यदि लागू हो), अस्पताल या अनुसंधान संस्थान के साथ मेरे संबंधों पर कोई प्रतिकूल प्रभाव नहीं पड़ेगा।</p>
        <p><strong>गोपनीयता :</strong> मैं समझता/समझती हूँ कि मेरी जानकारी, आवश्यकता पड़ने पर, एथिक्स कमेटी के सदस्यों तथा संस्थागत/नियामक प्राधिकरणों द्वारा देखी जा सकती है।</p>
        <p>मैं सहमत हूँ कि इस अध्ययन से प्राप्त शोध-संबंधी आँकड़े प्रकाशित किए जा सकते हैं, बशर्ते कि मेरी पहचान प्रकट न की जाए।</p>
        <p className="leading-loose">मैं समझता/समझती हूँ कि यदि इस शोध में मेरी भागीदारी से संबंधित मेरा कोई प्रश्न हो, तो मैं <input type="text" className="border-b border-black outline-none w-64 bg-transparent" /> से दूरभाष पर संपर्क कर सकता/सकती हूँ।</p>
        <p>मैं इस सहमति प्रपत्र तथा प्रतिभागी सूचना पत्रक की एक प्रति प्राप्त होने की पुष्टि करता/करती हूँ।</p>

        <div className="grid grid-cols-3 gap-8 mt-16">
          <div className="space-y-8">
            <div className="font-bold">प्रतिभागी के हस्ताक्षर<input type="text" className="border-b border-black outline-none w-full bg-transparent mt-2" /></div>
            <div className="font-bold">गवाह के हस्ताक्षर<input type="text" className="border-b border-black outline-none w-full bg-transparent mt-2" /></div>
            <div className="font-bold">अन्वेषक के हस्ताक्षर<input type="text" className="border-b border-black outline-none w-full bg-transparent mt-2" /></div>
          </div>
          <div className="space-y-8">
            <div className="font-bold flex items-center gap-2">नाम <input type="text" className="border-b border-black outline-none w-full bg-transparent font-bold text-blue-800" value={data.patientNameHi} onChange={e => updateData('patientNameHi', e.target.value)} /></div>
            <div className="font-bold flex items-center gap-2">नाम <input type="text" className="border-b border-black outline-none w-full bg-transparent" /></div>
            <div className="font-bold flex items-center gap-2">नाम <input type="text" className="border-b border-black outline-none w-full bg-transparent" /></div>
          </div>
          <div className="space-y-8">
            <div className="font-bold flex items-center gap-2">दिनांक <input type="date" className="border-b border-black outline-none w-full bg-transparent" value={data.dateOfRegistration} onChange={e => updateData('dateOfRegistration', e.target.value)} /></div>
            <div className="font-bold flex items-center gap-2">दिनांक <input type="date" className="border-b border-black outline-none w-full bg-transparent" /></div>
            <div className="font-bold flex items-center gap-2">दिनांक <input type="date" className="border-b border-black outline-none w-full bg-transparent" /></div>
          </div>
        </div>
      </div>
    )}
  </div>
  );
};

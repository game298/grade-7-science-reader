import React, { useRef } from 'react';
import { usePatient } from '../../context/PatientContext';
import { selectionInputClass, useVacantFieldStyling } from './SelectionControls';

export const SummaryDataSheet = () => {
  const { data, updateData } = usePatient();
  const formRef = useRef<HTMLDivElement>(null);
  useVacantFieldStyling(formRef);
  return (
    <div ref={formRef} className="a4-page bg-white p-8 shadow-sm border border-gray-200 text-sm font-serif text-black space-y-6">
      <h1 className="text-center font-bold text-lg mb-2">CENTRAL COUNCIL FOR RESEARCH IN UNANI MEDICINE</h1>
      <h2 className="text-center font-bold mb-6">SUMMARY DATA SHEET</h2>
      <h3 className="text-center font-bold mb-8">Clinical Validation of a Unani Pharmacopoeial formulation Habb-e-Sadr in Zeequn Nafas (Bronchial Asthma).</h3>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="flex items-center gap-2">
          <span className="font-bold">Centre Name:</span>
          <input type="text" className="border-b border-black outline-none w-full" value={data.centreName} onChange={e => updateData('centreName', e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold">Reg. No.:</span>
          <input type="text" className="border-b border-black outline-none w-full" value={data.regNo} onChange={e => updateData('regNo', e.target.value)} />
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <span className="font-bold w-48">1. Name of the Patient:</span>
          <input type="text" className="border-b border-black outline-none flex-1" value={data.patientName} onChange={e => updateData('patientName', e.target.value)} />
        </div>
        
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 flex-1">
            <span className="font-bold w-48">2. Age:</span>
            <input type="text" className="border-b border-black outline-none flex-1" value={data.age} onChange={e => updateData('age', e.target.value)} />
          </div>
          <div className="flex items-center gap-2 flex-1">
            <span className="font-bold w-16">3. Sex:</span>
            <input type="text" className="border-b border-black outline-none flex-1" value={data.sex} onChange={e => updateData('sex', e.target.value)} />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-bold w-48">4. Address:</span>
          <input type="text" className="border-b border-black outline-none flex-1" value={data.address} onChange={e => updateData('address', e.target.value)} />
        </div>

        <div className="flex items-center gap-2">
          <span className="font-bold w-48">5. Diagnosis:</span>
          <input type="text" className="border-b border-black outline-none flex-1" />
        </div>

        <div className="flex items-center gap-2">
          <span className="font-bold w-48">6. Duration of illness:</span>
          <input type="text" className="border-b border-black outline-none flex-1" />
        </div>

        <div className="flex items-center gap-2">
          <span className="font-bold w-48">7. Date of starting treatment:</span>
          <input type="date" className="border-b border-black outline-none flex-1" />
        </div>

        <div className="flex items-center gap-2">
          <span className="font-bold w-48">8. Date of completion of treatment:</span>
          <input type="date" className="border-b border-black outline-none flex-1" value={data.dateOfCompletion} onChange={e => updateData('dateOfCompletion', e.target.value)} />
        </div>

        <div className="flex items-center gap-2">
          <span className="font-bold w-48">9. Total duration of treatment:</span>
          <input type="text" className="border-b border-black outline-none flex-1" />
        </div>

        <div className="space-y-4 pt-4">
          <span className="font-bold">10. ASSESSMENT OF RESULT:</span>
          <div className="flex items-center gap-12 ml-8">
            <label className="flex items-center gap-2">
              Cured <input type="radio" name="summary-result" className={selectionInputClass} />
            </label>
            <label className="flex items-center gap-2">
              Relieved <input type="radio" name="summary-result" className={selectionInputClass} />
            </label>
            <label className="flex items-center gap-2">
              Unchanged <input type="radio" name="summary-result" className={selectionInputClass} />
            </label>
            <label className="flex items-center gap-2">
              Worse <input type="radio" name="summary-result" className={selectionInputClass} />
            </label>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-4">
          <span className="font-bold w-64">11. Any adverse reaction observed:</span>
          <input type="text" className="border-b border-black outline-none flex-1" />
        </div>

        <div className="flex items-start gap-2 pt-4">
          <span className="font-bold w-24">12. Remarks:</span>
          <textarea className="border-b border-black outline-none flex-1 resize-none h-20" />
        </div>
      </div>

      <div className="mt-24 flex justify-between">
        <div className="text-center">
          <input type="text" className="border-b border-black outline-none w-64 mb-2 bg-transparent text-center" value={data.investigatorSignatureName} onChange={e => updateData('investigatorSignatureName', e.target.value)} />
          <div className="font-bold">Name & Signature of the Investigator</div>
        </div>
        <div className="text-center">
          <input type="text" className="border-b border-black outline-none w-64 mb-2 bg-transparent text-center" value={data.inchargeSignatureName} onChange={e => updateData('inchargeSignatureName', e.target.value)} />
          <div className="font-bold">Counter Signature of the Incharge</div>
        </div>
      </div>
    </div>
  );
};

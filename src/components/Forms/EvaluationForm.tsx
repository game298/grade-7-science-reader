import React, { useRef } from 'react';
import { usePatient } from '../../context/PatientContext';
import { selectionInputClass, useVacantFieldStyling } from './SelectionControls';

export const EvaluationForm = () => {
  const { data, updateData } = usePatient();
  const formRef = useRef<HTMLDivElement>(null);
  useVacantFieldStyling(formRef);

  return (
    <div ref={formRef} className="a4-page bg-white p-8 shadow-sm border border-gray-200 text-sm font-serif text-black space-y-8">
      <h1 className="text-center font-bold text-lg mb-8">GLOBAL EVALUATION</h1>

      <div className="space-y-4">
        <h2 className="font-bold text-base">Patient Global Assessment of Response to Therapy (PGART):</h2>
        <div className="flex items-center gap-8 ml-8">
          <label className="flex items-center gap-2">
            Poor <input type="radio" name="pgart" className={selectionInputClass} />
          </label>
          <label className="flex items-center gap-2">
            Satisfactory <input type="radio" name="pgart" className={selectionInputClass} />
          </label>
          <label className="flex items-center gap-2">
            Good <input type="radio" name="pgart" className={selectionInputClass} />
          </label>
          <label className="flex items-center gap-2">
            Excellent <input type="radio" name="pgart" className={selectionInputClass} />
          </label>
        </div>
      </div>

      <div className="space-y-4 pt-8">
        <h2 className="font-bold text-base">Investigator Global Assessment of Response to Therapy (IGART):</h2>
        <div className="flex items-center gap-8 ml-8">
          <label className="flex items-center gap-2">
            Not Effective <input type="radio" name="igart" className={selectionInputClass} />
          </label>
          <label className="flex items-center gap-2">
            Effective <input type="radio" name="igart" className={selectionInputClass} />
          </label>
          <label className="flex items-center gap-2">
            Very Effective <input type="radio" name="igart" className={selectionInputClass} />
          </label>
        </div>
      </div>

      <div className="space-y-4 pt-8">
        <div className="flex items-center gap-8">
          <h2 className="font-bold text-base">Patient completed study:</h2>
          <label className="flex items-center gap-2">
            Yes <input type="radio" name="patient-completed-study" className={selectionInputClass} />
          </label>
          <label className="flex items-center gap-2">
            No <input type="radio" name="patient-completed-study" className={selectionInputClass} />
          </label>
        </div>
      </div>

      <div className="space-y-2 pt-4">
        <h2 className="font-bold text-base">If No: Reason for drop out / Discontinuation</h2>
        <div className="ml-8 space-y-1">
          <div>1. Poor Compliance</div>
          <div>2. Lost to follow up</div>
          <div>3. Adverse event</div>
          <div>4. Abnormal Lab parameter</div>
          <div>5. Poor efficacy</div>
          <div>6. Concurrent illness</div>
          <div className="flex items-center gap-2">
            7. Any other reason: Give details: <input type="text" className="border-b border-black outline-none flex-1" />
          </div>
        </div>
      </div>

      <div className="pt-16">
        <table className="w-full border-collapse border border-black">
          <thead>
            <tr>
              <th className="border border-black p-2 text-left w-1/2">Name & Signature of the Investigator</th>
              <th className="border border-black p-2 text-left w-1/2">Counter Signature of the Incharge</th>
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
    </div>
  );
};

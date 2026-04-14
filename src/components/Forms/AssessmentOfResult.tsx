import React, { useRef } from 'react';
import { usePatient } from '../../context/PatientContext';
import { useVacantFieldStyling } from './SelectionControls';

export const AssessmentOfResult = () => {
  const { data, updateData } = usePatient();
  const formRef = useRef<HTMLDivElement>(null);
  useVacantFieldStyling(formRef);
  return (
    <div ref={formRef} className="a4-page bg-white p-8 shadow-sm border border-gray-200 text-sm font-serif text-black space-y-6">
      <div className="text-right font-bold text-base">Annexure -III</div>
      <h1 className="text-center font-bold text-lg mb-6">ASSESSMENT OF RESULT</h1>

      <div className="space-y-6 mb-8">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 flex-1">
            <span className="font-bold">S. No.:</span>
            <input type="text" className="border-b border-black outline-none flex-1" value={data.sNo} onChange={e => updateData('sNo', e.target.value)} />
          </div>
          <div className="flex items-center gap-2 flex-1">
            <span className="font-bold">Reg. No.:</span>
            <input type="text" className="border-b border-black outline-none flex-1" value={data.regNo} onChange={e => updateData('regNo', e.target.value)} />
          </div>
          <div className="flex items-center gap-2 flex-1">
            <span className="font-bold">Date of Registration:</span>
            <input type="date" className="border-b border-black outline-none flex-1" value={data.dateOfRegistration} onChange={e => updateData('dateOfRegistration', e.target.value)} />
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 flex-[3]">
            <span className="font-bold">Name:</span>
            <input type="text" className="border-b border-black outline-none flex-1" value={data.patientName} onChange={e => updateData('patientName', e.target.value)} />
          </div>
          <div className="flex items-center gap-2 flex-1">
            <span className="font-bold">Age:</span>
            <input type="text" className="border-b border-black outline-none w-16 text-center" value={data.age} onChange={e => updateData('age', e.target.value)} />
            <span>Years</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold">Sex:</span>
            <span className="ml-2">{data.sex}</span>
          </div>
        </div>
      </div>

      <table className="w-full border-collapse border border-black mb-8 text-center">
        <thead>
          <tr>
            <th className="border border-black p-2 w-16" rowSpan={2}>S. No.</th>
            <th className="border border-black p-2" rowSpan={2}>Parameters</th>
            <th className="border border-black p-2" colSpan={4}>Score</th>
          </tr>
          <tr>
            <th className="border border-black p-2">Baseline</th>
            <th className="border border-black p-2">
              1<sup>st</sup> FU<br/>
              <span className="font-normal">(2<sup>nd</sup> week)</span>
            </th>
            <th className="border border-black p-2">
              2<sup>nd</sup> FU<br/>
              <span className="font-normal">(4<sup>th</sup> week)</span>
            </th>
            <th className="border border-black p-2">
              3<sup>rd</sup> FU<br/>
              <span className="font-normal">(6<sup>th</sup> week)</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-black p-2">1.</td>
            <td className="border border-black p-2 text-left">Score</td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold text-center" colSpan={2}>Total</td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
            <td className="border border-black p-2"><input type="text" className="w-full outline-none text-center" /></td>
          </tr>
        </tbody>
      </table>

      <div className="space-y-4 mb-12">
        <div className="flex items-center gap-2">
          <span className="font-bold">Reduction in Score:</span>
          <input type="text" className="border-b border-black outline-none flex-1" />
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold">RESULT:</span>
          <input type="text" className="border-b border-black outline-none flex-1" />
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold">Percentage Efficacy:</span>
          <input type="text" className="border-b border-black outline-none w-64" />
        </div>
      </div>
    </div>
  );
};

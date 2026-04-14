import React, { createContext, useContext, useState } from 'react';

export interface PatientData {
  centreName: string;
  sNo: string;
  regNo: string;
  dateOfScreening: string;
  dateOfRegistration: string;
  dateOfFollowUp: string;
  dateOfLastVisit: string;
  dateOfStartingTreatment: string;
  dateOfStoppingTreatment: string;
  dateOfCompletion: string;
  patientName: string;
  patientNameHi: string;
  fatherName: string;
  fatherNameHi: string;
  consentContactPerson: string;
  consentContactPersonHi: string;
  witnessName: string;
  witnessNameHi: string;
  investigatorName: string;
  investigatorNameHi: string;
  principalInvestigatorInstitute: string;
  principalInvestigatorAddress: string;
  principalInvestigatorTelephone: string;
  principalInvestigatorFax: string;
  principalInvestigatorEmail: string;
  coInvestigatorName: string;
  coInvestigatorInstitute: string;
  coInvestigatorAddress: string;
  coInvestigatorTelephone: string;
  coInvestigatorFax: string;
  coInvestigatorEmail: string;
  participantSignatureName: string;
  participantSignatureNameHi: string;
  witnessSignatureName: string;
  witnessSignatureNameHi: string;
  investigatorSignatureName: string;
  investigatorSignatureNameHi: string;
  inchargeSignatureName: string;
  participantConsentDate: string;
  witnessConsentDate: string;
  investigatorConsentDate: string;
  age: string;
  sex: string;
  maritalStatus: string;
  education: string;
  occupation: string;
  relativePhone: string;
  income: string;
  email: string;
  natureOfWork: string;
  socioEconomicStatus: string;
  address: string;
  contactNo: string;
  mizaj: string;
}

interface PatientContextType {
  data: PatientData;
  updateData: (field: keyof PatientData, value: string) => void;
  setBulkData: (values: Partial<PatientData>) => void;
  resetData: () => void;
  draftFields: Record<string, string>;
  getDraftValue: (field: string) => string;
  setDraftValue: (field: string, value: string) => void;
  setBulkDraftValues: (values: Record<string, string>) => void;
}

const defaultData: PatientData = {
  centreName: 'RRIUM New Delhi',
  sNo: '',
  regNo: '',
  dateOfScreening: '',
  dateOfRegistration: '',
  dateOfFollowUp: '',
  dateOfLastVisit: '',
  dateOfStartingTreatment: '',
  dateOfStoppingTreatment: '',
  dateOfCompletion: '',
  patientName: '',
  patientNameHi: '',
  fatherName: '',
  fatherNameHi: '',
  consentContactPerson: '',
  consentContactPersonHi: '',
  witnessName: '',
  witnessNameHi: '',
  investigatorName: '',
  investigatorNameHi: '',
  principalInvestigatorInstitute: 'Regional Research Institute of Unani Medicine, New Delhi',
  principalInvestigatorAddress: 'D-11 Abul Fazal Enclave, Jamia Nagar, New Delhi - 110025',
  principalInvestigatorTelephone: '26952759',
  principalInvestigatorFax: '011-28522965',
  principalInvestigatorEmail: '',
  coInvestigatorName: '',
  coInvestigatorInstitute: 'Regional Research Institute of Unani Medicine, New Delhi',
  coInvestigatorAddress: 'D-11 Abul Fazal Enclave, Jamia Nagar, New Delhi - 110025',
  coInvestigatorTelephone: '26952759',
  coInvestigatorFax: '011-28522966',
  coInvestigatorEmail: '',
  participantSignatureName: '',
  participantSignatureNameHi: '',
  witnessSignatureName: '',
  witnessSignatureNameHi: '',
  investigatorSignatureName: '',
  investigatorSignatureNameHi: '',
  inchargeSignatureName: '',
  participantConsentDate: '',
  witnessConsentDate: '',
  investigatorConsentDate: '',
  age: '',
  sex: '',
  maritalStatus: '',
  education: '',
  occupation: '',
  relativePhone: '',
  income: '',
  email: '',
  natureOfWork: '',
  socioEconomicStatus: '',
  address: '',
  contactNo: '',
  mizaj: '',
};

const PatientContext = createContext<PatientContextType>({
  data: defaultData,
  updateData: () => {},
  setBulkData: () => {},
  resetData: () => {},
  draftFields: {},
  getDraftValue: () => '',
  setDraftValue: () => {},
  setBulkDraftValues: () => {},
});

export const usePatient = () => useContext(PatientContext);

export const PatientProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PatientData>(defaultData);
  const [draftFields, setDraftFields] = useState<Record<string, string>>({});

  const transliterate = async (text: string): Promise<string> => {
    if (!text) return '';
    try {
      const words = text.split(' ');
      const transliteratedWords = await Promise.all(words.map(async (word) => {
        if (!word.trim()) return word;
        const response = await fetch(`https://inputtools.google.com/request?text=${encodeURIComponent(word)}&itc=hi-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8&app=demopage`);
        const resData = await response.json();
        if (resData[0] === 'SUCCESS' && resData[1][0][1][0]) {
          return resData[1][0][1][0];
        }
        return word;
      }));
      return transliteratedWords.join(' ');
    } catch (error) {
      console.error('Transliteration error:', error);
      return text;
    }
  };

  const updateData = (field: keyof PatientData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));

    // Auto-transliterate names
    if (field === 'patientName' || field === 'fatherName') {
      const hiField = field === 'patientName' ? 'patientNameHi' : 'fatherNameHi';
      transliterate(value).then(hiValue => {
        setData(prev => ({ ...prev, [hiField]: hiValue }));
      });
    }
  };

  const setBulkData = (values: Partial<PatientData>) => {
    setData(prev => ({ ...prev, ...values }));
  };

  const getDraftValue = (field: string) => draftFields[field] || '';

  const setDraftValue = (field: string, value: string) => {
    setDraftFields((prev) => ({ ...prev, [field]: value }));
  };

  const setBulkDraftValues = (values: Record<string, string>) => {
    setDraftFields(values || {});
  };

  const resetData = () => {
    setData(defaultData);
    setDraftFields({});
  };

  return (
    <PatientContext.Provider value={{ data, updateData, setBulkData, resetData, draftFields, getDraftValue, setDraftValue, setBulkDraftValues }}>
      {children}
    </PatientContext.Provider>
  );
};

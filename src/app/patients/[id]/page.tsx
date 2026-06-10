'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { patientsApi, vitalsApi, notesApi, labResultsApi } from '@/lib/api';
import PatientHeader from '@/components/PatientHeader';
import VitalsChart from '@/components/VitalsChart';
import ClinicalNotes from '@/components/ClinicalNotes';
import type { Patient, VitalSign, LabResult, Medication, ClinicalNote } from '@/types/clinical';

const MOCK_PATIENT: Patient = {
  id: 'p-101',
  mrn: 'MRN-2024-0101',
  firstName: 'Maria',
  lastName: 'Garcia',
  dateOfBirth: '1968-03-15',
  gender: 'female',
  phone: '(555) 234-5678',
  email: 'maria.garcia@email.com',
  address: { line1: '1234 Oak Street', city: 'Springfield', state: 'IL', postalCode: '62704' },
  insurance: { provider: 'BlueCross BlueShield', planName: 'PPO Gold', memberId: 'BC-445566', groupNumber: 'GRP-112', effectiveDate: '2024-01-01', copay: 25 },
  allergies: [
    { id: 'a1', substance: 'Penicillin', reaction: 'Anaphylaxis', severity: 'life-threatening', status: 'active', onsetDate: '1995-01-01', verifiedBy: 'Dr. Johnson' },
    { id: 'a2', substance: 'Sulfa drugs', reaction: 'Rash, hives', severity: 'moderate', status: 'active', onsetDate: '2010-06-15' },
  ],
  conditions: [
    { id: 'c1', code: 'E11.9', codeSystem: 'ICD-10', description: 'Type 2 diabetes mellitus', status: 'active', onsetDate: '2018-06-01', severity: 'moderate', category: 'problem-list' },
    { id: 'c2', code: 'I10', codeSystem: 'ICD-10', description: 'Essential hypertension', status: 'active', onsetDate: '2019-02-15', severity: 'mild', category: 'problem-list' },
    { id: 'c3', code: 'E78.5', codeSystem: 'ICD-10', description: 'Hyperlipidemia, unspecified', status: 'active', onsetDate: '2020-01-10', category: 'problem-list' },
  ],
  medications: [
    { id: 'm1', name: 'Metformin', genericName: 'Metformin HCl', dosage: '1000mg', route: 'oral', frequency: 'Twice daily', prescribedDate: '2018-06-15', prescribedBy: 'Dr. Chen', status: 'active', refillsRemaining: 3, pharmacy: 'CVS #4521' },
    { id: 'm2', name: 'Lisinopril', dosage: '20mg', route: 'oral', frequency: 'Once daily', prescribedDate: '2019-03-01', prescribedBy: 'Dr. Chen', status: 'active', refillsRemaining: 5 },
    { id: 'm3', name: 'Atorvastatin', genericName: 'Atorvastatin calcium', dosage: '40mg', route: 'oral', frequency: 'Once daily at bedtime', prescribedDate: '2020-02-01', prescribedBy: 'Dr. Chen', status: 'active', refillsRemaining: 2 },
    { id: 'm4', name: 'Aspirin', dosage: '81mg', route: 'oral', frequency: 'Once daily', prescribedDate: '2020-02-01', prescribedBy: 'Dr. Chen', status: 'active' },
  ],
  status: 'active',
  lastVisit: '2024-01-02',
  nextAppointment: '2024-01-15',
  primaryProviderId: 'dr-1',
};

const MOCK_VITALS: VitalSign[] = [
  { id: 'v1', patientId: 'p-101', timestamp: '2024-01-02T10:30:00Z', systolicBP: 138, diastolicBP: 88, heartRate: 78, temperature: 98.4, temperatureUnit: 'F', respiratoryRate: 16, oxygenSaturation: 97, weight: 172, weightUnit: 'lbs', height: 64, heightUnit: 'in', painLevel: 2, recordedBy: 'RN Martinez' },
  { id: 'v2', patientId: 'p-101', timestamp: '2023-12-01T09:15:00Z', systolicBP: 142, diastolicBP: 90, heartRate: 82, temperature: 98.6, temperatureUnit: 'F', respiratoryRate: 18, oxygenSaturation: 96, weight: 175, weightUnit: 'lbs', height: 64, heightUnit: 'in', painLevel: 0, recordedBy: 'RN Smith' },
  { id: 'v3', patientId: 'p-101', timestamp: '2023-10-15T14:00:00Z', systolicBP: 145, diastolicBP: 92, heartRate: 80, temperature: 98.2, temperatureUnit: 'F', respiratoryRate: 16, oxygenSaturation: 98, weight: 178, weightUnit: 'lbs', height: 64, heightUnit: 'in', painLevel: 3, recordedBy: 'RN Martinez' },
  { id: 'v4', patientId: 'p-101', timestamp: '2023-08-20T11:00:00Z', systolicBP: 150, diastolicBP: 95, heartRate: 85, temperature: 98.8, temperatureUnit: 'F', respiratoryRate: 18, oxygenSaturation: 97, weight: 180, weightUnit: 'lbs', height: 64, heightUnit: 'in', painLevel: 0, recordedBy: 'RN Johnson' },
  { id: 'v5', patientId: 'p-101', timestamp: '2023-06-10T09:45:00Z', systolicBP: 148, diastolicBP: 94, heartRate: 84, temperature: 98.6, temperatureUnit: 'F', respiratoryRate: 17, oxygenSaturation: 97, weight: 182, weightUnit: 'lbs', height: 64, heightUnit: 'in', painLevel: 1, recordedBy: 'RN Smith' },
  { id: 'v6', patientId: 'p-101', timestamp: '2023-04-05T10:00:00Z', systolicBP: 155, diastolicBP: 96, heartRate: 88, temperature: 98.4, temperatureUnit: 'F', respiratoryRate: 16, oxygenSaturation: 96, weight: 185, weightUnit: 'lbs', height: 64, heightUnit: 'in', painLevel: 0, recordedBy: 'RN Martinez' },
];

const MOCK_LAB_RESULTS: LabResult[] = [
  { id: 'lr1', patientId: 'p-101', orderId: 'o-1', testName: 'HbA1c', value: '7.2', unit: '%', referenceRange: '4.0-5.6', flag: 'abnormal', collectedAt: '2024-01-02T08:00:00Z', resultedAt: '2024-01-03T14:00:00Z', performingLab: 'Quest Diagnostics' },
  { id: 'lr2', patientId: 'p-101', orderId: 'o-1', testName: 'Fasting Glucose', value: '156', unit: 'mg/dL', referenceRange: '70-100', flag: 'abnormal', collectedAt: '2024-01-02T08:00:00Z', resultedAt: '2024-01-03T14:00:00Z', performingLab: 'Quest Diagnostics' },
  { id: 'lr3', patientId: 'p-101', orderId: 'o-2', testName: 'Total Cholesterol', value: '210', unit: 'mg/dL', referenceRange: '<200', flag: 'abnormal', collectedAt: '2024-01-02T08:00:00Z', resultedAt: '2024-01-03T14:00:00Z', performingLab: 'Quest Diagnostics' },
  { id: 'lr4', patientId: 'p-101', orderId: 'o-2', testName: 'LDL', value: '130', unit: 'mg/dL', referenceRange: '<100', flag: 'abnormal', collectedAt: '2024-01-02T08:00:00Z', resultedAt: '2024-01-03T14:00:00Z', performingLab: 'Quest Diagnostics' },
  { id: 'lr5', patientId: 'p-101', orderId: 'o-2', testName: 'HDL', value: '52', unit: 'mg/dL', referenceRange: '>40', flag: 'normal', collectedAt: '2024-01-02T08:00:00Z', resultedAt: '2024-01-03T14:00:00Z', performingLab: 'Quest Diagnostics' },
  { id: 'lr6', patientId: 'p-101', orderId: 'o-3', testName: 'Creatinine', value: '0.9', unit: 'mg/dL', referenceRange: '0.6-1.2', flag: 'normal', collectedAt: '2024-01-02T08:00:00Z', resultedAt: '2024-01-03T14:00:00Z', performingLab: 'Quest Diagnostics' },
  { id: 'lr7', patientId: 'p-101', orderId: 'o-3', testName: 'eGFR', value: '78', unit: 'mL/min', referenceRange: '>60', flag: 'normal', collectedAt: '2024-01-02T08:00:00Z', resultedAt: '2024-01-03T14:00:00Z', performingLab: 'Quest Diagnostics' },
];

const MOCK_NOTES: ClinicalNote[] = [
  {
    id: 'n1', patientId: 'p-101', encounterId: 'enc-1', type: 'progress', status: 'final',
    subjective: 'Patient reports improved blood sugar control with current regimen. Checking BG 2x daily, most readings 120-160. Occasional post-meal spikes to 200. Denies hypoglycemic episodes. Compliant with diet modifications. Reports mild bilateral knee pain with walking, worse at end of day.',
    objective: 'Alert, oriented, NAD. BP 138/88, HR 78, Temp 98.4F. BMI 29.5. HEENT: PERRLA, oropharynx clear. Lungs: CTA bilaterally. CV: RRR, no murmurs. Abdomen: soft, non-tender. Extremities: no edema. Feet exam: DP pulses 2+ bilaterally, sensation intact to monofilament.',
    assessment: '1. Type 2 DM - suboptimal control, HbA1c 7.2% (improved from 7.8%)\n2. HTN - at goal on current medications\n3. Hyperlipidemia - LDL above target',
    plan: '1. Continue Metformin 1000mg BID\n2. Continue Lisinopril 20mg daily\n3. Increase Atorvastatin to 80mg daily\n4. Repeat lipid panel in 3 months\n5. Diabetes educator referral for carb counting\n6. Follow up in 3 months',
    diagnosisCodes: [
      { code: 'E11.65', system: 'ICD-10', description: 'Type 2 DM with hyperglycemia', isPrimary: true },
      { code: 'I10', system: 'ICD-10', description: 'Essential hypertension', isPrimary: false },
    ],
    procedureCodes: [{ code: '99214', system: 'CPT', description: 'Office visit, established, moderate complexity' }],
    authorId: 'dr-1', authorName: 'Dr. Sarah Chen',
    createdAt: '2024-01-02T11:00:00Z', updatedAt: '2024-01-02T11:30:00Z', signedAt: '2024-01-02T15:00:00Z',
  },
];

const TABS = ['Vitals', 'Lab Results', 'Medications', 'Notes', 'Imaging', 'Care Plan'] as const;
type TabName = (typeof TABS)[number];

export default function PatientChartPage() {
  const params = useParams();
  const patientId = params.id as string;
  const [activeTab, setActiveTab] = useState<TabName>('Vitals');

  const { data: patient } = useQuery({
    queryKey: ['patient', patientId],
    queryFn: () => patientsApi.get(patientId),
    placeholderData: MOCK_PATIENT,
  });

  const { data: vitals } = useQuery({
    queryKey: ['vitals', patientId],
    queryFn: () => vitalsApi.list(patientId),
    placeholderData: MOCK_VITALS,
  });

  const { data: labResults } = useQuery({
    queryKey: ['lab-results', patientId],
    queryFn: () => labResultsApi.list(patientId),
    placeholderData: MOCK_LAB_RESULTS,
  });

  const displayPatient = patient || MOCK_PATIENT;
  const displayVitals = vitals || MOCK_VITALS;
  const displayLabResults = labResults || MOCK_LAB_RESULTS;

  return (
    <div className="space-y-6">
      <PatientHeader patient={displayPatient} />

      {/* Tabs */}
      <div className="border-b border-surface-border">
        <nav className="-mb-px flex space-x-6">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'border-clinical-600 text-clinical-600'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'Vitals' && (
          <div className="space-y-6">
            <VitalsChart vitals={displayVitals} />

            {/* Latest Vitals */}
            {displayVitals.length > 0 && (
              <div className="card">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">Latest Vitals</h3>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
                  {[
                    { label: 'Blood Pressure', value: `${displayVitals[0].systolicBP}/${displayVitals[0].diastolicBP}`, unit: 'mmHg' },
                    { label: 'Heart Rate', value: displayVitals[0].heartRate, unit: 'bpm' },
                    { label: 'Temperature', value: displayVitals[0].temperature, unit: `°${displayVitals[0].temperatureUnit}` },
                    { label: 'Respiratory Rate', value: displayVitals[0].respiratoryRate, unit: '/min' },
                    { label: 'O2 Saturation', value: displayVitals[0].oxygenSaturation, unit: '%' },
                    { label: 'Weight', value: displayVitals[0].weight, unit: displayVitals[0].weightUnit },
                    { label: 'Pain Level', value: `${displayVitals[0].painLevel}/10`, unit: '' },
                  ].map((item) => (
                    <div key={item.label} className="rounded-lg border border-surface-border p-3 text-center">
                      <p className="text-xs font-medium text-gray-500">{item.label}</p>
                      <p className="mt-1 text-lg font-bold text-gray-900">
                        {item.value}
                        <span className="ml-1 text-xs font-normal text-gray-500">{item.unit}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'Lab Results' && (
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Laboratory Results</h3>
              <button className="btn-primary text-sm">Order Labs</button>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-border">
                  <th className="pb-2 text-left text-xs font-semibold uppercase text-gray-500">Test</th>
                  <th className="pb-2 text-left text-xs font-semibold uppercase text-gray-500">Result</th>
                  <th className="pb-2 text-left text-xs font-semibold uppercase text-gray-500">Reference</th>
                  <th className="pb-2 text-left text-xs font-semibold uppercase text-gray-500">Flag</th>
                  <th className="pb-2 text-left text-xs font-semibold uppercase text-gray-500">Date</th>
                </tr>
              </thead>
              <tbody>
                {displayLabResults.map((result) => (
                  <tr key={result.id} className="border-b border-surface-border last:border-0">
                    <td className="py-3 text-sm font-medium text-gray-900">{result.testName}</td>
                    <td className={`py-3 text-sm font-semibold ${result.flag === 'abnormal' ? 'text-red-600' : result.flag === 'critical' ? 'text-red-800' : 'text-gray-900'}`}>
                      {result.value} {result.unit}
                    </td>
                    <td className="py-3 text-sm text-gray-500">{result.referenceRange}</td>
                    <td className="py-3">
                      {result.flag && result.flag !== 'normal' && (
                        <span className={`badge ${result.flag === 'critical' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>
                          {result.flag}
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-sm text-gray-500">
                      {new Date(result.resultedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'Medications' && (
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Active Medications</h3>
              <button className="btn-primary text-sm">New Prescription</button>
            </div>
            <div className="space-y-4">
              {displayPatient.medications.filter((m) => m.status === 'active').map((med: Medication) => (
                <div key={med.id} className="flex items-start gap-4 rounded-lg border border-surface-border p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-clinical-100">
                    <svg className="h-5 w-5 text-clinical-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m20.893 13.393-1.135-1.135a2.252 2.252 0 0 1-.421-.585l-1.08-2.16a.414.414 0 0 0-.663-.107.827.827 0 0 1-.812.21l-1.273-.363a.89.89 0 0 0-.738 1.595l.587.39c.59.395.674 1.23.172 1.732l-.2.2c-.212.212-.33.498-.33.796v.41c0 .409-.11.809-.32 1.158l-1.315 2.191a2.11 2.11 0 0 1-1.81 1.025 1.055 1.055 0 0 1-1.055-1.055v-1.172c0-.92-.56-1.747-1.414-2.089l-.655-.261a2.25 2.25 0 0 1-1.383-2.46l.007-.042a2.25 2.25 0 0 1 .29-.787l.09-.15a2.25 2.25 0 0 1 2.37-1.048l1.178.236c.016.003.032.007.048.011" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-gray-900">{med.name}</p>
                      {med.genericName && <span className="text-xs text-gray-500">({med.genericName})</span>}
                    </div>
                    <p className="mt-1 text-sm text-gray-700">
                      {med.dosage} {med.route} &mdash; {med.frequency}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                      <span>Prescribed: {new Date(med.prescribedDate).toLocaleDateString()}</span>
                      <span>By: {med.prescribedBy}</span>
                      {med.refillsRemaining !== undefined && (
                        <span className={med.refillsRemaining <= 1 ? 'text-amber-600 font-medium' : ''}>
                          Refills: {med.refillsRemaining}
                        </span>
                      )}
                      {med.pharmacy && <span>Pharmacy: {med.pharmacy}</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn-secondary text-xs">Renew</button>
                    <button className="btn-secondary text-xs">Edit</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Notes' && (
          <ClinicalNotes patientId={patientId} initialNotes={MOCK_NOTES} />
        )}

        {activeTab === 'Imaging' && (
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Imaging Results</h3>
              <button className="btn-primary text-sm">Order Imaging</button>
            </div>
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <svg className="h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75a1.5 1.5 0 0 0-1.5 1.5v13.5a1.5 1.5 0 0 0 1.5 1.5Z" />
              </svg>
              <p className="mt-4 text-sm text-gray-500">No imaging results on file</p>
              <button className="btn-primary mt-4 text-sm">Order Imaging Study</button>
            </div>
          </div>
        )}

        {activeTab === 'Care Plan' && (
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Care Plan</h3>
              <button className="btn-primary text-sm">Edit Care Plan</button>
            </div>
            <div className="space-y-6">
              {displayPatient.conditions.filter((c) => c.status === 'active').map((condition) => (
                <div key={condition.id} className="rounded-lg border border-surface-border p-4">
                  <div className="flex items-center gap-2">
                    <span className="badge bg-blue-100 text-blue-700">{condition.code}</span>
                    <h4 className="text-sm font-semibold text-gray-900">{condition.description}</h4>
                    {condition.severity && (
                      <span className={`badge ${
                        condition.severity === 'severe' ? 'bg-red-100 text-red-700' :
                        condition.severity === 'moderate' ? 'bg-amber-100 text-amber-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {condition.severity}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    Onset: {new Date(condition.onsetDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </p>
                  <div className="mt-3 rounded-md bg-gray-50 p-3">
                    <p className="text-xs font-medium text-gray-500 uppercase">Treatment Goals</p>
                    <ul className="mt-1 list-disc pl-4 text-sm text-gray-700 space-y-1">
                      <li>Monitor and manage with current medication regimen</li>
                      <li>Follow up every 3 months</li>
                      <li>Patient education on lifestyle modifications</li>
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

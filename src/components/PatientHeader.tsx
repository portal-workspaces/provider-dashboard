'use client';

import type { Patient } from '@/types/clinical';

function calculateAge(dateOfBirth: string): number {
  const dob = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

function SeverityIndicator({ severity }: { severity: string }) {
  const styles: Record<string, string> = {
    'life-threatening': 'bg-red-600 text-white',
    severe: 'bg-red-500 text-white',
    moderate: 'bg-amber-100 text-amber-800',
    mild: 'bg-yellow-100 text-yellow-800',
  };
  return <span className={`badge text-[10px] ${styles[severity] || 'bg-gray-100 text-gray-600'}`}>{severity}</span>;
}

interface PatientHeaderProps {
  patient: Patient;
}

export default function PatientHeader({ patient }: PatientHeaderProps) {
  const age = calculateAge(patient.dateOfBirth);
  const activeAllergies = patient.allergies.filter((a) => a.status === 'active');
  const activeConditions = patient.conditions.filter((c) => c.status === 'active');

  return (
    <div className="card border-l-4 border-l-clinical-600">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        {/* Patient Identity */}
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-clinical-100 text-lg font-bold text-clinical-700">
            {patient.firstName[0]}
            {patient.lastName[0]}
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {patient.lastName}, {patient.firstName}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-gray-500">
              <span>{age} y/o {patient.gender}</span>
              <span className="text-gray-300">|</span>
              <span>
                DOB: {new Date(patient.dateOfBirth).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}
              </span>
              <span className="text-gray-300">|</span>
              <span className="font-mono text-xs font-medium text-gray-600">{patient.mrn}</span>
              {patient.phone && (
                <>
                  <span className="text-gray-300">|</span>
                  <span>{patient.phone}</span>
                </>
              )}
            </div>
            {patient.address && (
              <p className="mt-1 text-xs text-gray-400">
                {patient.address.line1}, {patient.address.city}, {patient.address.state} {patient.address.postalCode}
              </p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2">
          <button className="btn-primary text-sm">
            <svg className="mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
            </svg>
            New Note
          </button>
          <button className="btn-secondary text-sm">Orders</button>
          <button className="btn-secondary text-sm">Messages</button>
        </div>
      </div>

      {/* Allergies Banner */}
      <div className={`mt-4 rounded-lg p-3 ${activeAllergies.length > 0 ? 'border border-red-200 bg-red-50' : 'border border-green-200 bg-green-50'}`}>
        <div className="flex items-center gap-2">
          {activeAllergies.length > 0 ? (
            <svg className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
            </svg>
          ) : (
            <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          )}
          <span className={`text-sm font-semibold ${activeAllergies.length > 0 ? 'text-red-800' : 'text-green-800'}`}>
            {activeAllergies.length > 0 ? 'ALLERGIES' : 'NKDA (No Known Drug Allergies)'}
          </span>
        </div>
        {activeAllergies.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {activeAllergies.map((allergy) => (
              <div key={allergy.id} className="flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1.5 shadow-sm ring-1 ring-red-200">
                <span className="text-sm font-semibold text-red-700">{allergy.substance}</span>
                <span className="text-xs text-red-500">({allergy.reaction})</span>
                <SeverityIndicator severity={allergy.severity} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Problems & Insurance */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Active Problems */}
        <div className="rounded-lg border border-surface-border p-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Active Problems</h3>
          {activeConditions.length > 0 ? (
            <ul className="mt-2 space-y-1.5">
              {activeConditions.map((condition) => (
                <li key={condition.id} className="flex items-center gap-2 text-sm">
                  <span className="font-mono text-xs text-clinical-600">{condition.code}</span>
                  <span className="text-gray-700">{condition.description}</span>
                  {condition.severity && (
                    <span className={`badge text-[10px] ${
                      condition.severity === 'severe' ? 'bg-red-100 text-red-700' :
                      condition.severity === 'moderate' ? 'bg-amber-100 text-amber-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {condition.severity}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-gray-400">No active conditions</p>
          )}
        </div>

        {/* Insurance */}
        <div className="rounded-lg border border-surface-border p-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Insurance</h3>
          <div className="mt-2 space-y-1">
            <p className="text-sm font-medium text-gray-900">{patient.insurance.provider}</p>
            <p className="text-sm text-gray-600">{patient.insurance.planName}</p>
            <div className="flex gap-4 text-xs text-gray-500">
              <span>Member ID: <span className="font-mono">{patient.insurance.memberId}</span></span>
              {patient.insurance.groupNumber && (
                <span>Group: <span className="font-mono">{patient.insurance.groupNumber}</span></span>
              )}
              {patient.insurance.copay !== undefined && (
                <span>Copay: ${patient.insurance.copay}</span>
              )}
            </div>
            <p className="text-xs text-gray-400">
              Effective: {new Date(patient.insurance.effectiveDate).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { notesApi, codeSearchApi } from '@/lib/api';
import type { ClinicalNote, DiagnosisCode, ProcedureCode } from '@/types/clinical';

interface ClinicalNotesProps {
  patientId: string;
  initialNotes: ClinicalNote[];
}

interface NoteFormData {
  type: ClinicalNote['type'];
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

function NoteStatusBadge({ status }: { status: ClinicalNote['status'] }) {
  const styles: Record<ClinicalNote['status'], string> = {
    draft: 'bg-amber-100 text-amber-700',
    final: 'bg-green-100 text-green-700',
    amended: 'bg-blue-100 text-blue-700',
    'entered-in-error': 'bg-red-100 text-red-700',
  };
  return <span className={`badge ${styles[status]}`}>{status}</span>;
}

function NoteTypeBadge({ type }: { type: ClinicalNote['type'] }) {
  const styles: Record<ClinicalNote['type'], string> = {
    progress: 'bg-blue-50 text-blue-700',
    consult: 'bg-purple-50 text-purple-700',
    procedure: 'bg-cyan-50 text-cyan-700',
    discharge: 'bg-green-50 text-green-700',
    telephone: 'bg-amber-50 text-amber-700',
    referral: 'bg-orange-50 text-orange-700',
  };
  return <span className={`badge ${styles[type]}`}>{type}</span>;
}

export default function ClinicalNotes({ patientId, initialNotes }: ClinicalNotesProps) {
  const [isComposing, setIsComposing] = useState(false);
  const [expandedNote, setExpandedNote] = useState<string | null>(null);
  const [icdSearch, setIcdSearch] = useState('');
  const [cptSearch, setCptSearch] = useState('');
  const [selectedDiagnoses, setSelectedDiagnoses] = useState<DiagnosisCode[]>([]);
  const [selectedProcedures, setSelectedProcedures] = useState<ProcedureCode[]>([]);

  const { data: notesResponse } = useQuery({
    queryKey: ['notes', patientId],
    queryFn: () => notesApi.list(patientId),
    placeholderData: { data: initialNotes, total: initialNotes.length, page: 1, pageSize: 25, totalPages: 1 },
  });

  const notes = notesResponse?.data || initialNotes;

  const { data: icdResults } = useQuery({
    queryKey: ['icd10-search', icdSearch],
    queryFn: () => codeSearchApi.searchICD10(icdSearch),
    enabled: icdSearch.length >= 2,
    placeholderData: icdSearch.length >= 2 ? [
      { code: 'E11.65', system: 'ICD-10' as const, description: 'Type 2 DM with hyperglycemia', isPrimary: false },
      { code: 'E11.9', system: 'ICD-10' as const, description: 'Type 2 diabetes mellitus without complications', isPrimary: false },
      { code: 'E11.22', system: 'ICD-10' as const, description: 'Type 2 DM with diabetic chronic kidney disease', isPrimary: false },
    ] : [],
  });

  const { data: cptResults } = useQuery({
    queryKey: ['cpt-search', cptSearch],
    queryFn: () => codeSearchApi.searchCPT(cptSearch),
    enabled: cptSearch.length >= 2,
    placeholderData: cptSearch.length >= 2 ? [
      { code: '99213', system: 'CPT' as const, description: 'Office visit, established, low complexity' },
      { code: '99214', system: 'CPT' as const, description: 'Office visit, established, moderate complexity' },
      { code: '99215', system: 'CPT' as const, description: 'Office visit, established, high complexity' },
    ] : [],
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<NoteFormData>({
    defaultValues: {
      type: 'progress',
      subjective: '',
      objective: '',
      assessment: '',
      plan: '',
    },
  });

  const onSubmit = (data: NoteFormData) => {
    console.log('Submitting note:', { ...data, diagnosisCodes: selectedDiagnoses, procedureCodes: selectedProcedures });
    setIsComposing(false);
    reset();
    setSelectedDiagnoses([]);
    setSelectedProcedures([]);
  };

  const addDiagnosis = (dx: DiagnosisCode) => {
    if (!selectedDiagnoses.find((d) => d.code === dx.code)) {
      setSelectedDiagnoses([...selectedDiagnoses, { ...dx, isPrimary: selectedDiagnoses.length === 0 }]);
    }
    setIcdSearch('');
  };

  const removeDiagnosis = (code: string) => {
    setSelectedDiagnoses(selectedDiagnoses.filter((d) => d.code !== code));
  };

  const addProcedure = (proc: ProcedureCode) => {
    if (!selectedProcedures.find((p) => p.code === proc.code)) {
      setSelectedProcedures([...selectedProcedures, proc]);
    }
    setCptSearch('');
  };

  const removeProcedure = (code: string) => {
    setSelectedProcedures(selectedProcedures.filter((p) => p.code !== code));
  };

  return (
    <div className="space-y-6">
      {/* Compose Button */}
      {!isComposing && (
        <button className="btn-primary" onClick={() => setIsComposing(true)}>
          <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Clinical Note
        </button>
      )}

      {/* Note Composition Form (SOAP Format) */}
      {isComposing && (
        <div className="card border-clinical-200 bg-clinical-50/20">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">New Clinical Note (SOAP)</h3>
            <select {...register('type')} className="input w-auto">
              <option value="progress">Progress Note</option>
              <option value="consult">Consult Note</option>
              <option value="procedure">Procedure Note</option>
              <option value="telephone">Telephone Note</option>
              <option value="referral">Referral Note</option>
            </select>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Subjective */}
            <div>
              <label className="label">
                <span className="inline-flex items-center gap-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded bg-blue-100 text-[10px] font-bold text-blue-700">S</span>
                  Subjective
                </span>
              </label>
              <textarea
                {...register('subjective', { required: 'Subjective section is required' })}
                className="input min-h-[100px]"
                placeholder="Chief complaint, history of present illness, review of systems, patient-reported symptoms..."
              />
              {errors.subjective && <p className="mt-1 text-xs text-red-600">{errors.subjective.message}</p>}
            </div>

            {/* Objective */}
            <div>
              <label className="label">
                <span className="inline-flex items-center gap-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded bg-green-100 text-[10px] font-bold text-green-700">O</span>
                  Objective
                </span>
              </label>
              <textarea
                {...register('objective', { required: 'Objective section is required' })}
                className="input min-h-[100px]"
                placeholder="Vital signs, physical exam findings, diagnostic test results, observations..."
              />
              {errors.objective && <p className="mt-1 text-xs text-red-600">{errors.objective.message}</p>}
            </div>

            {/* Assessment */}
            <div>
              <label className="label">
                <span className="inline-flex items-center gap-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded bg-amber-100 text-[10px] font-bold text-amber-700">A</span>
                  Assessment
                </span>
              </label>
              <textarea
                {...register('assessment', { required: 'Assessment section is required' })}
                className="input min-h-[80px]"
                placeholder="Clinical assessment, differential diagnoses, clinical reasoning..."
              />
              {errors.assessment && <p className="mt-1 text-xs text-red-600">{errors.assessment.message}</p>}
            </div>

            {/* Plan */}
            <div>
              <label className="label">
                <span className="inline-flex items-center gap-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded bg-purple-100 text-[10px] font-bold text-purple-700">P</span>
                  Plan
                </span>
              </label>
              <textarea
                {...register('plan', { required: 'Plan section is required' })}
                className="input min-h-[100px]"
                placeholder="Treatment plan, medications, orders, follow-up, patient education..."
              />
              {errors.plan && <p className="mt-1 text-xs text-red-600">{errors.plan.message}</p>}
            </div>

            {/* Diagnosis Code Search */}
            <div className="rounded-lg border border-surface-border bg-white p-4">
              <h4 className="text-sm font-semibold text-gray-700">ICD-10 Diagnosis Codes</h4>
              <div className="relative mt-2">
                <input
                  type="text"
                  value={icdSearch}
                  onChange={(e) => setIcdSearch(e.target.value)}
                  className="input"
                  placeholder="Search ICD-10 codes (e.g., diabetes, E11)..."
                />
                {icdSearch.length >= 2 && icdResults && icdResults.length > 0 && (
                  <div className="absolute z-10 mt-1 w-full rounded-lg border border-surface-border bg-white shadow-lg">
                    {icdResults.map((dx) => (
                      <button
                        key={dx.code}
                        type="button"
                        onClick={() => addDiagnosis(dx)}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50"
                      >
                        <span className="font-mono text-xs font-medium text-clinical-600">{dx.code}</span>
                        <span className="text-gray-700">{dx.description}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {selectedDiagnoses.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedDiagnoses.map((dx) => (
                    <span key={dx.code} className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-xs">
                      <span className="font-mono font-medium text-blue-700">{dx.code}</span>
                      <span className="text-blue-600">{dx.description}</span>
                      {dx.isPrimary && <span className="badge bg-blue-200 text-blue-800 text-[9px]">Primary</span>}
                      <button type="button" onClick={() => removeDiagnosis(dx.code)} className="ml-1 text-blue-400 hover:text-blue-600">
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Procedure Code Search */}
            <div className="rounded-lg border border-surface-border bg-white p-4">
              <h4 className="text-sm font-semibold text-gray-700">CPT Procedure Codes</h4>
              <div className="relative mt-2">
                <input
                  type="text"
                  value={cptSearch}
                  onChange={(e) => setCptSearch(e.target.value)}
                  className="input"
                  placeholder="Search CPT codes (e.g., office visit, 99214)..."
                />
                {cptSearch.length >= 2 && cptResults && cptResults.length > 0 && (
                  <div className="absolute z-10 mt-1 w-full rounded-lg border border-surface-border bg-white shadow-lg">
                    {cptResults.map((proc) => (
                      <button
                        key={proc.code}
                        type="button"
                        onClick={() => addProcedure(proc)}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50"
                      >
                        <span className="font-mono text-xs font-medium text-purple-600">{proc.code}</span>
                        <span className="text-gray-700">{proc.description}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {selectedProcedures.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedProcedures.map((proc) => (
                    <span key={proc.code} className="inline-flex items-center gap-1 rounded-md bg-purple-50 px-2 py-1 text-xs">
                      <span className="font-mono font-medium text-purple-700">{proc.code}</span>
                      <span className="text-purple-600">{proc.description}</span>
                      <button type="button" onClick={() => removeProcedure(proc.code)} className="ml-1 text-purple-400 hover:text-purple-600">
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 border-t border-surface-border pt-4">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => { setIsComposing(false); reset(); setSelectedDiagnoses([]); setSelectedProcedures([]); }}
              >
                Cancel
              </button>
              <button type="submit" className="btn-secondary">
                Save as Draft
              </button>
              <button type="submit" className="btn-primary">
                Sign &amp; Submit
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Notes List */}
      <div className="space-y-4">
        {notes.map((note) => {
          const isExpanded = expandedNote === note.id;
          return (
            <div key={note.id} className="card">
              <div
                className="flex cursor-pointer items-start justify-between"
                onClick={() => setExpandedNote(isExpanded ? null : note.id)}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-lg bg-clinical-100">
                    <svg className="h-4 w-4 text-clinical-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                    </svg>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <NoteTypeBadge type={note.type} />
                      <NoteStatusBadge status={note.status} />
                    </div>
                    <p className="mt-1 text-sm text-gray-900">
                      {note.authorName} &mdash;{' '}
                      {new Date(note.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      {' at '}
                      {new Date(note.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </p>
                    {note.signedAt && (
                      <p className="text-xs text-green-600">
                        Signed: {new Date(note.signedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
                <svg
                  className={`h-5 w-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                </svg>
              </div>

              {isExpanded && (
                <div className="mt-4 space-y-4 border-t border-surface-border pt-4">
                  {/* SOAP Sections */}
                  {[
                    { label: 'Subjective', content: note.subjective, color: 'blue' },
                    { label: 'Objective', content: note.objective, color: 'green' },
                    { label: 'Assessment', content: note.assessment, color: 'amber' },
                    { label: 'Plan', content: note.plan, color: 'purple' },
                  ].map(({ label, content, color }) => (
                    <div key={label}>
                      <h4 className="flex items-center gap-1.5 text-sm font-semibold text-gray-700">
                        <span className={`flex h-5 w-5 items-center justify-center rounded bg-${color}-100 text-[10px] font-bold text-${color}-700`}>
                          {label[0]}
                        </span>
                        {label}
                      </h4>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-gray-600 leading-relaxed">{content}</p>
                    </div>
                  ))}

                  {/* Codes */}
                  {note.diagnosisCodes.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase text-gray-500">Diagnosis Codes</h4>
                      <div className="mt-1 flex flex-wrap gap-2">
                        {note.diagnosisCodes.map((dx) => (
                          <span key={dx.code} className="badge bg-blue-50 text-blue-700">
                            {dx.code} - {dx.description}
                            {dx.isPrimary && <span className="ml-1 text-[9px] font-bold">(Primary)</span>}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {note.procedureCodes.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase text-gray-500">Procedure Codes</h4>
                      <div className="mt-1 flex flex-wrap gap-2">
                        {note.procedureCodes.map((proc) => (
                          <span key={proc.code} className="badge bg-purple-50 text-purple-700">
                            {proc.code} - {proc.description}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {notes.length === 0 && (
          <div className="card text-center py-12">
            <p className="text-sm text-gray-500">No clinical notes on file.</p>
            <button className="btn-primary mt-4 text-sm" onClick={() => setIsComposing(true)}>
              Create First Note
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

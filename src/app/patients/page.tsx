'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  createColumnHelper,
  flexRender,
  type SortingState,
  type ColumnFiltersState,
} from '@tanstack/react-table';
import Link from 'next/link';
import { patientsApi } from '@/lib/api';
import type { Patient } from '@/types/clinical';

const MOCK_PATIENTS: Patient[] = [
  {
    id: 'p-101', mrn: 'MRN-2024-0101', firstName: 'Maria', lastName: 'Garcia',
    dateOfBirth: '1968-03-15', gender: 'female', phone: '(555) 234-5678',
    insurance: { provider: 'BlueCross', planName: 'PPO Gold', memberId: 'BC-445566', effectiveDate: '2024-01-01' },
    allergies: [{ id: 'a1', substance: 'Penicillin', reaction: 'Anaphylaxis', severity: 'life-threatening', status: 'active' }],
    conditions: [
      { id: 'c1', code: 'E11.9', codeSystem: 'ICD-10', description: 'Type 2 diabetes mellitus', status: 'active', onsetDate: '2018-06-01', category: 'problem-list' },
      { id: 'c2', code: 'I10', codeSystem: 'ICD-10', description: 'Essential hypertension', status: 'active', onsetDate: '2019-02-15', category: 'problem-list' },
    ],
    medications: [], status: 'active', lastVisit: '2024-01-02', nextAppointment: '2024-01-15',
  },
  {
    id: 'p-102', mrn: 'MRN-2024-0102', firstName: 'James', lastName: 'Wilson',
    dateOfBirth: '1955-11-22', gender: 'male', phone: '(555) 345-6789',
    insurance: { provider: 'Aetna', planName: 'HMO Select', memberId: 'AE-778899', effectiveDate: '2023-07-01' },
    allergies: [],
    conditions: [
      { id: 'c3', code: 'I25.10', codeSystem: 'ICD-10', description: 'Coronary artery disease', status: 'active', onsetDate: '2020-04-10', category: 'problem-list' },
    ],
    medications: [], status: 'active', lastVisit: '2024-01-10', nextAppointment: '2024-01-15',
  },
  {
    id: 'p-103', mrn: 'MRN-2024-0103', firstName: 'Emily', lastName: 'Rodriguez',
    dateOfBirth: '1990-07-08', gender: 'female', phone: '(555) 456-7890',
    insurance: { provider: 'UnitedHealth', planName: 'Choice Plus', memberId: 'UH-112233', effectiveDate: '2024-01-01' },
    allergies: [{ id: 'a2', substance: 'Sulfa drugs', reaction: 'Rash', severity: 'moderate', status: 'active' }],
    conditions: [
      { id: 'c4', code: 'F41.1', codeSystem: 'ICD-10', description: 'Generalized anxiety disorder', status: 'active', onsetDate: '2021-09-15', category: 'problem-list' },
    ],
    medications: [], status: 'active', lastVisit: '2023-12-20', nextAppointment: '2024-01-15',
  },
  {
    id: 'p-104', mrn: 'MRN-2024-0104', firstName: 'Robert', lastName: 'Kim',
    dateOfBirth: '1972-01-30', gender: 'male', phone: '(555) 567-8901',
    insurance: { provider: 'Cigna', planName: 'Open Access Plus', memberId: 'CI-334455', effectiveDate: '2023-10-01' },
    allergies: [
      { id: 'a3', substance: 'Aspirin', reaction: 'GI bleeding', severity: 'severe', status: 'active' },
      { id: 'a4', substance: 'Ibuprofen', reaction: 'GI bleeding', severity: 'severe', status: 'active' },
    ],
    conditions: [
      { id: 'c5', code: 'I10', codeSystem: 'ICD-10', description: 'Essential hypertension', status: 'active', onsetDate: '2017-03-20', category: 'problem-list' },
      { id: 'c6', code: 'E78.5', codeSystem: 'ICD-10', description: 'Hyperlipidemia', status: 'active', onsetDate: '2019-11-05', category: 'problem-list' },
    ],
    medications: [], status: 'active', lastVisit: '2024-01-08', nextAppointment: '2024-01-15',
  },
  {
    id: 'p-105', mrn: 'MRN-2024-0105', firstName: 'Sarah', lastName: 'Thompson',
    dateOfBirth: '1985-05-12', gender: 'female', phone: '(555) 678-9012',
    insurance: { provider: 'BlueCross', planName: 'HMO Basic', memberId: 'BC-556677', effectiveDate: '2024-01-01' },
    allergies: [],
    conditions: [
      { id: 'c7', code: 'J45.20', codeSystem: 'ICD-10', description: 'Mild intermittent asthma', status: 'active', onsetDate: '2015-08-01', category: 'problem-list' },
    ],
    medications: [], status: 'active', lastVisit: '2023-11-15', nextAppointment: '2024-02-01',
  },
  {
    id: 'p-106', mrn: 'MRN-2024-0106', firstName: 'John', lastName: "O'Brien",
    dateOfBirth: '1948-09-03', gender: 'male', phone: '(555) 789-0123',
    insurance: { provider: 'Medicare', planName: 'Part B', memberId: 'MC-889900', effectiveDate: '2013-09-01' },
    allergies: [{ id: 'a5', substance: 'Codeine', reaction: 'Nausea/vomiting', severity: 'moderate', status: 'active' }],
    conditions: [
      { id: 'c8', code: 'M17.11', codeSystem: 'ICD-10', description: 'Primary osteoarthritis, right knee', status: 'active', onsetDate: '2019-06-01', category: 'problem-list' },
      { id: 'c9', code: 'E11.9', codeSystem: 'ICD-10', description: 'Type 2 diabetes mellitus', status: 'active', onsetDate: '2010-01-15', category: 'problem-list' },
      { id: 'c10', code: 'N18.3', codeSystem: 'ICD-10', description: 'Chronic kidney disease, stage 3', status: 'active', onsetDate: '2022-03-01', category: 'problem-list' },
    ],
    medications: [], status: 'active', lastVisit: '2024-01-12', nextAppointment: '2024-01-22',
  },
  {
    id: 'p-107', mrn: 'MRN-2024-0107', firstName: 'Amy', lastName: 'Patel',
    dateOfBirth: '1995-12-20', gender: 'female', phone: '(555) 890-1234',
    insurance: { provider: 'UnitedHealth', planName: 'EPO Standard', memberId: 'UH-223344', effectiveDate: '2023-09-01' },
    allergies: [],
    conditions: [
      { id: 'c11', code: 'N94.6', codeSystem: 'ICD-10', description: 'Dysmenorrhea', status: 'active', onsetDate: '2022-01-01', category: 'problem-list' },
    ],
    medications: [], status: 'active', lastVisit: '2023-12-05', nextAppointment: '2024-03-05',
  },
  {
    id: 'p-108', mrn: 'MRN-2024-0108', firstName: 'Carlos', lastName: 'Mendez',
    dateOfBirth: '1960-04-18', gender: 'male', phone: '(555) 901-2345',
    insurance: { provider: 'Aetna', planName: 'PPO Premium', memberId: 'AE-667788', effectiveDate: '2024-01-01' },
    allergies: [{ id: 'a6', substance: 'Latex', reaction: 'Contact dermatitis', severity: 'moderate', status: 'active' }],
    conditions: [
      { id: 'c12', code: 'K21.0', codeSystem: 'ICD-10', description: 'GERD with esophagitis', status: 'active', onsetDate: '2021-07-01', category: 'problem-list' },
      { id: 'c13', code: 'G47.33', codeSystem: 'ICD-10', description: 'Obstructive sleep apnea', status: 'active', onsetDate: '2020-02-15', category: 'problem-list' },
    ],
    medications: [], status: 'active', lastVisit: '2024-01-05', nextAppointment: '2024-01-15',
  },
];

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

const columnHelper = createColumnHelper<Patient>();

export default function PatientsPage() {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const { data: patientsResponse } = useQuery({
    queryKey: ['patients'],
    queryFn: () => patientsApi.list({ pageSize: 100 }),
    placeholderData: { data: MOCK_PATIENTS, total: MOCK_PATIENTS.length, page: 1, pageSize: 100, totalPages: 1 },
  });

  const patients = patientsResponse?.data || MOCK_PATIENTS;

  const columns = useMemo(
    () => [
      columnHelper.accessor((row) => `${row.lastName}, ${row.firstName}`, {
        id: 'name',
        header: 'Patient Name',
        cell: (info) => (
          <Link
            href={`/patients/${info.row.original.id}`}
            className="font-medium text-clinical-600 hover:text-clinical-700 hover:underline"
          >
            {info.getValue()}
          </Link>
        ),
      }),
      columnHelper.accessor('mrn', {
        header: 'MRN',
        cell: (info) => <span className="font-mono text-sm text-gray-600">{info.getValue()}</span>,
      }),
      columnHelper.accessor('dateOfBirth', {
        header: 'DOB / Age',
        cell: (info) => (
          <div>
            <span className="text-sm text-gray-900">
              {new Date(info.getValue()).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}
            </span>
            <span className="ml-2 text-xs text-gray-500">({calculateAge(info.getValue())} y/o)</span>
          </div>
        ),
      }),
      columnHelper.accessor('lastVisit', {
        header: 'Last Visit',
        cell: (info) => {
          const value = info.getValue();
          return value ? (
            <span className="text-sm text-gray-600">
              {new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          ) : (
            <span className="text-sm text-gray-400">--</span>
          );
        },
      }),
      columnHelper.accessor('nextAppointment', {
        header: 'Next Appointment',
        cell: (info) => {
          const value = info.getValue();
          return value ? (
            <span className="text-sm text-gray-600">
              {new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          ) : (
            <span className="text-sm text-gray-400">Not scheduled</span>
          );
        },
      }),
      columnHelper.accessor('conditions', {
        header: 'Active Conditions',
        enableSorting: false,
        cell: (info) => {
          const conditions = info.getValue().filter((c) => c.status === 'active');
          if (conditions.length === 0) return <span className="text-sm text-gray-400">None</span>;
          return (
            <div className="flex flex-wrap gap-1">
              {conditions.slice(0, 2).map((c) => (
                <span key={c.id} className="badge bg-blue-50 text-blue-700">
                  {c.description.length > 25 ? c.description.substring(0, 25) + '...' : c.description}
                </span>
              ))}
              {conditions.length > 2 && (
                <span className="badge bg-gray-100 text-gray-600">+{conditions.length - 2} more</span>
              )}
            </div>
          );
        },
      }),
      columnHelper.accessor('allergies', {
        header: 'Allergies',
        enableSorting: false,
        cell: (info) => {
          const allergies = info.getValue().filter((a) => a.status === 'active');
          if (allergies.length === 0) return <span className="text-sm text-green-600">NKDA</span>;
          return (
            <div className="flex flex-wrap gap-1">
              {allergies.map((a) => (
                <span key={a.id} className="allergy-tag">
                  {a.substance}
                </span>
              ))}
            </div>
          );
        },
      }),
    ],
    [],
  );

  const table = useReactTable({
    data: patients,
    columns,
    state: { sorting, columnFilters, globalFilter },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 10 },
    },
    globalFilterFn: (row, _columnId, filterValue: string) => {
      const search = filterValue.toLowerCase();
      const patient = row.original;
      return (
        patient.firstName.toLowerCase().includes(search) ||
        patient.lastName.toLowerCase().includes(search) ||
        patient.mrn.toLowerCase().includes(search) ||
        patient.conditions.some((c) => c.description.toLowerCase().includes(search))
      );
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patient Roster</h1>
          <p className="mt-1 text-sm text-gray-500">{patients.length} active patients</p>
        </div>
        <button className="btn-primary">
          <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Patient
        </button>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <svg
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
            <input
              type="text"
              placeholder="Search patients by name, MRN, or condition..."
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="input pl-10"
              data-testid="patient-search"
            />
          </div>
          <select
            className="input w-auto"
            onChange={(e) => {
              const value = e.target.value;
              if (value === 'all') {
                setColumnFilters([]);
              } else {
                setColumnFilters([{ id: 'allergies', value }]);
              }
            }}
          >
            <option value="all">All patients</option>
            <option value="has-allergies">Has allergies</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full" data-testid="patients-table">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b border-surface-border bg-gray-50">
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                      onClick={header.column.getToggleSortingHandler()}
                      style={{ cursor: header.column.getCanSort() ? 'pointer' : 'default' }}
                    >
                      <div className="flex items-center gap-1">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getIsSorted() === 'asc' && (
                          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
                          </svg>
                        )}
                        {header.column.getIsSorted() === 'desc' && (
                          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                          </svg>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-surface-border transition-colors hover:bg-gray-50 last:border-0"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
              {table.getRowModel().rows.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-gray-500">
                    No patients found matching your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-surface-border px-4 py-3">
          <p className="text-sm text-gray-500">
            Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} to{' '}
            {Math.min(
              (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
              table.getFilteredRowModel().rows.length,
            )}{' '}
            of {table.getFilteredRowModel().rows.length} patients
          </p>
          <div className="flex items-center gap-2" data-testid="pagination">
            <button
              className="btn-secondary text-xs"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </button>
            <span className="text-sm text-gray-600">
              Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
            </span>
            <button
              className="btn-secondary text-xs"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

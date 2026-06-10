'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardApi, scheduleApi } from '@/lib/api';
import type { Appointment, CriticalAlert, DashboardStats } from '@/types/clinical';

const MOCK_STATS: DashboardStats = {
  todayAppointments: 18,
  patientsInQueue: 4,
  pendingOrders: 7,
  criticalAlerts: 2,
  unreadMessages: 5,
  pendingLabResults: 12,
};

const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-1',
    patientId: 'p-101',
    patientName: 'Maria Garcia',
    providerId: 'dr-1',
    providerName: 'Dr. Sarah Chen',
    startTime: '2024-01-15T09:00:00Z',
    endTime: '2024-01-15T09:30:00Z',
    type: 'follow-up',
    status: 'checked-in',
    reasonForVisit: 'Diabetes management follow-up',
    roomNumber: '3A',
  },
  {
    id: 'apt-2',
    patientId: 'p-102',
    patientName: 'James Wilson',
    providerId: 'dr-1',
    providerName: 'Dr. Sarah Chen',
    startTime: '2024-01-15T09:30:00Z',
    endTime: '2024-01-15T10:00:00Z',
    type: 'urgent',
    status: 'scheduled',
    reasonForVisit: 'Acute chest pain evaluation',
  },
  {
    id: 'apt-3',
    patientId: 'p-103',
    patientName: 'Emily Rodriguez',
    providerId: 'dr-1',
    providerName: 'Dr. Sarah Chen',
    startTime: '2024-01-15T10:00:00Z',
    endTime: '2024-01-15T10:30:00Z',
    type: 'annual-wellness',
    status: 'confirmed',
    reasonForVisit: 'Annual physical examination',
  },
  {
    id: 'apt-4',
    patientId: 'p-104',
    patientName: 'Robert Kim',
    providerId: 'dr-1',
    providerName: 'Dr. Sarah Chen',
    startTime: '2024-01-15T10:30:00Z',
    endTime: '2024-01-15T11:00:00Z',
    type: 'follow-up',
    status: 'scheduled',
    reasonForVisit: 'Hypertension medication review',
  },
  {
    id: 'apt-5',
    patientId: 'p-105',
    patientName: 'Sarah Thompson',
    providerId: 'dr-1',
    providerName: 'Dr. Sarah Chen',
    startTime: '2024-01-15T11:00:00Z',
    endTime: '2024-01-15T11:30:00Z',
    type: 'telehealth',
    status: 'scheduled',
    reasonForVisit: 'Anxiety medication follow-up',
  },
];

const MOCK_ALERTS: CriticalAlert[] = [
  {
    id: 'alert-1',
    type: 'critical-lab',
    severity: 'critical',
    patientId: 'p-201',
    patientName: 'Thomas Anderson',
    message: 'Potassium level critically high: 6.2 mEq/L (ref: 3.5-5.0)',
    createdAt: '2024-01-15T08:15:00Z',
    acknowledged: false,
  },
  {
    id: 'alert-2',
    type: 'abnormal-vital',
    severity: 'critical',
    patientId: 'p-102',
    patientName: 'James Wilson',
    message: 'Blood pressure reading 190/110 mmHg at triage',
    createdAt: '2024-01-15T08:45:00Z',
    acknowledged: false,
  },
  {
    id: 'alert-3',
    type: 'allergy-interaction',
    severity: 'warning',
    patientId: 'p-305',
    patientName: 'Linda Chen',
    message: 'Prescribed amoxicillin conflicts with documented penicillin allergy',
    createdAt: '2024-01-15T07:30:00Z',
    acknowledged: false,
  },
  {
    id: 'alert-4',
    type: 'overdue-order',
    severity: 'warning',
    patientId: 'p-410',
    patientName: 'David Park',
    message: 'MRI lumbar spine ordered 14 days ago - not yet scheduled',
    createdAt: '2024-01-15T06:00:00Z',
    acknowledged: false,
  },
];

const PATIENT_QUEUE = [
  { id: 'p-101', name: 'Maria Garcia', reason: 'Diabetes follow-up', waitTime: '12 min', room: '3A', status: 'In Room' as const },
  { id: 'p-106', name: 'John O\'Brien', reason: 'Lab review', waitTime: '25 min', room: '--', status: 'Waiting' as const },
  { id: 'p-107', name: 'Amy Patel', reason: 'Medication refill', waitTime: '8 min', room: '2B', status: 'In Room' as const },
  { id: 'p-108', name: 'Carlos Mendez', reason: 'Post-surgical follow-up', waitTime: '35 min', room: '--', status: 'Waiting' as const },
];

function StatCard({ label, value, icon, color }: { label: string; value: number; icon: React.ReactNode; color: string }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}

function AppointmentTypeColor(type: Appointment['type']): string {
  const colors: Record<Appointment['type'], string> = {
    'new-patient': 'bg-purple-100 text-purple-700 border-purple-200',
    'follow-up': 'bg-blue-100 text-blue-700 border-blue-200',
    'annual-wellness': 'bg-green-100 text-green-700 border-green-200',
    'urgent': 'bg-red-100 text-red-700 border-red-200',
    'telehealth': 'bg-cyan-100 text-cyan-700 border-cyan-200',
    'procedure': 'bg-amber-100 text-amber-700 border-amber-200',
    'lab-only': 'bg-gray-100 text-gray-700 border-gray-200',
  };
  return colors[type];
}

function StatusBadge({ status }: { status: Appointment['status'] }) {
  const styles: Record<Appointment['status'], string> = {
    'scheduled': 'bg-blue-50 text-blue-700',
    'confirmed': 'bg-indigo-50 text-indigo-700',
    'checked-in': 'bg-green-50 text-green-700',
    'in-progress': 'bg-amber-50 text-amber-700',
    'completed': 'bg-gray-50 text-gray-600',
    'no-show': 'bg-red-50 text-red-700',
    'cancelled': 'bg-gray-100 text-gray-500',
  };

  return (
    <span className={`badge ${styles[status]}`}>
      {status.replace('-', ' ')}
    </span>
  );
}

export default function DashboardPage() {
  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardApi.getStats,
    placeholderData: MOCK_STATS,
  });

  const { data: alerts } = useQuery({
    queryKey: ['critical-alerts'],
    queryFn: dashboardApi.getCriticalAlerts,
    placeholderData: MOCK_ALERTS,
  });

  const { data: appointments } = useQuery({
    queryKey: ['today-schedule'],
    queryFn: () => scheduleApi.getAppointments({ date: new Date().toISOString().split('T')[0] }),
    placeholderData: MOCK_APPOINTMENTS,
  });

  const displayStats = stats || MOCK_STATS;
  const displayAlerts = alerts || MOCK_ALERTS;
  const displayAppointments = appointments || MOCK_APPOINTMENTS;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Good morning, Dr. Chen</h1>
        <p className="mt-1 text-sm text-gray-500">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Today's Appointments"
          value={displayStats.todayAppointments}
          color="bg-clinical-100"
          icon={
            <svg className="h-6 w-6 text-clinical-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 9v9.75" />
            </svg>
          }
        />
        <StatCard
          label="Patients in Queue"
          value={displayStats.patientsInQueue}
          color="bg-amber-100"
          icon={
            <svg className="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
            </svg>
          }
        />
        <StatCard
          label="Pending Orders"
          value={displayStats.pendingOrders}
          color="bg-purple-100"
          icon={
            <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15a2.25 2.25 0 0 1 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
            </svg>
          }
        />
        <StatCard
          label="Critical Alerts"
          value={displayStats.criticalAlerts}
          color="bg-red-100"
          icon={
            <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Today's Schedule */}
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Today&apos;s Schedule</h2>
            <a href="/schedule" className="text-sm font-medium text-clinical-600 hover:text-clinical-700">
              View full schedule
            </a>
          </div>
          <div className="space-y-3">
            {displayAppointments.map((apt) => (
              <div
                key={apt.id}
                className="flex items-center gap-4 rounded-lg border border-surface-border p-3 transition-colors hover:bg-gray-50"
              >
                <div className="w-16 text-center">
                  <p className="text-sm font-semibold text-gray-900">
                    {new Date(apt.startTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                  </p>
                </div>
                <div className={`rounded-md border px-2 py-1 text-xs font-medium ${AppointmentTypeColor(apt.type)}`}>
                  {apt.type.replace('-', ' ')}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900">{apt.patientName}</p>
                  <p className="truncate text-xs text-gray-500">{apt.reasonForVisit}</p>
                </div>
                <StatusBadge status={apt.status} />
                {apt.roomNumber && (
                  <span className="text-xs font-medium text-gray-500">Room {apt.roomNumber}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Patient Queue */}
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Patient Queue</h2>
            <span className="badge bg-amber-100 text-amber-700">{PATIENT_QUEUE.length} waiting</span>
          </div>
          <div className="space-y-3">
            {PATIENT_QUEUE.map((patient) => (
              <div key={patient.id} className="flex items-center gap-3 rounded-lg border border-surface-border p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-clinical-100 text-xs font-semibold text-clinical-700">
                  {patient.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900">{patient.name}</p>
                  <p className="truncate text-xs text-gray-500">{patient.reason}</p>
                </div>
                <div className="text-right">
                  <span className={`badge ${patient.status === 'In Room' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                    {patient.status}
                  </span>
                  <p className="mt-1 text-xs text-gray-400">{patient.waitTime}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Critical Alerts */}
      <div className="card border-red-200 bg-red-50/30">
        <div className="mb-4 flex items-center gap-2">
          <svg className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
          </svg>
          <h2 className="text-lg font-semibold text-red-900">Critical Alerts</h2>
          <span className="badge bg-red-100 text-red-800">{displayAlerts.filter(a => !a.acknowledged).length} unresolved</span>
        </div>
        <div className="space-y-3">
          {displayAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`flex items-start gap-3 rounded-lg border p-3 ${
                alert.severity === 'critical'
                  ? 'border-red-300 bg-white'
                  : 'border-amber-300 bg-white'
              }`}
            >
              <div className={`mt-0.5 h-2 w-2 flex-shrink-0 rounded-full ${
                alert.severity === 'critical' ? 'bg-red-500' : 'bg-amber-500'
              }`} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-900">{alert.patientName}</span>
                  <span className={`badge ${
                    alert.severity === 'critical' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {alert.severity}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-gray-700">{alert.message}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {new Date(alert.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                </p>
              </div>
              <button className="btn-secondary text-xs">Acknowledge</button>
            </div>
          ))}
        </div>
      </div>

      {/* Pending Orders Summary */}
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Pending Orders</h2>
          <a href="/orders" className="text-sm font-medium text-clinical-600 hover:text-clinical-700">
            View all orders
          </a>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-surface-border p-4 text-center">
            <p className="text-2xl font-bold text-clinical-700">5</p>
            <p className="text-sm text-gray-500">Lab Orders</p>
            <p className="mt-1 text-xs text-amber-600">2 awaiting results</p>
          </div>
          <div className="rounded-lg border border-surface-border p-4 text-center">
            <p className="text-2xl font-bold text-clinical-700">3</p>
            <p className="text-sm text-gray-500">Imaging Orders</p>
            <p className="mt-1 text-xs text-amber-600">1 not yet scheduled</p>
          </div>
          <div className="rounded-lg border border-surface-border p-4 text-center">
            <p className="text-2xl font-bold text-clinical-700">2</p>
            <p className="text-sm text-gray-500">Referrals</p>
            <p className="mt-1 text-xs text-amber-600">1 pending acceptance</p>
          </div>
        </div>
      </div>
    </div>
  );
}

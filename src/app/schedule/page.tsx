'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { scheduleApi } from '@/lib/api';
import type { Appointment, AppointmentType, AppointmentStatus } from '@/types/clinical';

const MOCK_APPOINTMENTS: Appointment[] = [
  { id: 'apt-1', patientId: 'p-101', patientName: 'Maria Garcia', providerId: 'dr-1', providerName: 'Dr. Sarah Chen', startTime: '2024-01-15T08:00:00', endTime: '2024-01-15T08:30:00', type: 'follow-up', status: 'completed', reasonForVisit: 'Diabetes management follow-up', roomNumber: '3A' },
  { id: 'apt-2', patientId: 'p-102', patientName: 'James Wilson', providerId: 'dr-1', providerName: 'Dr. Sarah Chen', startTime: '2024-01-15T08:30:00', endTime: '2024-01-15T09:00:00', type: 'urgent', status: 'in-progress', reasonForVisit: 'Acute chest pain evaluation', roomNumber: '1A' },
  { id: 'apt-3', patientId: 'p-103', patientName: 'Emily Rodriguez', providerId: 'dr-1', providerName: 'Dr. Sarah Chen', startTime: '2024-01-15T09:00:00', endTime: '2024-01-15T09:45:00', type: 'annual-wellness', status: 'checked-in', reasonForVisit: 'Annual physical examination', roomNumber: '2B' },
  { id: 'apt-4', patientId: 'p-104', patientName: 'Robert Kim', providerId: 'dr-1', providerName: 'Dr. Sarah Chen', startTime: '2024-01-15T09:45:00', endTime: '2024-01-15T10:15:00', type: 'follow-up', status: 'confirmed', reasonForVisit: 'Hypertension medication review' },
  { id: 'apt-5', patientId: 'p-105', patientName: 'Sarah Thompson', providerId: 'dr-1', providerName: 'Dr. Sarah Chen', startTime: '2024-01-15T10:15:00', endTime: '2024-01-15T10:45:00', type: 'telehealth', status: 'scheduled', reasonForVisit: 'Anxiety medication follow-up' },
  { id: 'apt-6', patientId: 'p-109', patientName: 'Michael Brown', providerId: 'dr-1', providerName: 'Dr. Sarah Chen', startTime: '2024-01-15T10:45:00', endTime: '2024-01-15T11:15:00', type: 'new-patient', status: 'confirmed', reasonForVisit: 'New patient intake - back pain' },
  { id: 'apt-7', patientId: 'p-110', patientName: 'Lisa Wang', providerId: 'dr-1', providerName: 'Dr. Sarah Chen', startTime: '2024-01-15T11:15:00', endTime: '2024-01-15T11:45:00', type: 'follow-up', status: 'scheduled', reasonForVisit: 'Thyroid function follow-up' },
  { id: 'apt-8', patientId: 'p-111', patientName: 'David Park', providerId: 'dr-1', providerName: 'Dr. Sarah Chen', startTime: '2024-01-15T13:00:00', endTime: '2024-01-15T13:30:00', type: 'procedure', status: 'scheduled', reasonForVisit: 'Joint injection - right knee' },
  { id: 'apt-9', patientId: 'p-112', patientName: 'Karen Johnson', providerId: 'dr-1', providerName: 'Dr. Sarah Chen', startTime: '2024-01-15T13:30:00', endTime: '2024-01-15T14:00:00', type: 'follow-up', status: 'scheduled', reasonForVisit: 'Post-surgical wound check' },
  { id: 'apt-10', patientId: 'p-113', patientName: 'Thomas Lee', providerId: 'dr-1', providerName: 'Dr. Sarah Chen', startTime: '2024-01-15T14:00:00', endTime: '2024-01-15T14:30:00', type: 'follow-up', status: 'scheduled', reasonForVisit: 'COPD management review' },
  { id: 'apt-11', patientId: 'p-114', patientName: 'Nancy Davis', providerId: 'dr-1', providerName: 'Dr. Sarah Chen', startTime: '2024-01-15T14:30:00', endTime: '2024-01-15T15:00:00', type: 'telehealth', status: 'scheduled', reasonForVisit: 'Depression screening follow-up' },
  { id: 'apt-12', patientId: 'p-115', patientName: 'Steven Martinez', providerId: 'dr-1', providerName: 'Dr. Sarah Chen', startTime: '2024-01-15T15:00:00', endTime: '2024-01-15T15:45:00', type: 'new-patient', status: 'scheduled', reasonForVisit: 'New patient - chronic fatigue' },
];

const APPOINTMENT_TYPE_COLORS: Record<AppointmentType, { bg: string; text: string; border: string; dot: string }> = {
  'new-patient': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', dot: 'bg-purple-500' },
  'follow-up': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' },
  'annual-wellness': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500' },
  'urgent': { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500' },
  'telehealth': { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200', dot: 'bg-cyan-500' },
  'procedure': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
  'lab-only': { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200', dot: 'bg-gray-500' },
};

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  'scheduled': 'bg-blue-100 text-blue-700',
  'confirmed': 'bg-indigo-100 text-indigo-700',
  'checked-in': 'bg-green-100 text-green-700',
  'in-progress': 'bg-amber-100 text-amber-700',
  'completed': 'bg-gray-100 text-gray-600',
  'no-show': 'bg-red-100 text-red-700',
  'cancelled': 'bg-gray-200 text-gray-500',
};

type ViewMode = 'day' | 'week';

const TIME_SLOTS = [
  '8:00 AM', '8:30 AM', '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
  '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM',
];

const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

function formatTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

function getSlotIndex(isoString: string): number {
  const date = new Date(isoString);
  const hours = date.getHours();
  const minutes = date.getMinutes();
  return (hours - 8) * 2 + (minutes >= 30 ? 1 : 0);
}

function getSlotSpan(start: string, end: string): number {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffMinutes = (endDate.getTime() - startDate.getTime()) / (1000 * 60);
  return Math.max(1, Math.round(diffMinutes / 30));
}

export default function SchedulePage() {
  const [viewMode, setViewMode] = useState<ViewMode>('day');
  const [selectedDate, setSelectedDate] = useState('2024-01-15');
  const [dragTarget, setDragTarget] = useState<string | null>(null);

  const { data: appointments } = useQuery({
    queryKey: ['schedule', selectedDate],
    queryFn: () => scheduleApi.getAppointments({ date: selectedDate }),
    placeholderData: MOCK_APPOINTMENTS,
  });

  const displayAppointments = appointments || MOCK_APPOINTMENTS;

  const stats = useMemo(() => {
    const total = displayAppointments.length;
    const completed = displayAppointments.filter((a) => a.status === 'completed').length;
    const inProgress = displayAppointments.filter((a) => a.status === 'in-progress').length;
    const remaining = total - completed - inProgress;
    return { total, completed, inProgress, remaining };
  }, [displayAppointments]);

  const handleDragStart = (appointmentId: string) => {
    setDragTarget(appointmentId);
  };

  const handleDragEnd = () => {
    if (dragTarget) {
      // In a real application, this would call scheduleApi.reschedule()
      // and update the appointment's time slot
      setDragTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Provider Schedule</h1>
          <p className="mt-1 text-sm text-gray-500">
            {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="input w-auto"
          />
          <div className="flex rounded-lg border border-surface-border">
            <button
              onClick={() => setViewMode('day')}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                viewMode === 'day'
                  ? 'bg-clinical-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              } rounded-l-lg`}
            >
              Day
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                viewMode === 'week'
                  ? 'bg-clinical-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              } rounded-r-lg`}
            >
              Week
            </button>
          </div>
          <button className="btn-primary">
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            New Appointment
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card flex items-center gap-3 py-4">
          <div className="h-3 w-3 rounded-full bg-clinical-500" />
          <div>
            <p className="text-lg font-bold text-gray-900">{stats.total}</p>
            <p className="text-xs text-gray-500">Total Appointments</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 py-4">
          <div className="h-3 w-3 rounded-full bg-green-500" />
          <div>
            <p className="text-lg font-bold text-gray-900">{stats.completed}</p>
            <p className="text-xs text-gray-500">Completed</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 py-4">
          <div className="h-3 w-3 rounded-full bg-amber-500" />
          <div>
            <p className="text-lg font-bold text-gray-900">{stats.inProgress}</p>
            <p className="text-xs text-gray-500">In Progress</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 py-4">
          <div className="h-3 w-3 rounded-full bg-blue-500" />
          <div>
            <p className="text-lg font-bold text-gray-900">{stats.remaining}</p>
            <p className="text-xs text-gray-500">Remaining</p>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 rounded-lg border border-surface-border bg-white px-4 py-3">
        <span className="text-xs font-medium text-gray-500 uppercase">Appointment Types:</span>
        {Object.entries(APPOINTMENT_TYPE_COLORS).map(([type, colors]) => (
          <div key={type} className="flex items-center gap-1.5">
            <div className={`h-2.5 w-2.5 rounded-full ${colors.dot}`} />
            <span className="text-xs text-gray-600">{type.replace('-', ' ')}</span>
          </div>
        ))}
      </div>

      {/* Day View */}
      {viewMode === 'day' && (
        <div className="card overflow-hidden p-0">
          <div className="divide-y divide-surface-border">
            {TIME_SLOTS.map((slot, slotIndex) => {
              const slotAppointments = displayAppointments.filter((apt) => getSlotIndex(apt.startTime) === slotIndex);
              const isLunchBreak = slot === '12:00 PM' || slot === '12:30 PM';

              return (
                <div
                  key={slot}
                  className={`flex min-h-[60px] ${isLunchBreak && slotAppointments.length === 0 ? 'bg-gray-50' : ''}`}
                >
                  <div className="flex w-24 flex-shrink-0 items-start justify-end border-r border-surface-border px-3 py-2">
                    <span className="text-xs font-medium text-gray-400">{slot}</span>
                  </div>
                  <div className="flex-1 p-2">
                    {isLunchBreak && slotAppointments.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-xs text-gray-400">
                        Lunch Break
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {slotAppointments.map((apt) => {
                          const colors = APPOINTMENT_TYPE_COLORS[apt.type];
                          const span = getSlotSpan(apt.startTime, apt.endTime);
                          return (
                            <div
                              key={apt.id}
                              draggable
                              onDragStart={() => handleDragStart(apt.id)}
                              onDragEnd={handleDragEnd}
                              className={`cursor-grab rounded-lg border ${colors.border} ${colors.bg} p-3 transition-shadow hover:shadow-md active:cursor-grabbing ${
                                dragTarget === apt.id ? 'opacity-50 shadow-lg' : ''
                              }`}
                              style={{ minHeight: `${span * 52}px` }}
                            >
                              <div className="flex items-start justify-between">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <div className={`h-2 w-2 rounded-full ${colors.dot}`} />
                                    <span className={`text-sm font-semibold ${colors.text}`}>
                                      {apt.patientName}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-xs text-gray-600">{apt.reasonForVisit}</p>
                                  <p className="mt-1 text-xs text-gray-400">
                                    {formatTime(apt.startTime)} - {formatTime(apt.endTime)}
                                  </p>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                  <span className={`badge text-[10px] ${STATUS_STYLES[apt.status]}`}>
                                    {apt.status.replace('-', ' ')}
                                  </span>
                                  {apt.roomNumber && (
                                    <span className="text-[10px] text-gray-500">Room {apt.roomNumber}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Week View */}
      {viewMode === 'week' && (
        <div className="card overflow-hidden p-0">
          <div className="grid grid-cols-6 divide-x divide-surface-border">
            {/* Time column */}
            <div className="divide-y divide-surface-border">
              <div className="h-12 border-b border-surface-border" />
              {TIME_SLOTS.map((slot) => (
                <div key={slot} className="flex h-14 items-start justify-end px-3 py-1">
                  <span className="text-[10px] font-medium text-gray-400">{slot}</span>
                </div>
              ))}
            </div>

            {/* Day columns */}
            {WEEK_DAYS.map((day, dayIndex) => {
              const dayDate = new Date('2024-01-15');
              dayDate.setDate(dayDate.getDate() - dayDate.getDay() + dayIndex + 1);
              const isToday = dayDate.toISOString().split('T')[0] === selectedDate;
              const dayAppointments = isToday ? displayAppointments : displayAppointments.slice(0, Math.floor(Math.random() * 4) + 1);

              return (
                <div key={day} className="divide-y divide-surface-border">
                  <div className={`flex h-12 items-center justify-center border-b border-surface-border ${isToday ? 'bg-clinical-50' : ''}`}>
                    <div className="text-center">
                      <p className={`text-xs font-medium ${isToday ? 'text-clinical-700' : 'text-gray-500'}`}>{day.substring(0, 3)}</p>
                      <p className={`text-sm font-bold ${isToday ? 'text-clinical-700' : 'text-gray-900'}`}>{dayDate.getDate()}</p>
                    </div>
                  </div>
                  {TIME_SLOTS.map((slot, slotIdx) => {
                    const apt = dayAppointments.find((a) => getSlotIndex(a.startTime) === slotIdx);
                    return (
                      <div key={slot} className={`h-14 p-0.5 ${isToday ? 'bg-clinical-50/30' : ''}`}>
                        {apt && (
                          <div className={`h-full rounded border ${APPOINTMENT_TYPE_COLORS[apt.type].border} ${APPOINTMENT_TYPE_COLORS[apt.type].bg} px-1.5 py-1`}>
                            <p className={`truncate text-[10px] font-semibold ${APPOINTMENT_TYPE_COLORS[apt.type].text}`}>
                              {apt.patientName}
                            </p>
                            <p className="truncate text-[9px] text-gray-500">{apt.type.replace('-', ' ')}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

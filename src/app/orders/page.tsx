'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ordersApi } from '@/lib/api';
import type { Order, OrderType, OrderStatus, OrderUrgency } from '@/types/clinical';

const MOCK_ORDERS: Order[] = [
  {
    id: 'ord-1', patientId: 'p-101', patientName: 'Maria Garcia', orderType: 'lab', status: 'active', urgency: 'routine',
    orderingProviderId: 'dr-1', orderingProviderName: 'Dr. Sarah Chen',
    diagnosisCodes: [{ code: 'E11.65', system: 'ICD-10', description: 'Type 2 DM with hyperglycemia', isPrimary: true }],
    specialInstructions: 'Patient should fast 12 hours before collection',
    createdAt: '2024-01-12T10:00:00Z', updatedAt: '2024-01-12T10:00:00Z',
    tests: [
      { code: '83036', name: 'HbA1c' },
      { code: '82947', name: 'Glucose, fasting' },
      { code: '80061', name: 'Lipid panel' },
    ],
    fastingRequired: true, specimenType: 'Blood', collectionDate: '2024-01-15',
  },
  {
    id: 'ord-2', patientId: 'p-102', patientName: 'James Wilson', orderType: 'imaging', status: 'pending', urgency: 'urgent',
    orderingProviderId: 'dr-1', orderingProviderName: 'Dr. Sarah Chen',
    diagnosisCodes: [{ code: 'R07.9', system: 'ICD-10', description: 'Chest pain, unspecified', isPrimary: true }],
    specialInstructions: 'Compare with prior study from 2023-08',
    createdAt: '2024-01-15T09:00:00Z', updatedAt: '2024-01-15T09:00:00Z',
    modality: 'CT', bodyPart: 'Chest', contrast: true, scheduledDate: '2024-01-16', facility: 'MedVault Imaging Center',
  },
  {
    id: 'ord-3', patientId: 'p-106', patientName: "John O'Brien", orderType: 'referral', status: 'pending', urgency: 'routine',
    orderingProviderId: 'dr-1', orderingProviderName: 'Dr. Sarah Chen',
    diagnosisCodes: [{ code: 'M17.11', system: 'ICD-10', description: 'Primary osteoarthritis, right knee', isPrimary: true }],
    createdAt: '2024-01-13T14:00:00Z', updatedAt: '2024-01-13T14:00:00Z',
    referToSpecialty: 'Orthopedic Surgery', referToProviderName: 'Dr. Michael Ross',
    referToFacility: 'Springfield Orthopedics', reason: 'Evaluation for total knee replacement',
    clinicalHistory: 'Progressive right knee OA, failed conservative management with PT and corticosteroid injections',
  },
  {
    id: 'ord-4', patientId: 'p-111', patientName: 'David Park', orderType: 'imaging', status: 'pending', urgency: 'routine',
    orderingProviderId: 'dr-1', orderingProviderName: 'Dr. Sarah Chen',
    diagnosisCodes: [{ code: 'M54.5', system: 'ICD-10', description: 'Low back pain', isPrimary: true }],
    createdAt: '2024-01-01T11:00:00Z', updatedAt: '2024-01-01T11:00:00Z',
    modality: 'MRI', bodyPart: 'Lumbar spine', laterality: undefined, contrast: false,
  },
  {
    id: 'ord-5', patientId: 'p-104', patientName: 'Robert Kim', orderType: 'lab', status: 'completed', urgency: 'routine',
    orderingProviderId: 'dr-1', orderingProviderName: 'Dr. Sarah Chen',
    diagnosisCodes: [{ code: 'I10', system: 'ICD-10', description: 'Essential hypertension', isPrimary: true }],
    createdAt: '2024-01-05T09:00:00Z', updatedAt: '2024-01-08T16:00:00Z',
    tests: [
      { code: '80053', name: 'Comprehensive metabolic panel' },
      { code: '85025', name: 'CBC with differential' },
    ],
    fastingRequired: false, specimenType: 'Blood',
  },
  {
    id: 'ord-6', patientId: 'p-108', patientName: 'Carlos Mendez', orderType: 'lab', status: 'active', urgency: 'stat',
    orderingProviderId: 'dr-1', orderingProviderName: 'Dr. Sarah Chen',
    diagnosisCodes: [{ code: 'K21.0', system: 'ICD-10', description: 'GERD with esophagitis', isPrimary: true }],
    specialInstructions: 'Collect before morning PPI dose',
    createdAt: '2024-01-14T16:30:00Z', updatedAt: '2024-01-14T16:30:00Z',
    tests: [{ code: '82941', name: 'Gastrin level' }],
    fastingRequired: true, specimenType: 'Blood',
  },
];

const newOrderSchema = z.object({
  patientName: z.string().min(1, 'Patient name is required'),
  orderType: z.enum(['lab', 'imaging', 'referral']),
  urgency: z.enum(['routine', 'urgent', 'stat', 'asap']),
  diagnosisCode: z.string().min(1, 'Diagnosis code is required'),
  diagnosisDescription: z.string().min(1, 'Diagnosis description is required'),
  specialInstructions: z.string().optional(),
  // Lab-specific
  tests: z.string().optional(),
  fastingRequired: z.boolean().optional(),
  // Imaging-specific
  modality: z.string().optional(),
  bodyPart: z.string().optional(),
  contrast: z.boolean().optional(),
  // Referral-specific
  referToSpecialty: z.string().optional(),
  reason: z.string().optional(),
  clinicalHistory: z.string().optional(),
});

type NewOrderForm = z.infer<typeof newOrderSchema>;

const ORDER_TYPE_ICONS: Record<OrderType, React.ReactNode> = {
  lab: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23.693L5 14.5m14.8.8 1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0 1 12 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
    </svg>
  ),
  imaging: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75a1.5 1.5 0 0 0-1.5 1.5v13.5a1.5 1.5 0 0 0 1.5 1.5Z" />
    </svg>
  ),
  referral: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
    </svg>
  ),
};

const URGENCY_STYLES: Record<OrderUrgency, string> = {
  routine: 'bg-gray-100 text-gray-700',
  urgent: 'bg-amber-100 text-amber-700',
  stat: 'bg-red-100 text-red-800',
  asap: 'bg-orange-100 text-orange-700',
};

const STATUS_STYLES: Record<OrderStatus, string> = {
  draft: 'bg-gray-100 text-gray-600',
  pending: 'bg-yellow-100 text-yellow-700',
  active: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-gray-200 text-gray-500',
};

export default function OrdersPage() {
  const [filterType, setFilterType] = useState<OrderType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'all'>('all');
  const [showNewOrderForm, setShowNewOrderForm] = useState(false);

  const { data: ordersResponse } = useQuery({
    queryKey: ['orders', filterType, filterStatus],
    queryFn: () =>
      ordersApi.list({
        type: filterType === 'all' ? undefined : filterType,
        status: filterStatus === 'all' ? undefined : filterStatus,
      }),
    placeholderData: { data: MOCK_ORDERS, total: MOCK_ORDERS.length, page: 1, pageSize: 25, totalPages: 1 },
  });

  const orders = ordersResponse?.data || MOCK_ORDERS;

  const filteredOrders = orders.filter((order) => {
    if (filterType !== 'all' && order.orderType !== filterType) return false;
    if (filterStatus !== 'all' && order.status !== filterStatus) return false;
    return true;
  });

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<NewOrderForm>({
    defaultValues: {
      orderType: 'lab',
      urgency: 'routine',
      fastingRequired: false,
      contrast: false,
    },
  });

  const selectedOrderType = watch('orderType');

  const onSubmit = (data: NewOrderForm) => {
    // In production, this would call the appropriate ordersApi method
    console.log('New order:', data);
    setShowNewOrderForm(false);
    reset();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clinical Orders</h1>
          <p className="mt-1 text-sm text-gray-500">{filteredOrders.length} orders</p>
        </div>
        <button className="btn-primary" onClick={() => setShowNewOrderForm(!showNewOrderForm)}>
          <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Order
        </button>
      </div>

      {/* New Order Form */}
      {showNewOrderForm && (
        <div className="card border-clinical-200 bg-clinical-50/30">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Create New Order</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label">Patient Name</label>
                <input {...register('patientName')} className="input" placeholder="Search patient..." />
                {errors.patientName && <p className="mt-1 text-xs text-red-600">{errors.patientName.message}</p>}
              </div>
              <div>
                <label className="label">Order Type</label>
                <select {...register('orderType')} className="input">
                  <option value="lab">Lab Order</option>
                  <option value="imaging">Imaging Order</option>
                  <option value="referral">Referral</option>
                </select>
              </div>
              <div>
                <label className="label">Urgency</label>
                <select {...register('urgency')} className="input">
                  <option value="routine">Routine</option>
                  <option value="urgent">Urgent</option>
                  <option value="asap">ASAP</option>
                  <option value="stat">STAT</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Diagnosis Code (ICD-10)</label>
                <input {...register('diagnosisCode')} className="input" placeholder="e.g., E11.65" />
                {errors.diagnosisCode && <p className="mt-1 text-xs text-red-600">{errors.diagnosisCode.message}</p>}
              </div>
              <div>
                <label className="label">Diagnosis Description</label>
                <input {...register('diagnosisDescription')} className="input" placeholder="e.g., Type 2 DM with hyperglycemia" />
                {errors.diagnosisDescription && <p className="mt-1 text-xs text-red-600">{errors.diagnosisDescription.message}</p>}
              </div>
            </div>

            {/* Lab-specific fields */}
            {selectedOrderType === 'lab' && (
              <div className="rounded-lg border border-surface-border bg-white p-4 space-y-4">
                <h3 className="text-sm font-semibold text-gray-700">Lab Order Details</h3>
                <div>
                  <label className="label">Tests (comma-separated)</label>
                  <input {...register('tests')} className="input" placeholder="e.g., HbA1c, Lipid panel, CMP" />
                </div>
                <label className="flex items-center gap-2">
                  <input type="checkbox" {...register('fastingRequired')} className="rounded border-gray-300 text-clinical-600 focus:ring-clinical-500" />
                  <span className="text-sm text-gray-700">Fasting required</span>
                </label>
              </div>
            )}

            {/* Imaging-specific fields */}
            {selectedOrderType === 'imaging' && (
              <div className="rounded-lg border border-surface-border bg-white p-4 space-y-4">
                <h3 className="text-sm font-semibold text-gray-700">Imaging Order Details</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Modality</label>
                    <select {...register('modality')} className="input">
                      <option value="">Select modality...</option>
                      <option value="X-ray">X-ray</option>
                      <option value="CT">CT</option>
                      <option value="MRI">MRI</option>
                      <option value="Ultrasound">Ultrasound</option>
                      <option value="PET">PET</option>
                      <option value="Mammography">Mammography</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Body Part</label>
                    <input {...register('bodyPart')} className="input" placeholder="e.g., Chest, Lumbar spine" />
                  </div>
                </div>
                <label className="flex items-center gap-2">
                  <input type="checkbox" {...register('contrast')} className="rounded border-gray-300 text-clinical-600 focus:ring-clinical-500" />
                  <span className="text-sm text-gray-700">With contrast</span>
                </label>
              </div>
            )}

            {/* Referral-specific fields */}
            {selectedOrderType === 'referral' && (
              <div className="rounded-lg border border-surface-border bg-white p-4 space-y-4">
                <h3 className="text-sm font-semibold text-gray-700">Referral Details</h3>
                <div>
                  <label className="label">Refer to Specialty</label>
                  <input {...register('referToSpecialty')} className="input" placeholder="e.g., Cardiology, Orthopedic Surgery" />
                </div>
                <div>
                  <label className="label">Reason for Referral</label>
                  <textarea {...register('reason')} className="input" rows={2} placeholder="Reason for referral..." />
                </div>
                <div>
                  <label className="label">Relevant Clinical History</label>
                  <textarea {...register('clinicalHistory')} className="input" rows={3} placeholder="Brief clinical history..." />
                </div>
              </div>
            )}

            <div>
              <label className="label">Special Instructions</label>
              <textarea {...register('specialInstructions')} className="input" rows={2} placeholder="Any special instructions..." />
            </div>

            <div className="flex justify-end gap-3">
              <button type="button" className="btn-secondary" onClick={() => { setShowNewOrderForm(false); reset(); }}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Submit Order
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as OrderType | 'all')}
          className="input w-auto"
        >
          <option value="all">All Types</option>
          <option value="lab">Lab Orders</option>
          <option value="imaging">Imaging Orders</option>
          <option value="referral">Referrals</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as OrderStatus | 'all')}
          className="input w-auto"
        >
          <option value="all">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.map((order) => (
          <div key={order.id} className="card hover:shadow-clinical-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                order.orderType === 'lab' ? 'bg-purple-100 text-purple-600' :
                order.orderType === 'imaging' ? 'bg-cyan-100 text-cyan-600' :
                'bg-amber-100 text-amber-600'
              }`}>
                {ORDER_TYPE_ICONS[order.orderType]}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-gray-900">{order.patientName}</span>
                  <span className="text-xs text-gray-400">&bull;</span>
                  <span className="text-xs font-medium text-gray-500 uppercase">{order.orderType}</span>
                  <span className={`badge ${URGENCY_STYLES[order.urgency]}`}>{order.urgency}</span>
                  <span className={`badge ${STATUS_STYLES[order.status]}`}>{order.status}</span>
                </div>

                {/* Order-specific details */}
                {order.orderType === 'lab' && (
                  <div className="mt-2">
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Tests:</span>{' '}
                      {order.tests.map((t) => t.name).join(', ')}
                    </p>
                    {order.fastingRequired && (
                      <span className="mt-1 inline-block badge bg-amber-50 text-amber-700">Fasting required</span>
                    )}
                  </div>
                )}

                {order.orderType === 'imaging' && (
                  <div className="mt-2">
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">{order.modality}</span> &mdash; {order.bodyPart}
                      {order.contrast && ' (with contrast)'}
                    </p>
                    {order.scheduledDate && (
                      <p className="text-xs text-gray-500 mt-1">
                        Scheduled: {new Date(order.scheduledDate).toLocaleDateString()}
                        {order.facility && ` at ${order.facility}`}
                      </p>
                    )}
                  </div>
                )}

                {order.orderType === 'referral' && (
                  <div className="mt-2">
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Refer to:</span> {order.referToSpecialty}
                      {order.referToProviderName && ` (${order.referToProviderName})`}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">{order.reason}</p>
                  </div>
                )}

                <div className="mt-2 flex flex-wrap gap-1">
                  {order.diagnosisCodes.map((dx) => (
                    <span key={dx.code} className="badge bg-blue-50 text-blue-700">
                      {dx.code}: {dx.description}
                    </span>
                  ))}
                </div>

                {order.specialInstructions && (
                  <p className="mt-2 text-xs text-gray-500 italic">{order.specialInstructions}</p>
                )}

                <p className="mt-2 text-xs text-gray-400">
                  Ordered by {order.orderingProviderName} on{' '}
                  {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>

              <div className="flex gap-2">
                {order.status !== 'completed' && order.status !== 'cancelled' && (
                  <>
                    <button className="btn-secondary text-xs">Edit</button>
                    <button className="btn-secondary text-xs text-red-600 hover:text-red-700">Cancel</button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}

        {filteredOrders.length === 0 && (
          <div className="card text-center py-12">
            <p className="text-sm text-gray-500">No orders match the selected filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}

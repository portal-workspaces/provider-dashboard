import type {
  Patient,
  VitalSign,
  ClinicalNote,
  Order,
  LabOrder,
  ImagingOrder,
  Referral,
  Appointment,
  LabResult,
  ImagingResult,
  DashboardStats,
  CriticalAlert,
  DiagnosisCode,
  ProcedureCode,
} from '@/types/clinical';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, ...fetchOptions } = options;

  let url = `${BASE_URL}${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.set(key, String(value));
      }
    });
    const qs = searchParams.toString();
    if (qs) url += `?${qs}`;
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers: {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    let details: unknown;
    try {
      details = JSON.parse(body);
    } catch {
      details = body;
    }
    throw new ApiError(response.status, `API request failed: ${response.statusText}`, details);
  }

  return response.json() as Promise<T>;
}

export const patientsApi = {
  list(params?: {
    search?: string;
    page?: number;
    pageSize?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    status?: string;
  }): Promise<PaginatedResponse<Patient>> {
    return request('/patients', { params });
  },

  get(id: string): Promise<Patient> {
    return request(`/patients/${id}`);
  },

  create(data: Omit<Patient, 'id'>): Promise<Patient> {
    return request('/patients', { method: 'POST', body: JSON.stringify(data) });
  },

  update(id: string, data: Partial<Patient>): Promise<Patient> {
    return request(`/patients/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  },

  search(query: string): Promise<Patient[]> {
    return request('/patients/search', { params: { q: query } });
  },
};

export const vitalsApi = {
  list(patientId: string, params?: {
    startDate?: string;
    endDate?: string;
    limit?: number;
  }): Promise<VitalSign[]> {
    return request(`/patients/${patientId}/vitals`, { params });
  },

  record(patientId: string, data: Omit<VitalSign, 'id' | 'patientId'>): Promise<VitalSign> {
    return request(`/patients/${patientId}/vitals`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getLatest(patientId: string): Promise<VitalSign | null> {
    return request(`/patients/${patientId}/vitals/latest`);
  },
};

export const notesApi = {
  list(patientId: string, params?: {
    type?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PaginatedResponse<ClinicalNote>> {
    return request(`/patients/${patientId}/notes`, { params });
  },

  get(patientId: string, noteId: string): Promise<ClinicalNote> {
    return request(`/patients/${patientId}/notes/${noteId}`);
  },

  create(patientId: string, data: Omit<ClinicalNote, 'id' | 'patientId' | 'createdAt' | 'updatedAt'>): Promise<ClinicalNote> {
    return request(`/patients/${patientId}/notes`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update(patientId: string, noteId: string, data: Partial<ClinicalNote>): Promise<ClinicalNote> {
    return request(`/patients/${patientId}/notes/${noteId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  sign(patientId: string, noteId: string): Promise<ClinicalNote> {
    return request(`/patients/${patientId}/notes/${noteId}/sign`, { method: 'POST' });
  },
};

export const ordersApi = {
  list(params?: {
    patientId?: string;
    type?: string;
    status?: string;
    urgency?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PaginatedResponse<Order>> {
    return request('/orders', { params });
  },

  get(orderId: string): Promise<Order> {
    return request(`/orders/${orderId}`);
  },

  createLabOrder(data: Omit<LabOrder, 'id' | 'createdAt' | 'updatedAt'>): Promise<LabOrder> {
    return request('/orders/lab', { method: 'POST', body: JSON.stringify(data) });
  },

  createImagingOrder(data: Omit<ImagingOrder, 'id' | 'createdAt' | 'updatedAt'>): Promise<ImagingOrder> {
    return request('/orders/imaging', { method: 'POST', body: JSON.stringify(data) });
  },

  createReferral(data: Omit<Referral, 'id' | 'createdAt' | 'updatedAt'>): Promise<Referral> {
    return request('/orders/referral', { method: 'POST', body: JSON.stringify(data) });
  },

  cancel(orderId: string, reason: string): Promise<Order> {
    return request(`/orders/${orderId}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },
};

export const scheduleApi = {
  getAppointments(params: {
    providerId?: string;
    date?: string;
    startDate?: string;
    endDate?: string;
    status?: string;
  }): Promise<Appointment[]> {
    return request('/appointments', { params });
  },

  getAppointment(id: string): Promise<Appointment> {
    return request(`/appointments/${id}`);
  },

  createAppointment(data: Omit<Appointment, 'id'>): Promise<Appointment> {
    return request('/appointments', { method: 'POST', body: JSON.stringify(data) });
  },

  updateAppointment(id: string, data: Partial<Appointment>): Promise<Appointment> {
    return request(`/appointments/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  },

  checkIn(id: string): Promise<Appointment> {
    return request(`/appointments/${id}/check-in`, { method: 'POST' });
  },

  cancel(id: string, reason: string): Promise<Appointment> {
    return request(`/appointments/${id}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  reschedule(id: string, newStartTime: string, newEndTime: string): Promise<Appointment> {
    return request(`/appointments/${id}/reschedule`, {
      method: 'POST',
      body: JSON.stringify({ startTime: newStartTime, endTime: newEndTime }),
    });
  },
};

export const labResultsApi = {
  list(patientId: string, params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<LabResult[]> {
    return request(`/patients/${patientId}/lab-results`, { params });
  },
};

export const imagingResultsApi = {
  list(patientId: string): Promise<ImagingResult[]> {
    return request(`/patients/${patientId}/imaging-results`);
  },
};

export const dashboardApi = {
  getStats(): Promise<DashboardStats> {
    return request('/dashboard/stats');
  },

  getCriticalAlerts(): Promise<CriticalAlert[]> {
    return request('/dashboard/alerts');
  },

  acknowledgeAlert(alertId: string): Promise<void> {
    return request(`/dashboard/alerts/${alertId}/acknowledge`, { method: 'POST' });
  },
};

export const codeSearchApi = {
  searchICD10(query: string): Promise<DiagnosisCode[]> {
    return request('/codes/icd10', { params: { q: query } });
  },

  searchCPT(query: string): Promise<ProcedureCode[]> {
    return request('/codes/cpt', { params: { q: query } });
  },
};

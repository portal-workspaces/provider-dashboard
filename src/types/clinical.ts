export interface Patient {
  id: string;
  mrn: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other' | 'unknown';
  email?: string;
  phone?: string;
  address?: Address;
  insurance: InsuranceInfo;
  allergies: Allergy[];
  conditions: Condition[];
  medications: Medication[];
  emergencyContact?: EmergencyContact;
  primaryProviderId?: string;
  lastVisit?: string;
  nextAppointment?: string;
  status: 'active' | 'inactive' | 'deceased';
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface InsuranceInfo {
  provider: string;
  planName: string;
  memberId: string;
  groupNumber?: string;
  copay?: number;
  effectiveDate: string;
  expirationDate?: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface Allergy {
  id: string;
  substance: string;
  reaction: string;
  severity: 'mild' | 'moderate' | 'severe' | 'life-threatening';
  status: 'active' | 'inactive' | 'resolved';
  onsetDate?: string;
  verifiedBy?: string;
}

export interface Condition {
  id: string;
  code: string;
  codeSystem: 'ICD-10' | 'SNOMED-CT';
  description: string;
  status: 'active' | 'recurrence' | 'relapse' | 'inactive' | 'remission' | 'resolved';
  onsetDate: string;
  abatementDate?: string;
  severity?: 'mild' | 'moderate' | 'severe';
  category: 'problem-list' | 'encounter-diagnosis';
}

export interface Medication {
  id: string;
  name: string;
  genericName?: string;
  dosage: string;
  route: 'oral' | 'topical' | 'intravenous' | 'intramuscular' | 'subcutaneous' | 'inhalation' | 'rectal' | 'ophthalmic';
  frequency: string;
  prescribedDate: string;
  prescribedBy: string;
  status: 'active' | 'on-hold' | 'cancelled' | 'completed' | 'stopped';
  refillsRemaining?: number;
  pharmacy?: string;
  notes?: string;
}

export interface VitalSign {
  id: string;
  patientId: string;
  timestamp: string;
  systolicBP?: number;
  diastolicBP?: number;
  heartRate?: number;
  temperature?: number;
  temperatureUnit: 'F' | 'C';
  respiratoryRate?: number;
  oxygenSaturation?: number;
  weight?: number;
  weightUnit: 'lbs' | 'kg';
  height?: number;
  heightUnit: 'in' | 'cm';
  painLevel?: number;
  recordedBy: string;
}

export interface ClinicalNote {
  id: string;
  patientId: string;
  encounterId?: string;
  type: 'progress' | 'consult' | 'procedure' | 'discharge' | 'telephone' | 'referral';
  status: 'draft' | 'final' | 'amended' | 'entered-in-error';
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  diagnosisCodes: DiagnosisCode[];
  procedureCodes: ProcedureCode[];
  authorId: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
  signedAt?: string;
  cosignerId?: string;
}

export interface DiagnosisCode {
  code: string;
  system: 'ICD-10';
  description: string;
  isPrimary: boolean;
}

export interface ProcedureCode {
  code: string;
  system: 'CPT' | 'HCPCS';
  description: string;
  modifier?: string;
}

export type OrderType = 'lab' | 'imaging' | 'referral';
export type OrderStatus = 'draft' | 'pending' | 'active' | 'completed' | 'cancelled';
export type OrderUrgency = 'routine' | 'urgent' | 'stat' | 'asap';

export interface BaseOrder {
  id: string;
  patientId: string;
  patientName: string;
  orderType: OrderType;
  status: OrderStatus;
  urgency: OrderUrgency;
  orderingProviderId: string;
  orderingProviderName: string;
  diagnosisCodes: DiagnosisCode[];
  specialInstructions?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LabOrder extends BaseOrder {
  orderType: 'lab';
  tests: LabTest[];
  fastingRequired: boolean;
  specimenType?: string;
  collectionDate?: string;
}

export interface LabTest {
  code: string;
  name: string;
  panel?: string;
}

export interface ImagingOrder extends BaseOrder {
  orderType: 'imaging';
  modality: 'X-ray' | 'CT' | 'MRI' | 'Ultrasound' | 'PET' | 'Mammography' | 'Fluoroscopy';
  bodyPart: string;
  laterality?: 'left' | 'right' | 'bilateral';
  contrast: boolean;
  scheduledDate?: string;
  facility?: string;
}

export interface Referral extends BaseOrder {
  orderType: 'referral';
  referToSpecialty: string;
  referToProviderId?: string;
  referToProviderName?: string;
  referToFacility?: string;
  reason: string;
  clinicalHistory: string;
  appointmentDate?: string;
}

export type Order = LabOrder | ImagingOrder | Referral;

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  providerId: string;
  providerName: string;
  startTime: string;
  endTime: string;
  type: AppointmentType;
  status: AppointmentStatus;
  reasonForVisit: string;
  notes?: string;
  roomNumber?: string;
  checkedInAt?: string;
}

export type AppointmentType =
  | 'new-patient'
  | 'follow-up'
  | 'annual-wellness'
  | 'urgent'
  | 'telehealth'
  | 'procedure'
  | 'lab-only';

export type AppointmentStatus =
  | 'scheduled'
  | 'confirmed'
  | 'checked-in'
  | 'in-progress'
  | 'completed'
  | 'no-show'
  | 'cancelled';

export interface LabResult {
  id: string;
  patientId: string;
  orderId: string;
  testName: string;
  value: string;
  unit: string;
  referenceRange: string;
  flag?: 'normal' | 'abnormal' | 'critical';
  collectedAt: string;
  resultedAt: string;
  performingLab: string;
}

export interface ImagingResult {
  id: string;
  patientId: string;
  orderId: string;
  modality: string;
  bodyPart: string;
  findings: string;
  impression: string;
  radiologist: string;
  performedAt: string;
  reportedAt: string;
}

export interface Provider {
  id: string;
  firstName: string;
  lastName: string;
  npi: string;
  specialty: string;
  department: string;
  email: string;
}

export interface DashboardStats {
  todayAppointments: number;
  patientsInQueue: number;
  pendingOrders: number;
  criticalAlerts: number;
  unreadMessages: number;
  pendingLabResults: number;
}

export interface CriticalAlert {
  id: string;
  type: 'critical-lab' | 'allergy-interaction' | 'overdue-order' | 'abnormal-vital';
  severity: 'warning' | 'critical';
  patientId: string;
  patientName: string;
  message: string;
  createdAt: string;
  acknowledged: boolean;
}

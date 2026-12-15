// Shapes of the JSON the API returns. Dates are 'YYYY-MM-DD' strings, timestamps ISO strings,
// money plain numbers (shekels by default).
import type {
  AppointmentStatus,
  Condition,
  ExpenseCategory,
  Gender,
  PaymentMethod,
  ProcedureCategory,
  ReferralSource,
  Role,
  TreatmentStatus,
  XrayKind
} from './constants'

export interface ApiError {
  message: string // translation key
  code?: string
  errors?: { path?: string; message: string }[]
}

export interface Paged<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface User {
  id: number
  name: string
  email: string
  role: Role
  active?: boolean
  createdAt?: string
}

export interface City {
  id: number
  nameAr: string
  nameEn: string | null
  patientCount?: number
}

export interface Procedure {
  id: number
  nameAr: string
  nameEn: string
  category: ProcedureCategory
  defaultPrice: number
  active: boolean
  sort: number
}

/** Money summary for one patient. charged = billable treatments; balance = charged − paid (>0 means they owe). */
export interface Balance {
  charged: number
  paid: number
  balance: number
  planned: number // value of treatments still in the plan (not billed yet)
}

export interface PatientListItem extends Balance {
  id: number
  fullName: string
  phone: string | null
  gender: Gender | null
  birthDate: string | null
  cityId: number | null
  cityName: string | null // in the request language
  conditions: Condition[]
  lastVisit: string | null
  nextAppointment: string | null
  createdAt: string
}

export interface Patient {
  id: number
  fullName: string
  phone: string | null
  phone2: string | null
  gender: Gender | null
  birthDate: string | null
  nationalId: string | null
  cityId: number | null
  city: City | null
  address: string | null
  occupation: string | null
  referralSource: ReferralSource | null
  conditions: Condition[]
  allergies: string | null
  medications: string | null
  notes: string | null
  emergencyName: string | null
  emergencyPhone: string | null
  createdAt: string
  updatedAt: string
  balance: Balance
  counts: { treatments: number; payments: number; xrays: number; appointments: number }
  lastVisit: string | null
  nextAppointment: Appointment | null
}

export interface Treatment {
  id: number
  patientId: number
  procedureId: number | null
  name: string
  teeth: number[]
  date: string
  price: number
  status: TreatmentStatus
  notes: string | null
  createdAt: string
}

export interface Payment {
  id: number
  patientId: number
  patientName?: string
  amount: number
  date: string
  method: PaymentMethod
  note: string | null
  createdAt: string
}

export interface Expense {
  id: number
  date: string
  category: ExpenseCategory
  amount: number
  vendor: string | null
  description: string | null
  createdAt: string
}

export interface Appointment {
  id: number
  patientId: number
  patientName?: string
  patientPhone?: string | null
  startsAt: string
  durationMin: number
  reason: string | null
  status: AppointmentStatus
  notes: string | null
  createdAt: string
}

export interface Xray {
  id: number
  patientId: number
  kind: XrayKind
  takenAt: string
  teeth: number[]
  note: string | null
  mime: string
  size: number
  width: number | null
  height: number | null
  createdAt: string
  imageUrl: string // /api/xrays/:id/image
  thumbUrl: string // /api/xrays/:id/thumb
}

export interface ClinicSettings {
  clinicName: string
  doctorName: string | null
  clinicPhone: string | null
  clinicAddress: string | null
  currency: 'ILS' | 'JOD' | 'USD'
  appointmentMinutes: number
}

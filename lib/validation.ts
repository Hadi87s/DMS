// Validation rules shared by the forms (react-hook-form + yupResolver) and the API (lib/server/http body()).
// Messages are translation keys; forms show them with t(message).
import * as yup from 'yup'
import {
  APPOINTMENT_STATUSES,
  CONDITIONS,
  EXPENSE_CATEGORIES,
  GENDERS,
  PAYMENT_METHODS,
  PROCEDURE_CATEGORIES,
  REFERRAL_SOURCES,
  ROLES,
  TREATMENT_STATUSES,
  XRAY_KINDS,
  isValidTooth
} from './constants'

const REQUIRED = 'common.validation.required'
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

/** Optional text: '' and whitespace become null. */
const optText = (max = 2000) =>
  yup
    .string()
    .transform(v => (typeof v === 'string' && v.trim() === '' ? null : typeof v === 'string' ? v.trim() : v))
    .max(max, 'common.validation.tooLong')
    .nullable()
    .default(null)

const reqText = (max = 200) => yup.string().trim().required(REQUIRED).max(max, 'common.validation.tooLong')

const reqDate = () => yup.string().required(REQUIRED).matches(DATE_RE, 'common.validation.date')
const optDate = () =>
  yup
    .string()
    .transform(v => (v === '' ? null : v))
    .matches(DATE_RE, { message: 'common.validation.date', excludeEmptyString: true })
    .nullable()
    .default(null)

const amount = () =>
  yup
    .number()
    .transform(v => (Number.isNaN(v) ? undefined : v))
    .typeError('common.validation.number')
    .required(REQUIRED)
    .min(0, 'common.validation.positive')
    .max(10_000_000, 'common.validation.tooBig')

const positiveAmount = () => amount().moreThan(0, 'common.validation.positive')

const oneOf = <T extends readonly string[]>(list: T) => yup.mixed<T[number]>().oneOf([...list], 'common.validation.choice')

const phone = () =>
  optText(30).test('phone', 'common.validation.phone', v => !v || /^[+\d][\d\s-]{5,}$/.test(v))

const teeth = () =>
  yup
    .array(yup.number().integer().required().test('tooth', 'common.validation.tooth', v => isValidTooth(v)))
    .default([])

const optId = () =>
  yup
    .number()
    .transform(v => (Number.isNaN(v) ? null : v))
    .integer()
    .positive()
    .nullable()
    .default(null)

/* ── Auth ───────────────────────────────────────────────────────────────────── */
export const loginSchema = yup.object({
  email: yup.string().trim().lowercase().required(REQUIRED).email('common.validation.email'),
  password: yup.string().required(REQUIRED)
})

export const changePasswordSchema = yup.object({
  currentPassword: yup.string().required(REQUIRED),
  newPassword: yup.string().required(REQUIRED).min(8, 'common.validation.passwordMin')
})

export const userSchema = yup.object({
  name: reqText(100),
  email: yup.string().trim().lowercase().required(REQUIRED).email('common.validation.email'),
  role: oneOf(ROLES).required(REQUIRED),
  password: yup
    .string()
    .transform(v => (v === '' ? undefined : v))
    .min(8, 'common.validation.passwordMin')
    .optional(),
  active: yup.boolean().default(true)
})

/* ── Patients ───────────────────────────────────────────────────────────────── */
export const patientSchema = yup.object({
  fullName: reqText(120),
  phone: phone(),
  phone2: phone(),
  gender: oneOf(GENDERS).nullable().default(null),
  birthDate: optDate(),
  nationalId: optText(30),
  cityId: optId(),
  address: optText(300),
  occupation: optText(100),
  referralSource: oneOf(REFERRAL_SOURCES).nullable().default(null),
  conditions: yup.array(oneOf(CONDITIONS).required()).default([]),
  allergies: optText(),
  medications: optText(),
  notes: optText(4000),
  emergencyName: optText(100),
  emergencyPhone: phone()
})
export type PatientInput = yup.InferType<typeof patientSchema>

/* ── Treatments ─────────────────────────────────────────────────────────────── */
export const treatmentSchema = yup.object({
  patientId: yup.number().integer().positive().required(REQUIRED),
  procedureId: optId(),
  name: reqText(200),
  teeth: teeth(),
  date: reqDate(),
  price: amount(),
  status: oneOf(TREATMENT_STATUSES).required(REQUIRED),
  notes: optText()
})
export type TreatmentInput = yup.InferType<typeof treatmentSchema>

/* ── Payments ───────────────────────────────────────────────────────────────── */
export const paymentSchema = yup.object({
  patientId: yup.number().integer().positive().required(REQUIRED),
  amount: positiveAmount(),
  date: reqDate(),
  method: oneOf(PAYMENT_METHODS).required(REQUIRED),
  note: optText(500)
})
export type PaymentInput = yup.InferType<typeof paymentSchema>

/* ── Expenses ───────────────────────────────────────────────────────────────── */
export const expenseSchema = yup.object({
  date: reqDate(),
  category: oneOf(EXPENSE_CATEGORIES).required(REQUIRED),
  amount: positiveAmount(),
  vendor: optText(120),
  description: optText(500)
})
export type ExpenseInput = yup.InferType<typeof expenseSchema>

/* ── Appointments ───────────────────────────────────────────────────────────── */
export const appointmentSchema = yup.object({
  patientId: yup.number().integer().positive().required(REQUIRED),
  startsAt: yup
    .string()
    .required(REQUIRED)
    .test('iso', 'common.validation.date', v => !!v && !Number.isNaN(Date.parse(v))),
  durationMin: yup.number().integer().min(5).max(480).default(30),
  reason: optText(200),
  status: oneOf(APPOINTMENT_STATUSES).default('scheduled'),
  notes: optText()
})
export type AppointmentInput = yup.InferType<typeof appointmentSchema>

/* ── X-rays (metadata; the image itself comes as multipart form data) ──────── */
export const xrayMetaSchema = yup.object({
  kind: oneOf(XRAY_KINDS).required(REQUIRED),
  takenAt: reqDate(),
  teeth: teeth(),
  note: optText(500)
})

/* ── Settings lists ─────────────────────────────────────────────────────────── */
export const citySchema = yup.object({
  nameAr: reqText(80),
  nameEn: optText(80)
})

export const procedureSchema = yup.object({
  nameAr: reqText(120),
  nameEn: reqText(120),
  category: oneOf(PROCEDURE_CATEGORIES).required(REQUIRED),
  defaultPrice: amount(),
  active: yup.boolean().default(true)
})

export const clinicSettingsSchema = yup.object({
  clinicName: reqText(120),
  doctorName: optText(120),
  clinicPhone: optText(40),
  clinicAddress: optText(200),
  currency: yup.string().oneOf(['ILS', 'JOD', 'USD'], 'common.validation.choice').required(REQUIRED),
  appointmentMinutes: yup.number().integer().min(5).max(240).required(REQUIRED)
})
export type ClinicSettings = yup.InferType<typeof clinicSettingsSchema>

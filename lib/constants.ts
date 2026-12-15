// Fixed option lists shared by the API (validation) and the UI (pickers, labels).
// Labels live in the locale files under the matching key, e.g. t(`common.gender.${value}`).

export const ROLES = ['admin', 'staff'] as const
export type Role = (typeof ROLES)[number]

export const GENDERS = ['male', 'female'] as const
export type Gender = (typeof GENDERS)[number]

/** Medical conditions a dentist must know before treating (shown as red alerts). */
export const CONDITIONS = [
  'diabetes',
  'hypertension',
  'heart_disease',
  'bleeding_disorder',
  'blood_thinners',
  'asthma',
  'epilepsy',
  'hepatitis',
  'kidney_disease',
  'thyroid',
  'pregnancy',
  'smoker',
  'penicillin_allergy',
  'anesthesia_allergy'
] as const
export type Condition = (typeof CONDITIONS)[number]

/** How the patient heard about the clinic (analytics). */
export const REFERRAL_SOURCES = ['friend', 'family', 'social', 'google', 'walk_in', 'doctor', 'other'] as const
export type ReferralSource = (typeof REFERRAL_SOURCES)[number]

export const TREATMENT_STATUSES = ['planned', 'in_progress', 'done'] as const
export type TreatmentStatus = (typeof TREATMENT_STATUSES)[number]
/** Treatments with these statuses count toward what the patient owes. */
export const BILLABLE_STATUSES: TreatmentStatus[] = ['in_progress', 'done']

export const PAYMENT_METHODS = ['cash', 'card', 'transfer', 'cheque'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export const EXPENSE_CATEGORIES = [
  'supplies',
  'equipment',
  'lab',
  'rent',
  'utilities',
  'salaries',
  'maintenance',
  'marketing',
  'other'
] as const
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]

export const APPOINTMENT_STATUSES = ['scheduled', 'confirmed', 'done', 'cancelled', 'no_show'] as const
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number]

export const XRAY_KINDS = ['panoramic', 'periapical', 'bitewing', 'cephalometric', 'cbct', 'photo', 'other'] as const
export type XrayKind = (typeof XRAY_KINDS)[number]

export const PROCEDURE_CATEGORIES = [
  'diagnostic',
  'preventive',
  'restorative',
  'endodontic',
  'surgery',
  'prosthetic',
  'orthodontic',
  'cosmetic',
  'pediatric',
  'general'
] as const
export type ProcedureCategory = (typeof PROCEDURE_CATEGORIES)[number]

/** FDI tooth numbers. Adult: quadrants 1–4, teeth 1–8. Child: quadrants 5–8, teeth 1–5. */
export const ADULT_TEETH = {
  upperRight: [18, 17, 16, 15, 14, 13, 12, 11],
  upperLeft: [21, 22, 23, 24, 25, 26, 27, 28],
  lowerLeft: [31, 32, 33, 34, 35, 36, 37, 38],
  lowerRight: [48, 47, 46, 45, 44, 43, 42, 41]
}
export const CHILD_TEETH = {
  upperRight: [55, 54, 53, 52, 51],
  upperLeft: [61, 62, 63, 64, 65],
  lowerLeft: [71, 72, 73, 74, 75],
  lowerRight: [85, 84, 83, 82, 81]
}
export const isValidTooth = (n: number) => {
  const q = Math.floor(n / 10)
  const t = n % 10
  return (q >= 1 && q <= 4 && t >= 1 && t <= 8) || (q >= 5 && q <= 8 && t >= 1 && t <= 5)
}

/** Largest X-ray upload accepted by the API (after the browser shrinks it). */
export const MAX_XRAY_BYTES = 4 * 1024 * 1024

export const DEFAULT_CURRENCY = 'ILS'

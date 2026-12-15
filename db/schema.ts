import {
  pgTable,
  serial,
  integer,
  text,
  boolean,
  timestamp,
  date,
  numeric,
  jsonb,
  index,
  uniqueIndex,
  customType
} from 'drizzle-orm/pg-core'

// Raw image bytes (X-rays). Stored in Postgres so the whole system is one database.
const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => 'bytea' })

// Money: numeric(12,2), read back as a JS number.
const money = (name: string) => numeric(name, { precision: 12, scale: 2, mode: 'number' })

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow()

/* ── Users (the dentist + staff) ───────────────────────────────────────────── */
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull().default('staff'), // 'admin' | 'staff'
  active: boolean('active').notNull().default(true),
  createdAt: createdAt()
})

/* ── Clinic settings (key/value) ───────────────────────────────────────────── */
export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull()
})

/* ── Places patients live in (drives "where do patients come from") ───────── */
export const cities = pgTable(
  'cities',
  {
    id: serial('id').primaryKey(),
    nameAr: text('name_ar').notNull(),
    nameEn: text('name_en'),
    createdAt: createdAt()
  },
  t => [uniqueIndex('cities_name_ar_idx').on(t.nameAr)]
)

/* ── Patients — id is the file number ──────────────────────────────────────── */
export const patients = pgTable(
  'patients',
  {
    id: serial('id').primaryKey(),
    fullName: text('full_name').notNull(),
    phone: text('phone'),
    phone2: text('phone2'),
    gender: text('gender'), // 'male' | 'female'
    birthDate: date('birth_date', { mode: 'string' }),
    nationalId: text('national_id'),
    cityId: integer('city_id').references(() => cities.id, { onDelete: 'set null' }),
    address: text('address'),
    occupation: text('occupation'),
    referralSource: text('referral_source'),
    // Medical history
    conditions: text('conditions').array().notNull().default([]),
    allergies: text('allergies'),
    medications: text('medications'),
    notes: text('notes'),
    emergencyName: text('emergency_name'),
    emergencyPhone: text('emergency_phone'),
    createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
  },
  t => [index('patients_city_idx').on(t.cityId), index('patients_phone_idx').on(t.phone)]
)

/* ── Price list of procedures ──────────────────────────────────────────────── */
export const procedures = pgTable('procedures', {
  id: serial('id').primaryKey(),
  nameAr: text('name_ar').notNull(),
  nameEn: text('name_en').notNull(),
  category: text('category').notNull().default('general'),
  defaultPrice: money('default_price').notNull().default(0),
  active: boolean('active').notNull().default(true),
  sort: integer('sort').notNull().default(0)
})

/* ── Treatments (what was done / planned, and what it costs) ───────────────── */
export const treatments = pgTable(
  'treatments',
  {
    id: serial('id').primaryKey(),
    patientId: integer('patient_id')
      .notNull()
      .references(() => patients.id, { onDelete: 'cascade' }),
    procedureId: integer('procedure_id').references(() => procedures.id, { onDelete: 'set null' }),
    name: text('name').notNull(),
    teeth: integer('teeth').array().notNull().default([]), // FDI numbers: 11–48 (adult), 51–85 (child)
    date: date('date', { mode: 'string' }).notNull(),
    price: money('price').notNull().default(0),
    status: text('status').notNull().default('done'), // 'planned' | 'in_progress' | 'done'
    notes: text('notes'),
    createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt()
  },
  t => [index('treatments_patient_idx').on(t.patientId), index('treatments_date_idx').on(t.date)]
)

/* ── Payments received (all money in) ──────────────────────────────────────── */
export const payments = pgTable(
  'payments',
  {
    id: serial('id').primaryKey(),
    patientId: integer('patient_id')
      .notNull()
      .references(() => patients.id, { onDelete: 'cascade' }),
    amount: money('amount').notNull(),
    date: date('date', { mode: 'string' }).notNull(),
    method: text('method').notNull().default('cash'), // 'cash' | 'card' | 'transfer' | 'cheque'
    note: text('note'),
    createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt()
  },
  t => [index('payments_patient_idx').on(t.patientId), index('payments_date_idx').on(t.date)]
)

/* ── Expenses (all money out: equipment, supplies, rent…) ──────────────────── */
export const expenses = pgTable(
  'expenses',
  {
    id: serial('id').primaryKey(),
    date: date('date', { mode: 'string' }).notNull(),
    category: text('category').notNull().default('other'),
    amount: money('amount').notNull(),
    vendor: text('vendor'),
    description: text('description'),
    createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt()
  },
  t => [index('expenses_date_idx').on(t.date)]
)

/* ── Appointments ──────────────────────────────────────────────────────────── */
export const appointments = pgTable(
  'appointments',
  {
    id: serial('id').primaryKey(),
    patientId: integer('patient_id')
      .notNull()
      .references(() => patients.id, { onDelete: 'cascade' }),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    durationMin: integer('duration_min').notNull().default(30),
    reason: text('reason'),
    status: text('status').notNull().default('scheduled'), // 'scheduled' | 'confirmed' | 'done' | 'cancelled' | 'no_show'
    notes: text('notes'),
    createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt()
  },
  t => [index('appointments_starts_idx').on(t.startsAt), index('appointments_patient_idx').on(t.patientId)]
)

/* ── X-rays and clinical photos ────────────────────────────────────────────── */
export const xrays = pgTable(
  'xrays',
  {
    id: serial('id').primaryKey(),
    patientId: integer('patient_id')
      .notNull()
      .references(() => patients.id, { onDelete: 'cascade' }),
    kind: text('kind').notNull().default('periapical'), // 'panoramic' | 'periapical' | 'bitewing' | 'cephalometric' | 'cbct' | 'photo' | 'other'
    takenAt: date('taken_at', { mode: 'string' }).notNull(),
    teeth: integer('teeth').array().notNull().default([]),
    note: text('note'),
    mime: text('mime').notNull(),
    size: integer('size').notNull(),
    width: integer('width'),
    height: integer('height'),
    data: bytea('data').notNull(),
    thumb: bytea('thumb'),
    createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt()
  },
  t => [index('xrays_patient_idx').on(t.patientId)]
)

export type UserRow = typeof users.$inferSelect
export type PatientRow = typeof patients.$inferSelect
export type TreatmentRow = typeof treatments.$inferSelect
export type PaymentRow = typeof payments.$inferSelect
export type ExpenseRow = typeof expenses.$inferSelect
export type AppointmentRow = typeof appointments.$inferSelect
export type CityRow = typeof cities.$inferSelect
export type ProcedureRow = typeof procedures.$inferSelect

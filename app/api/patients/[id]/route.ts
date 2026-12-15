import { eq, sql } from 'drizzle-orm'
import { db, schema } from '@/db'
import { patientSchema } from '@/lib/validation'
import { body, intId, notFound, route } from '@/lib/server/http'
import { chargedSql, lastVisitSql, paidSql, plannedSql, r2 } from '@/lib/server/queries'
import type { Patient } from '@/lib/types'
import type { AppointmentStatus } from '@/lib/constants'

type P = { id: string }

// GET /api/patients/:id → the full patient file with money totals and counts.
export const GET = route<P>(async ({ params }) => {
  const id = intId(params.id)
  const [p] = await db.select().from(schema.patients).where(eq(schema.patients.id, id))
  if (!p) throw notFound()

  const [extra] = await db.execute<Record<string, unknown>>(sql`
    select ${chargedSql} as charged, ${paidSql} as paid, ${plannedSql} as planned, ${lastVisitSql} as last_visit,
      (select count(*) from treatments t where t.patient_id = p.id)::int as treatments,
      (select count(*) from payments x where x.patient_id = p.id)::int as payments,
      (select count(*) from xrays x where x.patient_id = p.id)::int as xrays,
      (select count(*) from appointments x where x.patient_id = p.id)::int as appointments
    from patients p where p.id = ${id}`)

  const city = p.cityId
    ? ((await db.select({ id: schema.cities.id, nameAr: schema.cities.nameAr, nameEn: schema.cities.nameEn }).from(schema.cities).where(eq(schema.cities.id, p.cityId)))[0] ?? null)
    : null

  const [next] = await db.execute<Record<string, unknown>>(sql`
    select id, patient_id, starts_at, duration_min, reason, status, notes, created_at from appointments
    where patient_id = ${id} and starts_at >= now() and status in ('scheduled','confirmed')
    order by starts_at limit 1`)

  const charged = r2(extra.charged as number)
  const paid = r2(extra.paid as number)
  const patient: Patient = {
    ...p,
    conditions: p.conditions as Patient['conditions'],
    gender: p.gender as Patient['gender'],
    referralSource: p.referralSource as Patient['referralSource'],
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    city,
    balance: { charged, paid, balance: r2(charged - paid), planned: r2(extra.planned as number) },
    counts: {
      treatments: extra.treatments as number,
      payments: extra.payments as number,
      xrays: extra.xrays as number,
      appointments: extra.appointments as number
    },
    lastVisit: (extra.last_visit as string) ?? null,
    nextAppointment: next
      ? {
          id: next.id as number,
          patientId: next.patient_id as number,
          startsAt: new Date(next.starts_at as string).toISOString(),
          durationMin: next.duration_min as number,
          reason: (next.reason as string) ?? null,
          status: next.status as AppointmentStatus,
          notes: (next.notes as string) ?? null,
          createdAt: new Date(next.created_at as string).toISOString()
        }
      : null
  }
  return patient
})

export const PATCH = route<P>(async ({ req, params }) => {
  const id = intId(params.id)
  const data = await body(req, patientSchema)
  const res = await db
    .update(schema.patients)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(schema.patients.id, id))
    .returning({ id: schema.patients.id })
  if (!res.length) throw notFound()
  return { id }
})

// Deleting a patient removes their whole file (treatments, payments, X-rays, appointments). Doctor only.
export const DELETE = route<P>(
  async ({ params }) => {
    const id = intId(params.id)
    const res = await db.delete(schema.patients).where(eq(schema.patients.id, id)).returning({ id: schema.patients.id })
    if (!res.length) throw notFound()
    return { ok: true }
  },
  { roles: ['admin'] }
)

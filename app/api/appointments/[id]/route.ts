import { eq } from 'drizzle-orm'
import * as yup from 'yup'
import { db, schema } from '@/db'
import { APPOINTMENT_STATUSES } from '@/lib/constants'
import { appointmentSchema } from '@/lib/validation'
import { badRequest, intId, notFound, route } from '@/lib/server/http'

type P = { id: string }

const statusOnly = yup.object({
  status: yup.mixed<(typeof APPOINTMENT_STATUSES)[number]>().oneOf([...APPOINTMENT_STATUSES], 'common.validation.choice').required('common.validation.required')
})

// PATCH /api/appointments/:id — either a full edit, or just { status } (quick actions).
export const PATCH = route<P>(async ({ req, params }) => {
  const id = intId(params.id)
  const raw = (await req.json().catch(() => null)) as Record<string, unknown> | null
  if (!raw || typeof raw !== 'object') throw badRequest()

  let values: Partial<typeof schema.appointments.$inferInsert>
  if (Object.keys(raw).length === 1 && 'status' in raw) {
    const { status } = await statusOnly.validate(raw, { abortEarly: false, stripUnknown: true })
    values = { status }
  } else {
    const data = await appointmentSchema.validate(raw, { abortEarly: false, stripUnknown: true })
    const [p] = await db.select({ id: schema.patients.id }).from(schema.patients).where(eq(schema.patients.id, data.patientId))
    if (!p) throw badRequest('appointments.errors.patient')
    values = {
      patientId: data.patientId,
      startsAt: new Date(data.startsAt),
      durationMin: data.durationMin,
      reason: data.reason,
      status: data.status ?? 'scheduled',
      notes: data.notes
    }
  }

  const res = await db.update(schema.appointments).set(values).where(eq(schema.appointments.id, id)).returning({ id: schema.appointments.id })
  if (!res.length) throw notFound()
  return { id }
})

export const DELETE = route<P>(async ({ params }) => {
  const id = intId(params.id)
  const res = await db.delete(schema.appointments).where(eq(schema.appointments.id, id)).returning({ id: schema.appointments.id })
  if (!res.length) throw notFound()
  return { ok: true }
})

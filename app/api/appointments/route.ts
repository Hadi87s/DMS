import { eq, sql } from 'drizzle-orm'
import { db, schema } from '@/db'
import { appointmentSchema } from '@/lib/validation'
import { badRequest, body, q, route } from '@/lib/server/http'
import { appointmentCols, toAppointment } from '@/lib/server/appointments'

// GET /api/appointments?from=ISO&to=ISO → appointments starting in [from, to), with the patient's
// name, phone and medical conditions. Without a range: the next 7 days.
export const GET = route(async ({ req }) => {
  const query = q(req)
  const from = query.iso('from') ?? new Date()
  const to = query.iso('to') ?? new Date(from.getTime() + 7 * 86_400_000)
  if (to <= from) throw badRequest()
  if (to.getTime() - from.getTime() > 62 * 86_400_000) throw badRequest() // keep the range sane

  const rows = await db.execute<Record<string, unknown>>(sql`
    select ${appointmentCols}
    from appointments a join patients p on p.id = a.patient_id
    where a.starts_at >= ${from.toISOString()}::timestamptz and a.starts_at < ${to.toISOString()}::timestamptz
    order by a.starts_at, a.id`)
  return { items: rows.map(toAppointment) }
})

export const POST = route(async ({ req, user }) => {
  const data = await body(req, appointmentSchema)
  const [p] = await db.select({ id: schema.patients.id }).from(schema.patients).where(eq(schema.patients.id, data.patientId))
  if (!p) throw badRequest('appointments.errors.patient')
  const [row] = await db
    .insert(schema.appointments)
    .values({
      patientId: data.patientId,
      startsAt: new Date(data.startsAt),
      durationMin: data.durationMin,
      reason: data.reason,
      status: data.status ?? 'scheduled',
      notes: data.notes,
      createdBy: user.id
    })
    .returning({ id: schema.appointments.id })
  return { id: row.id }
})

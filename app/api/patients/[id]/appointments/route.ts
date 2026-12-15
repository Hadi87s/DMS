import { sql } from 'drizzle-orm'
import { db } from '@/db'
import { intId, route } from '@/lib/server/http'
import { appointmentCols, toAppointment } from '@/lib/server/appointments'

type P = { id: string }

// GET /api/patients/:id/appointments → { upcoming (soonest first), past (latest first) }.
// "Upcoming" = has not ended yet.
export const GET = route<P>(async ({ params }) => {
  const id = intId(params.id)
  const rows = await db.execute<Record<string, unknown>>(sql`
    select ${appointmentCols},
      (a.starts_at + make_interval(mins => a.duration_min) >= now()) as upcoming
    from appointments a join patients p on p.id = a.patient_id
    where a.patient_id = ${id}
    order by (a.starts_at + make_interval(mins => a.duration_min) >= now()) desc,
      case when a.starts_at + make_interval(mins => a.duration_min) >= now() then a.starts_at end asc,
      a.starts_at desc`)
  return {
    upcoming: rows.filter(r => r.upcoming).map(toAppointment),
    past: rows.filter(r => !r.upcoming).map(toAppointment)
  }
})

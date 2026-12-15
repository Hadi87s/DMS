import { eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { treatmentSchema } from '@/lib/validation'
import { badRequest, body, notFound, route } from '@/lib/server/http'

// POST /api/treatments → add a treatment (done, in progress or planned) to a patient's file.
export const POST = route(async ({ req, user }) => {
  const data = await body(req, treatmentSchema)
  const [p] = await db.select({ id: schema.patients.id }).from(schema.patients).where(eq(schema.patients.id, data.patientId))
  if (!p) throw notFound()
  if (data.procedureId) {
    const [proc] = await db.select({ id: schema.procedures.id }).from(schema.procedures).where(eq(schema.procedures.id, data.procedureId))
    if (!proc) throw badRequest()
  }
  const [row] = await db
    .insert(schema.treatments)
    .values({ ...data, teeth: data.teeth ?? [], status: data.status as string, createdBy: user.id })
    .returning({ id: schema.treatments.id })
  return { id: row.id }
})

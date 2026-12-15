import { eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { treatmentSchema } from '@/lib/validation'
import { badRequest, body, intId, notFound, route } from '@/lib/server/http'

type P = { id: string }

// PATCH /api/treatments/:id → edit (the whole treatment is sent; the patient can't change).
export const PATCH = route<P>(async ({ req, params }) => {
  const id = intId(params.id)
  const { patientId: _ignored, ...data } = await body(req, treatmentSchema)
  void _ignored
  if (data.procedureId) {
    const [proc] = await db.select({ id: schema.procedures.id }).from(schema.procedures).where(eq(schema.procedures.id, data.procedureId))
    if (!proc) throw badRequest()
  }
  const res = await db
    .update(schema.treatments)
    .set({ ...data, teeth: data.teeth ?? [], status: data.status as string })
    .where(eq(schema.treatments.id, id))
    .returning({ id: schema.treatments.id, patientId: schema.treatments.patientId })
  if (!res.length) throw notFound()
  return res[0]
})

export const DELETE = route<P>(async ({ params }) => {
  const id = intId(params.id)
  const res = await db.delete(schema.treatments).where(eq(schema.treatments.id, id)).returning({ id: schema.treatments.id })
  if (!res.length) throw notFound()
  return { ok: true }
})

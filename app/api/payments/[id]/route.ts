import { eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { paymentSchema } from '@/lib/validation'
import { body, intId, notFound, route } from '@/lib/server/http'

type P = { id: string }

// PATCH /api/payments/:id → correct a recorded payment. Doctor only (keeps the money record trustworthy).
export const PATCH = route<P>(
  async ({ req, params }) => {
    const id = intId(params.id)
    const data = await body(req, paymentSchema)
    const [p] = await db.select({ id: schema.patients.id }).from(schema.patients).where(eq(schema.patients.id, data.patientId))
    if (!p) throw notFound()
    const res = await db
      .update(schema.payments)
      .set({ ...data, method: data.method as string })
      .where(eq(schema.payments.id, id))
      .returning({ id: schema.payments.id })
    if (!res.length) throw notFound()
    return { id }
  },
  { roles: ['admin'] }
)

export const DELETE = route<P>(
  async ({ params }) => {
    const id = intId(params.id)
    const res = await db.delete(schema.payments).where(eq(schema.payments.id, id)).returning({ id: schema.payments.id })
    if (!res.length) throw notFound()
    return { ok: true }
  },
  { roles: ['admin'] }
)

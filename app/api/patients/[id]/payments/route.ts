import { desc, eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { intId, route } from '@/lib/server/http'
import type { Payment } from '@/lib/types'

type P = { id: string }
const pm = schema.payments

// GET /api/patients/:id/payments → the patient's payments, newest first.
export const GET = route<P>(async ({ params }) => {
  const id = intId(params.id)
  const rows = await db
    .select({ id: pm.id, patientId: pm.patientId, amount: pm.amount, date: pm.date, method: pm.method, note: pm.note, createdAt: pm.createdAt })
    .from(pm)
    .where(eq(pm.patientId, id))
    .orderBy(desc(pm.date), desc(pm.id))
  const items: Payment[] = rows.map(r => ({ ...r, method: r.method as Payment['method'], createdAt: r.createdAt.toISOString() }))
  return { items }
})

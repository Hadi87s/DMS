import { desc, eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { intId, route } from '@/lib/server/http'
import type { Treatment } from '@/lib/types'

type P = { id: string }
const t = schema.treatments

// GET /api/patients/:id/treatments → every treatment of the patient, newest first.
export const GET = route<P>(async ({ params }) => {
  const id = intId(params.id)
  const rows = await db
    .select({
      id: t.id,
      patientId: t.patientId,
      procedureId: t.procedureId,
      name: t.name,
      teeth: t.teeth,
      date: t.date,
      price: t.price,
      status: t.status,
      notes: t.notes,
      createdAt: t.createdAt
    })
    .from(t)
    .where(eq(t.patientId, id))
    .orderBy(desc(t.date), desc(t.id))
  const items: Treatment[] = rows.map(r => ({ ...r, status: r.status as Treatment['status'], createdAt: r.createdAt.toISOString() }))
  return { items }
})

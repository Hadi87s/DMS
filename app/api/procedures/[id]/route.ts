import { eq, sql } from 'drizzle-orm'
import { db, schema } from '@/db'
import { procedureSchema } from '@/lib/validation'
import { body, intId, notFound, route } from '@/lib/server/http'
import type { Procedure } from '@/lib/types'

type P = { id: string }

// PATCH /api/procedures/:id → save the whole price-list entry (names, category, price, active).
export const PATCH = route<P>(
  async ({ req, params }) => {
    const id = intId(params.id)
    const data = await body(req, procedureSchema)
    const [row] = await db.update(schema.procedures).set(data).where(eq(schema.procedures.id, id)).returning()
    if (!row) throw notFound()
    return row as Procedure
  },
  { roles: ['admin'] }
)

// DELETE /api/procedures/:id → removes it, unless treatments already use it: then it is archived
// (active = false) so old treatments keep their link. The answer says which one happened.
export const DELETE = route<P>(
  async ({ params }) => {
    const id = intId(params.id)
    const [used] = await db.execute<{ n: number }>(sql`select count(*)::int as n from treatments where procedure_id = ${id}`)
    if (used.n > 0) {
      const [row] = await db.update(schema.procedures).set({ active: false }).where(eq(schema.procedures.id, id)).returning({ id: schema.procedures.id })
      if (!row) throw notFound()
      return { archived: true, deleted: false, treatments: used.n }
    }
    const [row] = await db.delete(schema.procedures).where(eq(schema.procedures.id, id)).returning({ id: schema.procedures.id })
    if (!row) throw notFound()
    return { archived: false, deleted: true, treatments: 0 }
  },
  { roles: ['admin'] }
)

import { eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { expenseSchema } from '@/lib/validation'
import { body, intId, notFound, route } from '@/lib/server/http'

type P = { id: string }

// PATCH /api/expenses/:id → correct a recorded expense. Doctor only.
export const PATCH = route<P>(
  async ({ req, params }) => {
    const id = intId(params.id)
    const data = await body(req, expenseSchema)
    const res = await db
      .update(schema.expenses)
      .set({ ...data, category: data.category as string })
      .where(eq(schema.expenses.id, id))
      .returning({ id: schema.expenses.id })
    if (!res.length) throw notFound()
    return { id }
  },
  { roles: ['admin'] }
)

// DELETE /api/expenses/:id
export const DELETE = route<P>(
  async ({ params }) => {
    const id = intId(params.id)
    const res = await db.delete(schema.expenses).where(eq(schema.expenses.id, id)).returning({ id: schema.expenses.id })
    if (!res.length) throw notFound()
    return { ok: true }
  },
  { roles: ['admin'] }
)

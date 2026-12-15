import { asc } from 'drizzle-orm'
import { db, schema } from '@/db'
import { procedureSchema } from '@/lib/validation'
import { body, route } from '@/lib/server/http'
import type { Procedure } from '@/lib/types'

// GET /api/procedures → the price list (inactive ones too; pickers hide them).
export const GET = route(async () => {
  const items = (await db.select().from(schema.procedures).orderBy(asc(schema.procedures.sort), asc(schema.procedures.id))) as Procedure[]
  return { items }
})

export const POST = route(
  async ({ req }) => {
    const data = await body(req, procedureSchema)
    const [row] = await db.insert(schema.procedures).values({ ...data, sort: 1000 }).returning()
    return row as Procedure
  },
  { roles: ['admin'] }
)

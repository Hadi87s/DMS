import { NextResponse } from 'next/server'
import { and, eq, ne, sql } from 'drizzle-orm'
import { db, schema } from '@/db'
import { citySchema } from '@/lib/validation'
import { badRequest, body, HttpError, intId, notFound, q, route } from '@/lib/server/http'
import type { City } from '@/lib/types'

type P = { id: string }

// PATCH /api/cities/:id → rename a place (Arabic + English).
export const PATCH = route<P>(
  async ({ req, params }) => {
    const id = intId(params.id)
    const data = await body(req, citySchema)
    const [clash] = await db
      .select({ id: schema.cities.id })
      .from(schema.cities)
      .where(and(eq(schema.cities.nameAr, data.nameAr), ne(schema.cities.id, id)))
    if (clash) throw new HttpError(409, 'settings.cities.exists', 'EXISTS')
    const [row] = await db.update(schema.cities).set(data).where(eq(schema.cities.id, id)).returning()
    if (!row) throw notFound()
    return { id: row.id, nameAr: row.nameAr, nameEn: row.nameEn } satisfies City
  },
  { roles: ['admin'] }
)

// DELETE /api/cities/:id[?moveTo=<cityId>] → delete a place. If patients live there, they must be
// moved to another place first (moveTo) — that is also how two names for one place are merged.
// Without moveTo: 409 { code: 'IN_USE', patientCount }.
export const DELETE = route<P>(
  async ({ req, params }) => {
    const id = intId(params.id)
    const moveTo = q(req).int('moveTo')
    const [city] = await db.select({ id: schema.cities.id }).from(schema.cities).where(eq(schema.cities.id, id))
    if (!city) throw notFound()

    const [{ n }] = await db.execute<{ n: number }>(sql`select count(*)::int as n from patients where city_id = ${id}`)
    if (n > 0 && moveTo == null)
      return NextResponse.json({ message: 'settings.areas.inUse', code: 'IN_USE', patientCount: n }, { status: 409 })

    if (moveTo != null) {
      if (moveTo === id) throw badRequest('settings.areas.sameTarget')
      const [target] = await db.select({ id: schema.cities.id }).from(schema.cities).where(eq(schema.cities.id, moveTo))
      if (!target) throw badRequest('settings.areas.targetMissing')
    }

    await db.transaction(async tx => {
      if (moveTo != null && n > 0) await tx.update(schema.patients).set({ cityId: moveTo }).where(eq(schema.patients.cityId, id))
      await tx.delete(schema.cities).where(eq(schema.cities.id, id))
    })
    return { ok: true, moved: moveTo != null ? n : 0 }
  },
  { roles: ['admin'] }
)

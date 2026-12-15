import { sql } from 'drizzle-orm'
import { db, schema } from '@/db'
import { citySchema } from '@/lib/validation'
import { body, HttpError, route } from '@/lib/server/http'
import type { City } from '@/lib/types'

// GET /api/cities → all places with how many patients live there (most used first).
export const GET = route(async () => {
  const rows = await db.execute<Record<string, unknown>>(sql`
    select c.id, c.name_ar, c.name_en, count(p.id)::int as patient_count
    from cities c left join patients p on p.city_id = c.id
    group by c.id order by count(p.id) desc, c.name_ar`)
  const items: City[] = rows.map(r => ({
    id: r.id as number,
    nameAr: r.name_ar as string,
    nameEn: (r.name_en as string) ?? null,
    patientCount: r.patient_count as number
  }))
  return { items }
})

// POST /api/cities → add a place (anyone can, straight from the patient form).
export const POST = route(async ({ req }) => {
  const data = await body(req, citySchema)
  const [row] = await db.insert(schema.cities).values(data).onConflictDoNothing().returning()
  if (!row) throw new HttpError(409, 'settings.cities.exists', 'EXISTS')
  return { id: row.id, nameAr: row.nameAr, nameEn: row.nameEn } satisfies City
})

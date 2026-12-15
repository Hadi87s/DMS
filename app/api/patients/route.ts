import { sql } from 'drizzle-orm'
import { db, schema } from '@/db'
import { patientSchema } from '@/lib/validation'
import { body, q, route } from '@/lib/server/http'
import { chargedSql, cityNameSql, lastVisitSql, nextApptSql, paidSql, plannedSql, r2, reqLang } from '@/lib/server/queries'
import type { PatientListItem } from '@/lib/types'

// GET /api/patients            → every patient with money totals (the list page searches/sorts in the browser)
// GET /api/patients?q=sara     → up to 20 quick matches by name, phone or file number (pickers)
export const GET = route(async ({ req }) => {
  const query = q(req)
  const search = query.str('q')
  const lang = reqLang(req)
  const where = search
    ? sql`where p.full_name ilike ${'%' + search + '%'} or p.phone ilike ${'%' + search.replace(/\s/g, '') + '%'} or p.phone2 ilike ${'%' + search + '%'} or p.id::text = ${search.replace(/^#0*/, '')}`
    : sql``
  const limit = search ? sql`limit 20` : sql``

  const rows = await db.execute<Record<string, unknown>>(sql`
    select p.id, p.full_name, p.phone, p.gender, p.birth_date::text as birth_date, p.city_id, ${cityNameSql(lang)} as city_name,
           p.conditions, p.created_at,
           ${chargedSql} as charged, ${paidSql} as paid, ${plannedSql} as planned,
           ${lastVisitSql} as last_visit, ${nextApptSql} as next_appointment
    from patients p left join cities c on c.id = p.city_id
    ${where}
    order by p.id desc
    ${limit}`)

  const items: PatientListItem[] = rows.map(r => {
    const charged = r2(r.charged as number)
    const paid = r2(r.paid as number)
    return {
      id: r.id as number,
      fullName: r.full_name as string,
      phone: (r.phone as string) ?? null,
      gender: (r.gender as PatientListItem['gender']) ?? null,
      birthDate: (r.birth_date as string) ?? null,
      cityId: (r.city_id as number) ?? null,
      cityName: (r.city_name as string) ?? null,
      conditions: (r.conditions as PatientListItem['conditions']) ?? [],
      createdAt: new Date(r.created_at as string).toISOString(),
      charged,
      paid,
      balance: r2(charged - paid),
      planned: r2(r.planned as number),
      lastVisit: (r.last_visit as string) ?? null,
      nextAppointment: r.next_appointment ? new Date(r.next_appointment as string).toISOString() : null
    }
  })
  return { items }
})

export const POST = route(async ({ req, user }) => {
  const data = await body(req, patientSchema)
  const [row] = await db
    .insert(schema.patients)
    .values({ ...data, createdBy: user.id })
    .returning({ id: schema.patients.id })
  return { id: row.id }
})

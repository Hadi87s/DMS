import { sql, type SQL } from 'drizzle-orm'
import { db } from '@/db'
import { badRequest, CLINIC_TZ, q, route } from '@/lib/server/http'

// GET /api/export?type=patients|treatments|payments|expenses|appointments → a CSV backup (admin only).
// UTF-8 with a BOM and CRLF line ends so Excel opens Arabic text correctly.

const ts = (col: string) => sql.raw(`to_char(${col} at time zone '${CLINIC_TZ.replace(/'/g, '')}', 'YYYY-MM-DD HH24:MI')`)

const QUERIES: Record<string, SQL> = {
  patients: sql`
    select p.id as file_no, p.full_name, p.phone, p.phone2, p.gender, p.birth_date::text as birth_date, p.national_id,
      c.name_ar as city, c.name_en as city_en, p.address, p.occupation, p.referral_source,
      array_to_string(p.conditions, '; ') as conditions, p.allergies, p.medications, p.notes,
      p.emergency_name, p.emergency_phone, ${ts('p.created_at')} as created_at
    from patients p left join cities c on c.id = p.city_id order by p.id`,
  treatments: sql`
    select t.id, t.patient_id as file_no, p.full_name as patient, t.date::text as date, t.name as treatment,
      array_to_string(t.teeth, ' ') as teeth, t.price, t.status, t.notes, ${ts('t.created_at')} as created_at
    from treatments t join patients p on p.id = t.patient_id order by t.date, t.id`,
  payments: sql`
    select x.id, x.patient_id as file_no, p.full_name as patient, x.date::text as date, x.amount, x.method, x.note,
      ${ts('x.created_at')} as created_at
    from payments x join patients p on p.id = x.patient_id order by x.date, x.id`,
  expenses: sql`
    select e.id, e.date::text as date, e.category, e.amount, e.vendor, e.description, ${ts('e.created_at')} as created_at
    from expenses e order by e.date, e.id`,
  appointments: sql`
    select a.id, a.patient_id as file_no, p.full_name as patient, ${ts('a.starts_at')} as starts_at, a.duration_min,
      a.reason, a.status, a.notes, ${ts('a.created_at')} as created_at
    from appointments a join patients p on p.id = a.patient_id order by a.starts_at, a.id`
}

function cell(v: unknown): string {
  if (v == null) return ''
  let s = v instanceof Date ? v.toISOString() : String(v)
  // Stop spreadsheet formulas sneaking in through free text (phone numbers like +970… are left alone).
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s) && !/^[+\-]?[\d\s-]+$/.test(s)) s = `'${s}`
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export const GET = route(
  async ({ req }) => {
    const type = q(req).str('type') ?? ''
    const query = QUERIES[type]
    if (!query) throw badRequest()
    const rows = await db.execute<Record<string, unknown>>(query)
    const head = rows.columns?.map(c => c.name) ?? Object.keys(rows[0] ?? {})
    const lines = [head.join(','), ...rows.map(r => head.map(h => cell(r[h])).join(','))]
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: CLINIC_TZ }).format(new Date())
    return new Response('﻿' + lines.join('\r\n') + '\r\n', {
      headers: {
        'content-type': 'text/csv; charset=utf-8',
        'content-disposition': `attachment; filename="clinic-${type}-${day}.csv"`,
        'cache-control': 'no-store'
      }
    })
  },
  { roles: ['admin'] }
)

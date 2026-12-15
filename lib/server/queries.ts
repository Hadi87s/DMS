import 'server-only'
import { sql, type SQL } from 'drizzle-orm'
import { BILLABLE_STATUSES } from '@/lib/constants'

/**
 * Per-patient money totals as SQL expressions, for use inside a select on `patients p`.
 * charged = billable treatments, paid = payments, planned = treatments still in the plan.
 */
const billable = sql.raw(BILLABLE_STATUSES.map(s => `'${s}'`).join(','))

export const chargedSql = sql<number>`coalesce((select sum(t.price) from treatments t where t.patient_id = p.id and t.status in (${billable})), 0)::float8`
export const paidSql = sql<number>`coalesce((select sum(pm.amount) from payments pm where pm.patient_id = p.id), 0)::float8`
export const plannedSql = sql<number>`coalesce((select sum(t.price) from treatments t where t.patient_id = p.id and t.status = 'planned'), 0)::float8`
export const lastVisitSql = sql<string | null>`(select max(t.date)::text from treatments t where t.patient_id = p.id and t.status <> 'planned')`
export const nextApptSql = sql<string | null>`(select min(a.starts_at) from appointments a where a.patient_id = p.id and a.starts_at >= now() and a.status in ('scheduled','confirmed'))`

/** City name in the request language. */
export const cityNameSql = (lang: 'ar' | 'en'): SQL<string | null> =>
  lang === 'en' ? sql`coalesce(c.name_en, c.name_ar)` : sql`c.name_ar`

export function reqLang(req: { cookies: { get(name: string): { value: string } | undefined } }): 'ar' | 'en' {
  return req.cookies.get('dms_lang')?.value === 'en' ? 'en' : 'ar'
}

/** Rounds float sums to cents. */
export const r2 = (n: number | string | null | undefined) => Math.round(Number(n ?? 0) * 100) / 100

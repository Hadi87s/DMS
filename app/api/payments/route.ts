import { eq, sql } from 'drizzle-orm'
import { db, schema } from '@/db'
import { PAYMENT_METHODS, type PaymentMethod } from '@/lib/constants'
import { paymentSchema } from '@/lib/validation'
import { body, notFound, q, route } from '@/lib/server/http'
import { r2 } from '@/lib/server/queries'
import type { Payment } from '@/lib/types'

// GET /api/payments?from=YYYY-MM-DD&to=YYYY-MM-DD&patientId=&method=
//   → every payment received (with the patient's name), newest first, plus totals for the same filter.
export const GET = route(async ({ req }) => {
  const query = q(req)
  const from = query.date('from')
  const to = query.date('to')
  const patientId = query.int('patientId')
  const method = query.str('method')

  const conds = [sql`true`]
  if (from) conds.push(sql`pm.date >= ${from}`)
  if (to) conds.push(sql`pm.date <= ${to}`)
  if (patientId) conds.push(sql`pm.patient_id = ${patientId}`)
  if (method && (PAYMENT_METHODS as readonly string[]).includes(method)) conds.push(sql`pm.method = ${method}`)
  const where = sql.join(conds, sql` and `)

  const rows = await db.execute<Record<string, unknown>>(sql`
    select pm.id, pm.patient_id, p.full_name, pm.amount::float8 as amount, pm.date::text as date, pm.method, pm.note, pm.created_at
    from payments pm join patients p on p.id = pm.patient_id
    where ${where}
    order by pm.date desc, pm.id desc`)

  const byMethod = Object.fromEntries(PAYMENT_METHODS.map(m => [m, { sum: 0, count: 0 }])) as Record<PaymentMethod, { sum: number; count: number }>
  let sum = 0
  const items: Payment[] = rows.map(r => {
    const amount = r2(r.amount as number)
    const m = r.method as PaymentMethod
    sum += amount
    if (byMethod[m]) {
      byMethod[m].sum += amount
      byMethod[m].count++
    }
    return {
      id: r.id as number,
      patientId: r.patient_id as number,
      patientName: r.full_name as string,
      amount,
      date: r.date as string,
      method: m,
      note: (r.note as string) ?? null,
      createdAt: new Date(r.created_at as string).toISOString()
    }
  })
  for (const m of PAYMENT_METHODS) byMethod[m].sum = r2(byMethod[m].sum)
  return { items, totals: { sum: r2(sum), count: items.length, byMethod } }
})

// POST /api/payments → record money received from a patient (doctor and assistant).
export const POST = route(async ({ req, user }) => {
  const data = await body(req, paymentSchema)
  const [p] = await db.select({ id: schema.patients.id }).from(schema.patients).where(eq(schema.patients.id, data.patientId))
  if (!p) throw notFound()
  const [row] = await db
    .insert(schema.payments)
    .values({ ...data, method: data.method as string, createdBy: user.id })
    .returning({ id: schema.payments.id })
  return { id: row.id }
})

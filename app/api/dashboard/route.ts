import { sql } from 'drizzle-orm'
import { db } from '@/db'
import { CLINIC_TZ, q, route } from '@/lib/server/http'
import { chargedSql, paidSql, r2 } from '@/lib/server/queries'
import { appointmentCols, toAppointment } from '@/lib/server/appointments'
import type { DashboardData } from '@/lib/api/dashboard'
import type { PaymentMethod } from '@/lib/constants'

// GET /api/dashboard?date=YYYY-MM-DD (the browser's today) → everything the dashboard shows, in one request.
// Money figures (totals, who owes) are only sent to the doctor (admin).
export const GET = route(async ({ req, user }) => {
  const date = q(req).date('date') ?? new Intl.DateTimeFormat('en-CA', { timeZone: CLINIC_TZ }).format(new Date())
  const isAdmin = user.role === 'admin'
  const tz = CLINIC_TZ
  const d = sql`${date}::date`
  const monthStart = sql`date_trunc('month', ${d})::date`
  const monthEnd = sql`(date_trunc('month', ${d}) + interval '1 month')::date`
  const weekStart = sql`(${d} - ((extract(dow from ${d})::int + 1) % 7))` // Saturday

  const [todayRows, [counts], recentRows, recallRows] = await Promise.all([
    db.execute<Record<string, unknown>>(sql`
      select ${appointmentCols}
      from appointments a join patients p on p.id = a.patient_id
      where (a.starts_at at time zone ${tz})::date = ${d}
      order by a.starts_at, a.id`),
    db.execute<Record<string, unknown>>(sql`
      select
        (select count(*) from patients)::int as patients,
        (select count(*) from patients p where (p.created_at at time zone ${tz})::date >= ${monthStart}
           and (p.created_at at time zone ${tz})::date < ${monthEnd})::int as new_this_month,
        (select count(*) from appointments a where (a.starts_at at time zone ${tz})::date = ${d}
           and a.status <> 'cancelled')::int as appts_today,
        (select count(*) from appointments a where (a.starts_at at time zone ${tz})::date between ${weekStart} and ${weekStart} + 6
           and a.status <> 'cancelled')::int as appts_week`),
    db.execute<Record<string, unknown>>(sql`
      select pm.id, pm.patient_id, p.full_name as patient_name, pm.amount::float8 as amount, pm.date::text as date, pm.method, pm.note, pm.created_at
      from payments pm join patients p on p.id = pm.patient_id
      order by pm.date desc, pm.created_at desc, pm.id desc
      limit 5`),
    db.execute<Record<string, unknown>>(sql`
      select p.id, p.full_name, p.phone, lv.last_visit::text as last_visit, count(*) over ()::int as total
      from patients p
      join lateral (select max(t.date) as last_visit from treatments t where t.patient_id = p.id and t.status <> 'planned') lv on true
      where lv.last_visit < (${d} - interval '6 months')
        and not exists (select 1 from appointments a where a.patient_id = p.id and a.starts_at >= now() and a.status in ('scheduled','confirmed'))
      order by lv.last_visit desc, p.id
      limit 8`)
  ])

  const data: DashboardData = {
    date,
    today: todayRows.map(toAppointment),
    counts: {
      patients: counts.patients as number,
      newThisMonth: counts.new_this_month as number,
      appointmentsToday: counts.appts_today as number,
      appointmentsWeek: counts.appts_week as number
    },
    recentPayments: recentRows.map(r => ({
      id: r.id as number,
      patientId: r.patient_id as number,
      patientName: r.patient_name as string,
      amount: r2(r.amount as number),
      date: r.date as string,
      method: r.method as PaymentMethod,
      note: (r.note as string) ?? null,
      createdAt: new Date(r.created_at as string).toISOString()
    })),
    recall: recallRows.map(r => ({
      id: r.id as number,
      fullName: r.full_name as string,
      phone: (r.phone as string) ?? null,
      lastVisit: r.last_visit as string
    })),
    recallTotal: (recallRows[0]?.total as number) ?? 0
  }

  if (isAdmin) {
    const [[m], owing] = await Promise.all([
      db.execute<Record<string, unknown>>(sql`
        select
          coalesce((select sum(amount) from payments where date = ${d}), 0)::float8 as received_today,
          coalesce((select sum(amount) from payments where date >= ${monthStart} and date < ${monthEnd}), 0)::float8 as received_month,
          coalesce((select sum(amount) from expenses where date >= ${monthStart} and date < ${monthEnd}), 0)::float8 as expenses_month,
          coalesce((select sum(greatest(b.charged - b.paid, 0)) from (select ${chargedSql} as charged, ${paidSql} as paid from patients p) b), 0)::float8 as outstanding,
          (select count(*) from (select ${chargedSql} as charged, ${paidSql} as paid from patients p) b where b.charged - b.paid > 0.005)::int as owing_count`),
      db.execute<Record<string, unknown>>(sql`
        select b.id, b.full_name, b.phone, (b.charged - b.paid)::float8 as balance
        from (select p.id, p.full_name, p.phone, ${chargedSql} as charged, ${paidSql} as paid from patients p) b
        where b.charged - b.paid > 0.005
        order by b.charged - b.paid desc
        limit 5`)
    ])
    const receivedMonth = r2(m.received_month as number)
    const expensesMonth = r2(m.expenses_month as number)
    data.money = {
      receivedToday: r2(m.received_today as number),
      receivedMonth,
      expensesMonth,
      netMonth: r2(receivedMonth - expensesMonth),
      outstanding: r2(m.outstanding as number),
      owingCount: m.owing_count as number
    }
    data.topOwing = owing.map(r => ({
      id: r.id as number,
      fullName: r.full_name as string,
      phone: (r.phone as string) ?? null,
      balance: r2(r.balance as number)
    }))
  }

  return data
})

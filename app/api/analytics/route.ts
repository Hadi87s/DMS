import { sql, type SQL } from 'drizzle-orm'
import { db } from '@/db'
import { CLINIC_TZ, q, route } from '@/lib/server/http'
import { cityNameSql, r2, reqLang } from '@/lib/server/queries'
import { APPOINTMENT_STATUSES, BILLABLE_STATUSES, type AppointmentStatus } from '@/lib/constants'
import type { AnalyticsResponse } from '@/lib/api/analytics'

type Row = Record<string, unknown>
const n = (v: unknown) => Number(v ?? 0)

const billable = sql.raw(BILLABLE_STATUSES.map(s => `'${s}'`).join(','))

/** Today's date in the clinic's time zone. */
const clinicToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: CLINIC_TZ }).format(new Date())

// GET /api/analytics?from=YYYY-MM-DD&to=YYYY-MM-DD   (no `from` = all time; `to` defaults to today)
// Everything the analytics page shows, in one response. Doctor only.
export const GET = route(
  async ({ req }) => {
    const query = q(req)
    const lang = reqLang(req)
    const from = query.date('from') ?? null
    const to = query.date('to') ?? clinicToday()
    const today = clinicToday()

    /** `col` (a date) falls in the requested period. */
    const inRange = (col: SQL) => (from ? sql`(${col} between ${from}::date and ${to}::date)` : sql`(${col} <= ${to}::date)`)
    /** Local (clinic) date of a timestamp column. */
    const local = (col: SQL) => sql`(${col} at time zone ${CLINIC_TZ})::date`
    const regDate = local(sql`p.created_at`)

    // Patients "seen" in the period: registered, treated or paid in it.
    const seenCte = sql`seen as (
      select p.id from patients p where ${inRange(regDate)}
      union select t.patient_id from treatments t where t.status in (${billable}) and ${inRange(sql`t.date`)}
      union select pm.patient_id from payments pm where ${inRange(sql`pm.date`)}
    )`

    /* ── Where patients come from ─────────────────────────────────────────── */
    const areaRows = await db.execute<Row>(sql`
      with ${seenCte},
      visits as (
        select t.patient_id, count(distinct t.date)::int as n from treatments t
        where t.status in (${billable}) and ${inRange(sql`t.date`)} group by 1
      ),
      paid as (
        select pm.patient_id, sum(pm.amount)::float8 as amount from payments pm
        where ${inRange(sql`pm.date`)} group by 1
      )
      ,
      a as (
      select p.city_id, ${cityNameSql(lang)} as name,
        count(*)::int as all_time,
        count(s.id)::int as patients,
        count(*) filter (where ${inRange(regDate)})::int as new_patients,
        count(*) filter (where ${regDate} > ${to}::date - interval '3 months' and ${regDate} <= ${to}::date)::int as last3,
        count(*) filter (where ${regDate} > ${to}::date - interval '6 months' and ${regDate} <= ${to}::date - interval '3 months')::int as prev3,
        coalesce(sum(v.n), 0)::int as visits,
        coalesce(sum(pd.amount), 0)::float8 as received,
        count(pd.patient_id)::int as payers
      from patients p
      left join cities c on c.id = p.city_id
      left join seen s on s.id = p.id
      left join visits v on v.patient_id = p.id
      left join paid pd on pd.patient_id = p.id
      group by p.city_id, ${cityNameSql(lang)}
      )
      -- Relocation score (areas with a recorded place only): a weighted sum of three shares, 0–100.
      --   40% share of the period's patients + 40% share of the period's income
      --   + 20% share of the newest patients (registered in the last 3 months)
      select a.*,
        case when a.city_id is null then null else round((
          0.4 * coalesce(a.patients::numeric / nullif(sum(a.patients) filter (where a.city_id is not null) over (), 0), 0) +
          0.4 * coalesce(a.received::numeric / nullif(sum(a.received::numeric) filter (where a.city_id is not null) over (), 0), 0) +
          0.2 * coalesce(a.last3::numeric / nullif(sum(a.last3) filter (where a.city_id is not null) over (), 0), 0)
        ) * 100, 1)::float8 end as score
      from a
      order by a.patients desc, a.received desc`)

    const areas: AnalyticsResponse['areas'] = areaRows.map(r => ({
      cityId: (r.city_id as number) ?? null,
      name: (r.name as string) ?? null,
      patients: n(r.patients),
      newPatients: n(r.new_patients),
      allTime: n(r.all_time),
      visits: n(r.visits),
      received: r2(n(r.received)),
      payers: n(r.payers),
      last3: n(r.last3),
      prev3: n(r.prev3),
      score: r.score == null ? null : n(r.score)
    }))

    /* ── Month axis ───────────────────────────────────────────────────────── */
    const [bounds] = await db.execute<Row>(sql`
      select to_char(coalesce(${from}::date, least(
        (select min(date) from payments), (select min(date) from expenses),
        (select min(date) from treatments), (select min(${local(sql`created_at`)}) from patients)
      ), ${to}::date), 'YYYY-MM') as first_month,
      to_char(${to}::date, 'YYYY-MM') as last_month`)
    const firstMonth = bounds.first_month as string
    const lastMonth = bounds.last_month as string
    const monthsCte = sql`m as (
      select to_char(gs, 'YYYY-MM') as ym
      from generate_series(to_date(${firstMonth}, 'YYYY-MM'), to_date(${lastMonth}, 'YYYY-MM'), interval '1 month') gs
    )`

    /* ── Money ────────────────────────────────────────────────────────────── */
    const monthRows = await db.execute<Row>(sql`
      with ${monthsCte},
      i as (select to_char(date, 'YYYY-MM') as ym, sum(amount)::float8 as v from payments where ${inRange(sql`date`)} group by 1),
      e as (select to_char(date, 'YYYY-MM') as ym, sum(amount)::float8 as v from expenses where ${inRange(sql`date`)} group by 1),
      np as (select to_char(${local(sql`created_at`)}, 'YYYY-MM') as ym, count(*)::int as v from patients where ${inRange(local(sql`created_at`))} group by 1)
      select m.ym, coalesce(i.v, 0) as income, coalesce(e.v, 0) as expenses, coalesce(np.v, 0) as new_patients
      from m left join i using (ym) left join e using (ym) left join np using (ym)
      order by m.ym`)

    const months = monthRows.map(r => {
      const income = r2(n(r.income))
      const expenses = r2(n(r.expenses))
      return { month: r.ym as string, income, expenses, net: r2(income - expenses) }
    })

    const methodRows = await db.execute<Row>(sql`
      select method, sum(amount)::float8 as total, count(*)::int as count from payments
      where ${inRange(sql`date`)} group by method order by 2 desc`)
    const categoryRows = await db.execute<Row>(sql`
      select category, sum(amount)::float8 as total, count(*)::int as count from expenses
      where ${inRange(sql`date`)} group by category order by 2 desc`)

    /* ── Treatments ───────────────────────────────────────────────────────── */
    const procName = lang === 'en' ? sql`coalesce(pr.name_en, t.name)` : sql`coalesce(pr.name_ar, t.name)`
    const procRows = await db.execute<Row>(sql`
      select ${procName} as name, count(*)::int as count, sum(t.price)::float8 as value
      from treatments t left join procedures pr on pr.id = t.procedure_id
      where t.status in (${billable}) and ${inRange(sql`t.date`)}
      group by 1 order by 2 desc, 3 desc`)
    const [tTot] = await db.execute<Row>(sql`
      select count(*)::int as count, coalesce(sum(price), 0)::float8 as billed,
        count(distinct (patient_id, date))::int as visits
      from treatments t where t.status in (${billable}) and ${inRange(sql`t.date`)}`)

    const income = r2(months.reduce((s, m) => s + m.income, 0))
    const expenses = r2(months.reduce((s, m) => s + m.expenses, 0))
    const billed = r2(n(tTot.billed))
    const visits = n(tTot.visits)

    /* ── Patients seen in the period ──────────────────────────────────────── */
    const ageAt = sql`least(${to}::date, ${today}::date)`
    const [demo] = await db.execute<Row>(sql`
      with ${seenCte}
      select
        count(*)::int as seen,
        count(*) filter (where ${inRange(regDate)})::int as new_total,
        coalesce(json_agg(json_build_object('g', p.gender)), '[]') as genders,
        coalesce(json_agg(json_build_object('r', p.referral_source)), '[]') as referrals,
        coalesce(json_agg(json_build_object('a', case when p.birth_date is null then null
          else date_part('year', age(${ageAt}, p.birth_date))::int end)), '[]') as ages
      from patients p join seen s on s.id = p.id`)

    const countBy = <K>(list: { [k: string]: unknown }[], key: string) => {
      const m = new Map<K, number>()
      for (const x of list) m.set(x[key] as K, (m.get(x[key] as K) ?? 0) + 1)
      return [...m.entries()]
    }
    const genderList = (demo.genders as { g: string | null }[]) ?? []
    const referralList = (demo.referrals as { r: string | null }[]) ?? []
    const ageList = ((demo.ages as { a: number | null }[]) ?? []).map(x => x.a)
    const AGE_GROUPS: [string, number, number][] = [
      ['0-12', 0, 12],
      ['13-17', 13, 17],
      ['18-29', 18, 29],
      ['30-44', 30, 44],
      ['45-59', 45, 59],
      ['60+', 60, 200]
    ]
    const ages = AGE_GROUPS.map(([group, lo, hi]) => ({ group, count: ageList.filter(a => a != null && a >= lo && a <= hi).length }))
    const unknownAge = ageList.filter(a => a == null || a < 0).length
    if (unknownAge) ages.push({ group: 'unknown', count: unknownAge })

    /* ── Appointments ─────────────────────────────────────────────────────── */
    const apptLocal = sql`(a.starts_at at time zone ${CLINIC_TZ})`
    const statusRows = await db.execute<Row>(sql`
      select a.status, count(*)::int as count from appointments a
      where ${inRange(sql`${apptLocal}::date`)} group by 1`)
    const dowRows = await db.execute<Row>(sql`
      select extract(isodow from ${apptLocal})::int as dow, count(*)::int as count from appointments a
      where a.status <> 'cancelled' and ${inRange(sql`${apptLocal}::date`)} group by 1 order by 1`)
    const hourRows = await db.execute<Row>(sql`
      select extract(hour from ${apptLocal})::int as hour, count(*)::int as count from appointments a
      where a.status <> 'cancelled' and ${inRange(sql`${apptLocal}::date`)} group by 1 order by 1`)

    const byStatus = Object.fromEntries(APPOINTMENT_STATUSES.map(s => [s, 0])) as Record<AppointmentStatus, number>
    for (const r of statusRows) if ((r.status as string) in byStatus) byStatus[r.status as AppointmentStatus] = n(r.count)
    const apptTotal = Object.values(byStatus).reduce((s, v) => s + v, 0)
    const attended = byStatus.done + byStatus.no_show

    const res: AnalyticsResponse = {
      range: { from, to, firstMonth, lastMonth },
      areas,
      money: {
        income,
        expenses,
        net: r2(income - expenses),
        billed,
        months,
        byMethod: methodRows.map(r => ({ method: r.method as never, total: r2(n(r.total)), count: n(r.count) })),
        byCategory: categoryRows.map(r => ({ category: r.category as never, total: r2(n(r.total)), count: n(r.count) }))
      },
      patients: {
        seen: n(demo.seen),
        newTotal: n(demo.new_total),
        newByMonth: monthRows.map(r => ({ month: r.ym as string, count: n(r.new_patients) })),
        gender: countBy<string | null>(genderList, 'g')
          .map(([gender, count]) => ({ gender: gender as never, count }))
          .sort((a, b) => b.count - a.count),
        ages,
        referral: countBy<string | null>(referralList, 'r')
          .map(([source, count]) => ({ source: source as never, count }))
          .sort((a, b) => b.count - a.count)
      },
      treatments: {
        count: n(tTot.count),
        billed,
        visits,
        avgPerVisit: visits ? r2(billed / visits) : 0,
        procedures: procRows.map(r => ({ name: r.name as string, count: n(r.count), value: r2(n(r.value)) }))
      },
      appointments: {
        total: apptTotal,
        byStatus,
        noShowRate: attended ? byStatus.no_show / attended : null,
        cancelRate: apptTotal ? byStatus.cancelled / apptTotal : null,
        byWeekday: dowRows.map(r => ({ dow: n(r.dow), count: n(r.count) })),
        byHour: hourRows.map(r => ({ hour: n(r.hour), count: n(r.count) }))
      }
    }
    return res
  },
  { roles: ['admin'] }
)

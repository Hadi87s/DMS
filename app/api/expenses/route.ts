import { sql } from 'drizzle-orm'
import { db, schema } from '@/db'
import { expenseSchema } from '@/lib/validation'
import { body, q, route } from '@/lib/server/http'
import { r2 } from '@/lib/server/queries'
import { EXPENSE_CATEGORIES, type ExpenseCategory } from '@/lib/constants'
import { previousPeriod } from '@/components/analytics/range'
import type { Expense } from '@/lib/types'
import type { ExpensesResponse } from '@/lib/api/expenses'

const toExpense = (r: Record<string, unknown>): Expense => ({
  id: r.id as number,
  date: r.date as string,
  category: r.category as ExpenseCategory,
  amount: r2(r.amount as number),
  vendor: (r.vendor as string) ?? null,
  description: (r.description as string) ?? null,
  createdAt: new Date(r.created_at as string).toISOString()
})

// GET /api/expenses?from=YYYY-MM-DD&to=YYYY-MM-DD&category=rent
//   → every expense in the range (newest first), the total, totals per category (biggest first)
//     and the total of the equal period just before (for "vs previous period").
export const GET = route(
  async ({ req }) => {
    const query = q(req)
    const from = query.date('from')
    const to = query.date('to')
    const cat = query.str('category')
    const category = cat && (EXPENSE_CATEGORIES as readonly string[]).includes(cat) ? cat : undefined

    const where = (f?: string, t?: string) => sql`
      where true
      ${f ? sql`and e.date >= ${f}::date` : sql``}
      ${t ? sql`and e.date <= ${t}::date` : sql``}
      ${category ? sql`and e.category = ${category}` : sql``}`

    const rows = await db.execute<Record<string, unknown>>(sql`
      select e.id, e.date::text as date, e.category, e.amount::float8 as amount, e.vendor, e.description, e.created_at
      from expenses e ${where(from, to)}
      order by e.date desc, e.id desc`)
    const items = rows.map(toExpense)

    const totals = new Map<ExpenseCategory, { total: number; count: number }>()
    for (const e of items) {
      const c = totals.get(e.category) ?? { total: 0, count: 0 }
      c.total += e.amount
      c.count++
      totals.set(e.category, c)
    }
    const byCategory = [...totals.entries()]
      .map(([category, v]) => ({ category, total: r2(v.total), count: v.count }))
      .sort((a, b) => b.total - a.total)

    let previous: ExpensesResponse['previous'] = null
    if (from && to) {
      const p = previousPeriod(from, to)
      const [row] = await db.execute<{ total: number }>(sql`
        select coalesce(sum(e.amount), 0)::float8 as total from expenses e ${where(p.from, p.to)}`)
      previous = { ...p, total: r2(row.total) }
    }

    const res: ExpensesResponse = {
      items,
      total: r2(items.reduce((s, e) => s + e.amount, 0)),
      count: items.length,
      byCategory,
      previous
    }
    return res
  },
  { roles: ['admin'] }
)

// POST /api/expenses → record money spent (equipment, supplies, rent…).
export const POST = route(
  async ({ req, user }) => {
    const data = await body(req, expenseSchema)
    const [row] = await db
      .insert(schema.expenses)
      .values({ ...data, category: data.category as string, createdBy: user.id })
      .returning({ id: schema.expenses.id })
    return { id: row.id }
  },
  { roles: ['admin'] }
)

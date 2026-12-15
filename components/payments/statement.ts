import { BILLABLE_STATUSES } from '@/lib/constants'
import type { Payment, Treatment } from '@/lib/types'

export interface StatementEntry {
  key: string
  date: string
  kind: 'charge' | 'payment'
  treatment?: Treatment
  payment?: Payment
  amount: number
  /** What the patient owes after this line (negative = credit). */
  balance: number
}

/**
 * The patient's account in date order: billable treatments add to the balance, payments take
 * away from it. Planned treatments are left out (not billed yet). Same day: charges first.
 */
export function buildStatement(treatments: Treatment[], payments: Payment[]) {
  const lines: Omit<StatementEntry, 'balance'>[] = [
    ...treatments
      .filter(t => BILLABLE_STATUSES.includes(t.status))
      .map(t => ({ key: `t${t.id}`, date: t.date, kind: 'charge' as const, treatment: t, amount: t.price })),
    ...payments.map(p => ({ key: `p${p.id}`, date: p.date, kind: 'payment' as const, payment: p, amount: p.amount }))
  ]
  lines.sort((a, b) => a.date.localeCompare(b.date) || (a.kind === b.kind ? 0 : a.kind === 'charge' ? -1 : 1) || a.key.localeCompare(b.key, undefined, { numeric: true }))
  let running = 0
  let charged = 0
  let paid = 0
  const entries: StatementEntry[] = lines.map(l => {
    if (l.kind === 'charge') charged += l.amount
    else paid += l.amount
    running = Math.round((running + (l.kind === 'charge' ? l.amount : -l.amount)) * 100) / 100
    return { ...l, balance: running }
  })
  return { entries, charged: Math.round(charged * 100) / 100, paid: Math.round(paid * 100) / 100, balance: running }
}

'use client'

import { money } from '@/lib/format'
import { useCurrency } from '@/lib/api/lookups'
import { cn } from '@/lib/utils'

/**
 * Money amount in the clinic currency. `tone="balance"` colours what a patient owes (red when
 * they owe, green when they have credit).
 */
export default function Money({ value, tone, className }: { value: number | null | undefined; tone?: 'balance' | 'in' | 'out'; className?: string }) {
  const currency = useCurrency()
  const v = Number(value ?? 0)
  const color =
    tone === 'balance' ? (v > 0 ? 'text-danger' : v < 0 ? 'text-success' : 'text-muted') : tone === 'in' ? 'text-success' : tone === 'out' ? 'text-danger' : ''
  return (
    <span dir='ltr' className={cn('tabular whitespace-nowrap', color, className)}>
      {money(v, currency)}
    </span>
  )
}

'use client'

import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface Column {
  key: string | number
  label: string // axis label under the column
  value: number
  display: ReactNode // formatted value (cap label / hover)
  detail: string // accessible name: "Sunday: 12 appointments"
}

/**
 * Vertical columns in HTML, laid out in reading order (right-to-left in Arabic, so time runs the way
 * the page reads). Thin columns (≤ 24px) with a 4px rounded cap on a hairline baseline. Only the
 * highlighted columns carry a value on the cap; every value shows on hover / keyboard focus and in
 * the card's table view.
 *
 * `emphasis="max"`: the largest column is teal, the rest gray (the story is "the busiest one").
 */
export default function ColumnChart({
  columns,
  color,
  context,
  emphasis = 'none',
  labelKeys = [],
  height = 160,
  labelEvery = 1,
  ariaLabel
}: {
  columns: Column[]
  color: string
  context?: string
  emphasis?: 'max' | 'none'
  labelKeys?: (string | number)[]
  height?: number
  labelEvery?: number
  ariaLabel?: string
}) {
  const [active, setActive] = useState<string | number | null>(null)
  const max = Math.max(0, ...columns.map(c => c.value))
  const maxKey = columns.find(c => c.value === max && max > 0)?.key

  return (
    <div role='list' aria-label={ariaLabel} className='w-full'>
      <div className='relative flex items-end gap-1 border-b border-border' style={{ height: height + 22 }}>
        {columns.map(c => {
          const h = max > 0 ? Math.max((c.value / max) * height, c.value > 0 ? 3 : 0) : 0
          const isMax = c.key === maxKey
          const fill = emphasis === 'max' && !isMax ? (context ?? color) : color
          const showValue = active === c.key || labelKeys.includes(c.key) || (emphasis === 'max' && isMax)
          return (
            <div
              key={c.key}
              role='listitem'
              tabIndex={0}
              aria-label={c.detail}
              title={c.detail}
              onPointerEnter={() => setActive(c.key)}
              onPointerLeave={() => setActive(a => (a === c.key ? null : a))}
              onFocus={() => setActive(c.key)}
              onBlur={() => setActive(a => (a === c.key ? null : a))}
              className='group flex h-full min-w-0 flex-1 cursor-default flex-col items-center justify-end rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent'
            >
              <span className={cn('mb-1 whitespace-nowrap text-[11px] font-medium text-foreground tabular', !showValue && 'invisible')}>{c.display}</span>
              <span
                className={cn('block w-full max-w-6 rounded-t-[4px] transition-[height,filter] duration-500', active === c.key && 'brightness-110')}
                style={{ height: h, background: fill }}
              />
            </div>
          )
        })}
      </div>
      <div className='mt-1.5 flex gap-1'>
        {columns.map((c, i) => (
          <span
            key={c.key}
            className={cn(
              'line-clamp-2 min-w-0 flex-1 break-words text-center text-[10.5px] leading-tight text-muted',
              // Phones: every third label when there are many columns (the rest stay on hover / in the table).
              columns.length > 8 && i % 3 !== 0 && 'max-sm:invisible'
            )}
          >
            {i % labelEvery === 0 ? c.label : ''}
          </span>
        ))}
      </div>
    </div>
  )
}

'use client'

import type { ReactNode } from 'react'
import Icon from '@/components/icon/Icon'
import { cn } from '@/lib/utils'

export interface BarListRow {
  key: string | number
  label: ReactNode
  value: number
  /** The one number printed at the bar's end (formatted). */
  display: ReactNode
  /** Extra detail for hover / screen readers (e.g. share). */
  detail?: string
  icon?: string
  /** Bar colour (defaults to the list colour). */
  color?: string
  /** Leading marker beside the label (e.g. rank). */
  marker?: ReactNode
}

/**
 * Horizontal bar chart as an HTML list: one bar per row from a shared baseline at the start edge
 * (so it mirrors itself in Arabic), the value at the bar's end, the label before it. On a phone the
 * bar drops under the label. Bars are ≤ 14px thick with a 4px rounded data end.
 */
export default function BarList({
  rows,
  color,
  labelWidth = '9.5rem',
  max,
  ariaLabel,
  stacked
}: {
  rows: BarListRow[]
  color: string
  labelWidth?: string
  max?: number
  ariaLabel?: string
  /** Always put the bar under the label (narrow cards). */
  stacked?: boolean
}) {
  const top = max ?? Math.max(0, ...rows.map(r => r.value))
  return (
    <ul className={cn('flex flex-col gap-3', !stacked && 'sm:gap-2.5')} aria-label={ariaLabel}>
      {rows.map(r => {
        const pct = top > 0 ? (r.value / top) * 100 : 0
        return (
          <li
            key={r.key}
            className={cn('grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5', !stacked && 'sm:grid-cols-[var(--bl-label)_minmax(0,1fr)_auto]')}
            style={{ ['--bl-label' as string]: labelWidth }}
            title={r.detail}
          >
            <span className='flex min-w-0 items-center gap-2 text-sm text-foreground'>
              {r.marker}
              {r.icon && <Icon icon={r.icon} fontSize={15} className='shrink-0 text-muted' />}
              <span className='truncate'>{r.label}</span>
            </span>
            <span className={cn('col-span-2 row-start-2 h-3 min-w-0', !stacked && 'sm:col-span-1 sm:row-start-auto sm:h-3.5')} aria-hidden>
              <span
                className='block h-full rounded-e-[4px] transition-[width] duration-500'
                style={{ width: `max(${pct}%, ${r.value > 0 ? 3 : 0}px)`, background: r.color ?? color }}
              />
            </span>
            <span className={cn('col-start-2 row-start-1 text-end text-sm font-medium text-foreground tabular', !stacked && 'sm:col-start-auto sm:row-start-auto')}>
              {r.display}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

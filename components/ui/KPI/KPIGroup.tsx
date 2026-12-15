'use client'

/**
 * KPIGroup — arranges several <KPI> blocks into a dashboard layout.
 *
 * - `divided` (default): one bordered card, KPIs separated by hairline dividers. The
 *   dividers are drawn with a 1px grid gap over a `bg-separator` layer, so they appear
 *   between cells on both axes and adapt automatically when the grid reflows.
 * - `separated`: each KPI in its own bordered card.
 *
 * Columns come from the `.kpi-grid` helper (app/globals.css): `columns` on ≥sm screens,
 * a single column on mobile — so a divided row of KPIs stacks cleanly on small screens.
 *
 * @example
 * <KPIGroup>
 *   <KPI label="Total Subscribers" value="71,897" change={12} />
 *   <KPI label="Avg. Open Rate"    value="58.16%" change={2.02} />
 *   <KPI label="Avg. Click Rate"   value="24.57%" change={-4.05} />
 * </KPIGroup>
 */
import { Children, isValidElement, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import type { KPIGroupProps } from './types'

export function KPIGroup({ children, variant = 'divided', columns, className }: KPIGroupProps) {
  const items = Children.toArray(children).filter(isValidElement)
  const cols = columns ?? Math.max(1, items.length)
  const style = { '--kpi-cols': cols } as CSSProperties

  if (variant === 'separated') {
    return (
      <div className={cn('kpi-grid grid gap-4', className)} style={style}>
        {items.map((child, i) => (
          <div key={i} className="rounded-[var(--app-radius)] border border-border bg-surface p-5">
            {child}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className={cn('overflow-hidden rounded-[var(--app-radius)] border border-border', className)}>
      <div className="kpi-grid grid gap-px bg-separator" style={style}>
        {items.map((child, i) => (
          <div key={i} className="bg-surface p-5">
            {child}
          </div>
        ))}
      </div>
    </div>
  )
}

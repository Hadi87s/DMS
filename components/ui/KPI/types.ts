import type { ReactNode } from 'react'

export interface KPIProps {
  /** Metric label, e.g. "Total Revenue". */
  label: ReactNode
  /** The metric value, e.g. "$228,451" or 71897. */
  value: ReactNode
  /**
   * Period-over-period change as a percentage. Its sign drives the trend chip:
   * positive → green / up, negative → red / down, `0` (or omitted) → neutral (plain text).
   */
  change?: number
  /** Override the trend text (defaults to `` `${Math.abs(change)}%` ``). */
  changeText?: ReactNode
  /** Force the trend direction regardless of the `change` sign. */
  trend?: 'up' | 'down' | 'neutral'
  /** Optional leading icon shown next to the label. */
  icon?: ReactNode
  className?: string
}

export interface KPIGroupProps {
  /** `KPI` elements. */
  children: ReactNode
  /**
   * - `'divided'` (default): one bordered card, KPIs separated by hairline dividers.
   * - `'separated'`: each KPI sits in its own bordered card.
   */
  variant?: 'divided' | 'separated'
  /** Columns on `≥sm` screens (defaults to the number of KPIs). Always one column on mobile. */
  columns?: number
  className?: string
}

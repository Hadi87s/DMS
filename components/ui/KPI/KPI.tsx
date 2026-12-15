'use client'

/**
 * KPI — a single key-performance-indicator block: a label, a large value, and a
 * colored trend chip (▲ green / ▼ red / neutral). Built from free HeroUI v3 pieces.
 * Compose several inside <KPIGroup> for the divided / grid dashboard layouts.
 *
 * @example
 * <KPI label="Total Revenue" value="$228,451" change={33} />
 * <KPI label="Total Profit"  value="$156,540" change={0} />        // neutral
 */
import { Chip } from '@heroui/react'
import Icon from '@/components/icon/Icon'
import { cn } from '@/lib/utils'
import type { KPIProps } from './types'

function resolveTrend(change?: number, trend?: 'up' | 'down' | 'neutral'): 'up' | 'down' | 'neutral' {
  if (trend) return trend
  if (change == null || change === 0) return 'neutral'
  return change > 0 ? 'up' : 'down'
}

export function KPI({ label, value, change, changeText, trend, icon, className }: KPIProps) {
  const dir = resolveTrend(change, trend)
  const text = changeText ?? (change != null ? `${Math.abs(change)}%` : null)

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center gap-1.5 text-muted">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-3xl font-bold leading-none tracking-tight">{value}</span>

        {text != null &&
          (dir === 'neutral' ? (
            <span className="text-sm font-medium text-muted">{text}</span>
          ) : (
            <Chip size="sm" variant="soft" color={dir === 'up' ? 'success' : 'danger'} className="gap-0.5">
              <Icon icon={dir === 'up' ? 'lucide:arrow-up' : 'lucide:arrow-down'} fontSize={13} />
              {text}
            </Chip>
          ))}
      </div>
    </div>
  )
}

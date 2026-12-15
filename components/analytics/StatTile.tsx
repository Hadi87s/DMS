'use client'

import type { ReactNode } from 'react'
import { Skeleton } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { cn } from '@/lib/utils'

/**
 * One headline number: label, value, and an optional change vs a named period. The change is
 * coloured by whether that direction is good (`goodWhen`), and always carries an arrow + text.
 */
export function StatTile({
  label,
  value,
  icon,
  change,
  goodWhen = 'up',
  changeLabel,
  hint,
  isLoading,
  tone
}: {
  label: ReactNode
  value: ReactNode
  icon?: string
  change?: number | null // fraction, e.g. 0.12 = +12%
  goodWhen?: 'up' | 'down'
  changeLabel?: ReactNode
  hint?: ReactNode
  isLoading?: boolean
  tone?: 'accent' | 'amber' | 'danger'
}) {
  const dir = change == null || !Number.isFinite(change) || Math.round(change * 100) === 0 ? 'flat' : change > 0 ? 'up' : 'down'
  const good = dir === 'flat' ? null : dir === goodWhen
  return (
    <div className='flex min-w-0 flex-col gap-2 rounded-2xl border border-border bg-surface p-4 shadow-[var(--surface-shadow)] sm:p-5'>
      <div className='flex items-center gap-2 text-sm text-muted'>
        {icon && (
          <span
            className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
              tone === 'amber' ? 'bg-amber-soft text-amber' : tone === 'danger' ? 'bg-danger/10 text-danger' : 'bg-accent/10 text-accent'
            )}
          >
            <Icon icon={icon} fontSize={15} />
          </span>
        )}
        <span className='truncate'>{label}</span>
      </div>
      {isLoading ? (
        <Skeleton className='h-8 w-28 rounded-lg' />
      ) : (
        <div className='text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-[28px]'>{value}</div>
      )}
      {!isLoading && (change !== undefined || hint) && (
        <div className='flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted'>
          {change !== undefined &&
            (change == null ? null : (
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium',
                  good == null ? 'bg-foreground/5 text-muted' : good ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                )}
              >
                <Icon icon={dir === 'up' ? 'lucide:arrow-up' : dir === 'down' ? 'lucide:arrow-down' : 'lucide:minus'} fontSize={12} />
                <bdi dir='ltr' className='tabular'>
                  {Math.abs(Math.round(change * 100))}%
                </bdi>
              </span>
            ))}
          {changeLabel && <span>{changeLabel}</span>}
          {hint && <span>{hint}</span>}
        </div>
      )}
    </div>
  )
}

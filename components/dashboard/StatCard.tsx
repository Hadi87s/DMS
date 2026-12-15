'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { Card } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { cn } from '@/lib/utils'

/** A calm metric card: small icon + label, a large value and an optional hint line. */
export default function StatCard({
  icon,
  label,
  value,
  hint,
  href,
  tone = 'accent',
  className
}: {
  icon: string
  label: ReactNode
  value: ReactNode
  hint?: ReactNode
  href?: string
  tone?: 'accent' | 'amber' | 'danger' | 'success'
  className?: string
}) {
  const toneCls = {
    accent: 'bg-accent/10 text-accent',
    amber: 'bg-amber-soft text-amber',
    danger: 'bg-danger/10 text-danger',
    success: 'bg-success/10 text-success'
  }[tone]
  const body = (
    <Card className={cn('h-full gap-2 p-4 transition-colors', href && 'hover:border-accent/30', className)}>
      <div className='flex items-center gap-2'>
        <span className={cn('flex h-7 w-7 items-center justify-center rounded-lg', toneCls)}>
          <Icon icon={icon} fontSize={15} />
        </span>
        <span className='truncate text-xs font-medium text-muted'>{label}</span>
      </div>
      <div className='tabular text-[26px] font-medium leading-none tracking-tight text-foreground' style={{ fontFamily: 'var(--font-heading)' }}>
        {value}
      </div>
      {hint && <div className='truncate text-xs text-muted'>{hint}</div>}
    </Card>
  )
  return href ? (
    <Link href={href} className='block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-accent'>
      {body}
    </Link>
  ) : (
    body
  )
}

'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import Icon from '@/components/icon/Icon'
import useLanguage from '@/core/hooks/useLanguage'

/** Page title row: optional back link, serif title, subtitle and actions on the end side. */
export default function PageHeader({
  title,
  subtitle,
  actions,
  backHref,
  backLabel,
  kicker
}: {
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  backHref?: string
  backLabel?: string
  kicker?: ReactNode
}) {
  const { isRTL } = useLanguage()
  return (
    <div className='mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between'>
      <div className='min-w-0'>
        {backHref && (
          <Link href={backHref} className='mb-2 inline-flex items-center gap-1 text-sm text-muted hover:text-foreground'>
            <Icon icon={isRTL ? 'lucide:arrow-right' : 'lucide:arrow-left'} fontSize={15} />
            {backLabel}
          </Link>
        )}
        {kicker && <div className='mb-1 text-xs font-medium uppercase tracking-wider text-amber'>{kicker}</div>}
        <h1 className='text-3xl font-medium leading-tight text-foreground md:text-[34px]'>{title}</h1>
        {subtitle && <p className='mt-1.5 text-sm text-muted'>{subtitle}</p>}
      </div>
      {actions && <div className='flex flex-wrap items-center gap-2'>{actions}</div>}
    </div>
  )
}

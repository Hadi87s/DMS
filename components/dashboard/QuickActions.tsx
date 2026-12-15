'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import Icon from '@/components/icon/Icon'
import { useAbility } from '@/core/hooks/useAbility'

/** Shortcuts to the create forms (each page opens its form for ?new=1). */
export default function QuickActions() {
  const { t } = useTranslation()
  const ability = useAbility()
  const items = [
    { href: '/appointments?new=1', icon: 'lucide:calendar-plus', label: t('nav.new.appointment'), show: ability.can('create', 'Appointments') },
    { href: '/patients?new=1', icon: 'lucide:user-round-plus', label: t('nav.new.patient'), show: ability.can('create', 'Patients') },
    { href: '/payments?new=1', icon: 'lucide:banknote-arrow-down', label: t('nav.new.payment'), show: ability.can('create', 'Payments') },
    { href: '/expenses?new=1', icon: 'lucide:receipt-text', label: t('nav.new.expense'), show: ability.can('create', 'Finance') }
  ].filter(i => i.show)

  return (
    <nav aria-label={t('dashboard.quickActions')} className='grid grid-cols-2 gap-2 sm:flex sm:flex-wrap'>
      {items.map(i => (
        <Link
          key={i.href}
          href={i.href}
          className='flex min-h-11 items-center gap-2 rounded-xl border border-border bg-surface px-3.5 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:bg-accent/[0.04] focus-visible:ring-2 focus-visible:ring-accent outline-none'
        >
          <Icon icon={i.icon} fontSize={17} className='shrink-0 text-accent' />
          <span className='truncate'>{i.label}</span>
        </Link>
      ))}
    </nav>
  )
}

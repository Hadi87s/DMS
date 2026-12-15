'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar, Card } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import Money from '@/components/kit/Money'
import { recallUrl } from '@/components/appointments/utils'
import { useClinicSettings } from '@/lib/api/lookups'
import { fmtDate, initials, todayISO } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import type { DashboardData } from '@/lib/api/dashboard'

/** Card with a serif title, optional hint and a link on the end side. */
export function Panel({ title, hint, link, children }: { title: ReactNode; hint?: ReactNode; link?: { href: string; label: string }; children: ReactNode }) {
  return (
    <Card className='gap-0 p-0'>
      <div className='flex items-start justify-between gap-3 px-5 pb-2 pt-5'>
        <div className='min-w-0'>
          <h2 className='text-lg font-medium'>{title}</h2>
          {hint && <p className='mt-0.5 text-xs text-muted'>{hint}</p>}
        </div>
        {link && (
          <Link href={link.href} className='shrink-0 text-xs font-medium text-accent hover:underline'>
            {link.label}
          </Link>
        )}
      </div>
      <div className='px-2 pb-2'>{children}</div>
    </Card>
  )
}

function PersonRow({ id, name, sub, end }: { id: number; name: string; sub: ReactNode; end?: ReactNode }) {
  return (
    <div className='flex min-h-14 items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-surface-secondary/70'>
      <Avatar size='sm' className='bg-accent/10'>
        <Avatar.Fallback className='text-xs font-semibold text-accent'>{initials(name)}</Avatar.Fallback>
      </Avatar>
      <Link href={`/patients/${id}`} className='min-w-0 flex-1 outline-none focus-visible:underline'>
        <div className='truncate text-sm font-medium text-foreground'>{name}</div>
        <div className='truncate text-xs text-muted'>{sub}</div>
      </Link>
      {end}
    </div>
  )
}

const Empty = ({ icon, text }: { icon: string; text: ReactNode }) => (
  <div className='flex items-center gap-2 px-3 pb-4 pt-2 text-sm text-muted'>
    <Icon icon={icon} fontSize={16} className='text-success' />
    {text}
  </div>
)

export function RecentPayments({ items }: { items: DashboardData['recentPayments'] }) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const today = todayISO()
  return (
    <Panel title={t('dashboard.recentPayments.title')} link={{ href: '/payments', label: t('common.viewAll') }}>
      {items.length ? (
        <div className='flex flex-col divide-y divide-border/70'>
          {items.map(p => (
            <PersonRow
              key={p.id}
              id={p.patientId}
              name={p.patientName}
              sub={`${p.date === today ? t('common.today') : fmtDate(p.date, language, { day: 'numeric', month: 'short' })} · ${t(`dashboard.method.${p.method}`)}`}
              end={<Money value={p.amount} tone='in' className='text-sm font-medium' />}
            />
          ))}
        </div>
      ) : (
        <Empty icon='lucide:wallet' text={t('dashboard.recentPayments.empty')} />
      )}
    </Panel>
  )
}

export function OwingList({ items, total }: { items: NonNullable<DashboardData['topOwing']>; total: number }) {
  const { t } = useTranslation()
  return (
    <Panel title={t('dashboard.owing.title')} hint={total > items.length ? t('dashboard.owing.hint', { count: total }) : undefined} link={{ href: '/patients', label: t('common.viewAll') }}>
      {items.length ? (
        <div className='flex flex-col divide-y divide-border/70'>
          {items.map(p => (
            <PersonRow
              key={p.id}
              id={p.id}
              name={p.fullName}
              sub={p.phone ? <bdi dir='ltr'>{p.phone}</bdi> : '—'}
              end={<Money value={p.balance} tone='balance' className='text-sm font-semibold' />}
            />
          ))}
        </div>
      ) : (
        <Empty icon='lucide:circle-check' text={t('dashboard.owing.empty')} />
      )}
    </Panel>
  )
}

export function RecallList({ items, total, wide }: { items: DashboardData['recall']; total: number; wide?: boolean }) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const settings = useClinicSettings()
  const clinic = settings.data?.clinicName ?? t('common.appName')
  return (
    <Panel title={t('dashboard.recall.title')} hint={t('dashboard.recall.hint')}>
      {items.length ? (
        <>
          <div className={wide ? 'grid sm:grid-cols-2 sm:gap-x-4 [&>*]:border-b [&>*]:border-border/70' : 'flex flex-col divide-y divide-border/70'}>
            {items.map(p => {
              const wa = recallUrl(p, t, clinic)
              return (
                <PersonRow
                  key={p.id}
                  id={p.id}
                  name={p.fullName}
                  sub={t('dashboard.recall.lastVisit', { date: fmtDate(p.lastVisit, language, { month: 'short', year: 'numeric' }) })}
                  end={
                    wa ? (
                      <a
                        href={wa}
                        target='_blank'
                        rel='noreferrer'
                        aria-label={t('dashboard.recall.send', { name: p.fullName })}
                        title={t('dashboard.recall.send', { name: p.fullName })}
                        className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-success transition-colors hover:bg-success/10'
                      >
                        <Icon icon='lucide:message-circle' fontSize={18} />
                      </a>
                    ) : null
                  }
                />
              )
            })}
          </div>
          {total > items.length && <p className='px-3 pb-2 pt-1 text-xs text-muted'>{t('dashboard.recall.more', { count: total - items.length })}</p>}
        </>
      ) : (
        <Empty icon='lucide:circle-check' text={t('dashboard.recall.empty')} />
      )}
    </Panel>
  )
}

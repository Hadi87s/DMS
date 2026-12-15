'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { Button, Card, Skeleton } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { DayList } from '@/components/appointments/AgendaList'
import { isActive } from '@/components/appointments/utils'
import type { AppointmentItem } from '@/lib/api/appointments'

/** Today's appointments as an agenda with one-tap status actions — the heart of the dashboard. */
export default function TodayAgenda({
  date,
  appointments,
  isLoading,
  onOpen,
  onEdit,
  onBook
}: {
  date: string
  appointments: AppointmentItem[]
  isLoading?: boolean
  onOpen: (a: AppointmentItem) => void
  onEdit: (a: AppointmentItem) => void
  onBook: () => void
}) {
  const { t } = useTranslation()
  const active = appointments.filter(isActive)
  const done = appointments.filter(a => a.status === 'done').length
  const pct = active.length ? Math.round((done / active.length) * 100) : 0

  return (
    <Card className='gap-0 p-0'>
      <div className='flex flex-wrap items-start justify-between gap-3 px-5 pb-3 pt-5'>
        <div>
          <h2 className='text-xl font-medium'>{t('dashboard.agenda.title')}</h2>
          {active.length > 0 && <p className='mt-0.5 text-sm text-muted'>{t('dashboard.agenda.progress', { done, total: active.length })}</p>}
        </div>
        <div className='flex items-center gap-1'>
          <Button size='sm' variant='tertiary' onPress={onBook} className='min-h-9 gap-1.5'>
            <Icon icon='lucide:plus' fontSize={15} />
            {t('appointments.book')}
          </Button>
          <Link href='/appointments' className='button button--ghost button--sm min-h-9 gap-1.5 text-accent'>
            {t('dashboard.agenda.openCalendar')}
            <Icon icon='lucide:arrow-up-right' fontSize={15} className='rtl:-scale-x-100' />
          </Link>
        </div>
      </div>
      {active.length > 0 && (
        <div className='mx-5 mb-2 h-1 overflow-hidden rounded-full bg-foreground/[0.06]' role='progressbar' aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className='h-full rounded-full bg-accent transition-[width] duration-500' style={{ width: `${pct}%` }} />
        </div>
      )}
      <div className='px-2 pb-2'>
        {isLoading ? (
          <div className='flex flex-col gap-2 p-3'>
            {[0, 1, 2, 3].map(i => (
              <Skeleton key={i} className='h-14 rounded-xl' />
            ))}
          </div>
        ) : (
          <DayList date={date} appointments={appointments} onOpen={onOpen} onEdit={onEdit} onBook={onBook} />
        )}
      </div>
    </Card>
  )
}

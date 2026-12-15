'use client'

import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import EmptyState from '@/components/kit/EmptyState'
import { fmtDate, todayISO } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import type { AppointmentItem } from '@/lib/api/appointments'
import { cn } from '@/lib/utils'
import AppointmentRow from './AppointmentRow'
import { StatusQuickActions } from './StatusActions'
import { endOf, isActive, isFriday } from './utils'

/** The appointment that is on now or comes next today (highlighted in agendas). */
export function nextUp(list: AppointmentItem[], now = new Date()) {
  return list.find(a => isActive(a) && a.status !== 'done' && endOf(a) > now)?.id
}

/** A day's appointments as a simple list (phones, dashboard). */
export function DayList({
  date,
  appointments,
  onOpen,
  onEdit,
  onBook,
  emptyCompact
}: {
  date: string
  appointments: AppointmentItem[]
  onOpen: (a: AppointmentItem) => void
  onEdit: (a: AppointmentItem) => void
  onBook: () => void
  emptyCompact?: boolean
}) {
  const { t } = useTranslation()
  const isToday = date === todayISO()
  const next = isToday ? nextUp(appointments) : undefined
  if (!appointments.length)
    return (
      <EmptyState
        compact={emptyCompact}
        icon={isFriday(date) ? 'lucide:coffee' : 'lucide:calendar-days'}
        title={isFriday(date) ? t('appointments.dayOff') : t('appointments.emptyDay')}
        description={t('appointments.emptyDayBody')}
        action={
          <Button variant='secondary' onPress={onBook} className='gap-1.5'>
            <Icon icon='lucide:calendar-plus' fontSize={16} />
            {t('appointments.book')}
          </Button>
        }
      />
    )
  return (
    <div className='flex flex-col divide-y divide-border/70'>
      {appointments.map(a => (
        <AppointmentRow key={a.id} a={a} isNext={a.id === next} onOpen={() => onOpen(a)} actions={<StatusQuickActions a={a} onEdit={() => onEdit(a)} />} />
      ))}
    </div>
  )
}

/** A week as day groups (phones). */
export function WeekList({
  days,
  appointments,
  onOpen,
  onEdit,
  onDay
}: {
  days: string[]
  appointments: AppointmentItem[]
  onOpen: (a: AppointmentItem) => void
  onEdit: (a: AppointmentItem) => void
  onDay: (date: string) => void
}) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const today = todayISO()
  return (
    <div className='flex flex-col gap-3'>
      {days.map(day => {
        const list = appointments.filter(a => todayISO(new Date(a.startsAt)) === day)
        return (
          <section key={day} className={cn('rounded-2xl border border-border bg-surface', isFriday(day) && 'bg-surface-secondary/60')}>
            <button type='button' onClick={() => onDay(day)} className='flex min-h-12 w-full items-center justify-between gap-2 px-4 py-2 text-start'>
              <span className={cn('font-medium', day === today ? 'text-accent' : 'text-foreground')}>
                {fmtDate(day, language, { weekday: 'long', day: 'numeric', month: 'short' })}
              </span>
              <span className='text-xs text-muted'>
                {isFriday(day) && !list.length ? t('appointments.dayOff') : t('appointments.count', { count: list.length })}
              </span>
            </button>
            {list.length > 0 && (
              <div className='flex flex-col divide-y divide-border/70 border-t border-border px-1 pb-1'>
                {list.map(a => (
                  <AppointmentRow key={a.id} a={a} onOpen={() => onOpen(a)} actions={<StatusQuickActions a={a} onEdit={() => onEdit(a)} />} />
                ))}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}

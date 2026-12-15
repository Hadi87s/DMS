'use client'

import { useTranslation } from 'react-i18next'
import { Button, Card, Skeleton } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import EmptyState from '@/components/kit/EmptyState'
import AppointmentRow from '@/components/appointments/AppointmentRow'
import { StatusQuickActions } from '@/components/appointments/StatusActions'
import { useAppointmentDialogs } from '@/components/appointments/useAppointmentDialogs'
import { usePatientAppointments, type AppointmentItem } from '@/lib/api/appointments'
import { fmtDate } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import type { Patient } from '@/lib/types'

/** The patient's appointments: what's coming up, then the history. */
export default function AppointmentsTab({ patient }: { patient: Patient }) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const q = usePatientAppointments(patient.id)
  const dialogs = useAppointmentDialogs()
  const book = () => dialogs.openNew({ patientId: patient.id })

  const upcoming = q.data?.upcoming ?? []
  const past = q.data?.past ?? []
  const showYear = (a: AppointmentItem) => new Date(a.startsAt).getFullYear() !== new Date().getFullYear()

  const dateLabel = (a: AppointmentItem) =>
    fmtDate(a.startsAt, language, showYear(a) ? { day: 'numeric', month: 'short', year: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'short' })

  const section = (title: string, list: AppointmentItem[], empty: string, icon: string) => (
    <Card className='p-0'>
      <div className='flex items-center justify-between gap-2 px-4 pb-1 pt-4'>
        <h3 className='flex items-center gap-2 text-base font-medium'>
          <Icon icon={icon} fontSize={17} className='text-accent' />
          {title}
          {list.length > 0 && <span className='tabular rounded-full bg-foreground/8 px-1.5 text-[11px] font-normal text-muted'>{list.length}</span>}
        </h3>
      </div>
      {list.length ? (
        <div className='flex flex-col divide-y divide-border/70 px-1.5 pb-1.5'>
          {list.map(a => (
            <AppointmentRow
              key={a.id}
              a={a}
              showDate={dateLabel(a)}
              onOpen={() => dialogs.openDetails(a)}
              actions={<StatusQuickActions a={a} onEdit={() => dialogs.openEdit(a)} />}
            />
          ))}
        </div>
      ) : (
        <p className='px-4 pb-5 pt-2 text-sm text-muted'>{empty}</p>
      )}
    </Card>
  )

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <p className='text-sm text-muted'>{t('appointments.tab.hint')}</p>
        <Button variant='primary' onPress={book} className='gap-1.5'>
          <Icon icon='lucide:calendar-plus' fontSize={16} />
          {t('appointments.book')}
        </Button>
      </div>

      {q.isLoading ? (
        <div className='flex flex-col gap-3'>
          <Skeleton className='h-32 rounded-2xl' />
          <Skeleton className='h-48 rounded-2xl' />
        </div>
      ) : !upcoming.length && !past.length ? (
        <div className='rounded-2xl border border-dashed border-border bg-surface'>
          <EmptyState
            icon='lucide:calendar-days'
            title={t('appointments.tab.empty')}
            description={t('appointments.tab.emptyBody')}
            action={
              <Button variant='primary' onPress={book}>
                {t('appointments.book')}
              </Button>
            }
          />
        </div>
      ) : (
        <>
          {section(t('appointments.tab.upcoming'), upcoming, t('appointments.tab.noUpcoming'), 'lucide:calendar-clock')}
          {past.length > 0 && section(t('appointments.tab.past'), past, t('appointments.tab.noPast'), 'lucide:history')}
        </>
      )}

      {dialogs.dialogs}
    </div>
  )
}

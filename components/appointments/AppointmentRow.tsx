'use client'

import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from '@/components/icon/Icon'
import StatusChip from '@/components/kit/StatusChip'
import { fmtTime } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import type { AppointmentItem } from '@/lib/api/appointments'
import { cn } from '@/lib/utils'
import { STATUS_STYLE, endOf } from './utils'

/** Medical-alert dot shown next to a patient's name when they have conditions on file. */
export function AlertDot({ a, className }: { a: Pick<AppointmentItem, 'patientConditions'>; className?: string }) {
  const { t } = useTranslation()
  if (!a.patientConditions?.length) return null
  const label = a.patientConditions.map(c => t(`patients.conditions.${c}`)).join('، ')
  return (
    <span title={label} aria-label={label} className={cn('inline-flex shrink-0 text-danger', className)}>
      <Icon icon='lucide:heart-pulse' fontSize={13} />
    </span>
  )
}

/**
 * One appointment as a list row: time on the start side, status bar, patient + reason, status chip,
 * and optional actions on the end side. Clicking the row opens its details.
 */
export default function AppointmentRow({
  a,
  onOpen,
  actions,
  showDate,
  isNext
}: {
  a: AppointmentItem
  onOpen?: () => void
  actions?: ReactNode
  showDate?: ReactNode
  isNext?: boolean
}) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const style = STATUS_STYLE[a.status]
  return (
    <div
      role='button'
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={e => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onOpen?.()
        }
      }}
      className={cn(
        'group flex min-h-16 cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 outline-none transition-colors hover:bg-surface-secondary/70 focus-visible:ring-2 focus-visible:ring-accent sm:gap-4',
        isNext && 'bg-accent/[0.04]'
      )}
    >
      {showDate ? (
        // Patient file: the date leads, the patient is already known.
        <div className='w-24 shrink-0 sm:w-32'>
          <div className={cn('text-sm font-semibold leading-tight text-foreground', a.status === 'cancelled' && 'text-muted line-through')}>{showDate}</div>
          <div className='tabular mt-0.5 whitespace-nowrap text-xs text-muted'>{fmtTime(a.startsAt, language)}</div>
        </div>
      ) : (
        <div className='w-16 shrink-0 text-center sm:w-[4.5rem]'>
          <div className={cn('tabular whitespace-nowrap text-[15px] font-semibold leading-tight text-foreground', a.status === 'cancelled' && 'text-muted line-through')}>
            {fmtTime(a.startsAt, language)}
          </div>
          <div className='tabular whitespace-nowrap text-[11px] text-muted'>{fmtTime(endOf(a), language)}</div>
        </div>
      )}
      <span className={cn('w-1 self-stretch rounded-full', style.bar)} aria-hidden />
      <div className='min-w-0 flex-1'>
        <div className='flex items-center gap-1.5'>
          <span className={cn('truncate font-medium text-foreground', style.text)}>{showDate ? a.reason || t('appointments.noReason') : a.patientName}</span>
          {!showDate && <AlertDot a={a} />}
          {isNext && (
            <span className='shrink-0 rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-medium text-accent'>{t('appointments.upNext')}</span>
          )}
        </div>
        <div className='flex items-center gap-1.5 text-xs text-muted'>
          {showDate ? (
            a.notes && <span className='truncate'>{a.notes}</span>
          ) : (
            <span className='truncate'>{a.reason || t('appointments.noReason')}</span>
          )}
          <span className={cn('shrink-0', !showDate && 'hidden sm:inline')}>
            {(!showDate || a.notes) && '· '}
            {t('appointments.minutes', { count: a.durationMin })}
          </span>
          <span className='shrink-0 sm:hidden'>· {t(`appointments.status.${a.status}`)}</span>
        </div>
      </div>
      <div className='hidden sm:block'>
        <StatusChip kind='appointment' value={a.status} />
      </div>
      {actions}
    </div>
  )
}

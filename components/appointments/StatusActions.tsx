'use client'

import { useTranslation } from 'react-i18next'
import { Button, Dropdown, Label, Spinner, toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import type { AppointmentStatus } from '@/lib/constants'
import { useSetAppointmentStatus, type AppointmentItem } from '@/lib/api/appointments'
import { errorMessage } from '@/lib/api'
import { cn } from '@/lib/utils'
import { STATUS_ICON } from './utils'

/** The status changes people make from a list: confirm, done, no-show, cancel. */
export const QUICK_STATUSES: AppointmentStatus[] = ['confirmed', 'done', 'no_show', 'cancelled']

export function useStatusChange() {
  const { t } = useTranslation()
  const m = useSetAppointmentStatus()
  const change = async (a: Pick<AppointmentItem, 'id'>, status: AppointmentStatus) => {
    try {
      await m.mutateAsync({ id: a.id, status })
      toast.success(t('appointments.statusChanged', { status: t(`appointments.status.${status}`) }))
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  }
  return { change, isPending: m.isPending, pendingId: m.isPending ? m.variables?.id : undefined }
}

/**
 * Compact quick actions for a list row: a one-tap "next step" button (confirm a booking, or mark a
 * confirmed visit as done) and a menu with every other status, plus optional edit.
 */
export function StatusQuickActions({ a, onEdit, className }: { a: AppointmentItem; onEdit?: () => void; className?: string }) {
  const { t } = useTranslation()
  const { change, pendingId } = useStatusChange()
  const busy = pendingId === a.id
  const next: AppointmentStatus | null = a.status === 'scheduled' ? 'confirmed' : a.status === 'confirmed' ? 'done' : null

  return (
    <div className={cn('flex shrink-0 items-center gap-1', className)} onClick={e => e.stopPropagation()}>
      {next && (
        <Button
          size='sm'
          variant='outline'
          onPress={() => change(a, next)}
          isDisabled={busy}
          aria-label={t(`appointments.actions.${next}`)}
          className='min-h-9 gap-1.5 px-3'
        >
          {busy ? <Spinner size='sm' color='current' /> : <Icon icon={next === 'done' ? 'lucide:check' : 'lucide:calendar-check'} fontSize={15} />}
          <span className='hidden sm:inline'>{t(`appointments.actions.${next}`)}</span>
        </Button>
      )}
      <Dropdown>
        <Button size='sm' isIconOnly variant='tertiary' aria-label={t('appointments.changeStatus')} className='min-h-9 min-w-9'>
          <Icon icon='lucide:ellipsis' fontSize={17} />
        </Button>
        <Dropdown.Popover placement='bottom end'>
          <Dropdown.Menu
            aria-label={t('appointments.changeStatus')}
            className='min-w-[190px]'
            onAction={key => (key === 'edit' ? onEdit?.() : change(a, key as AppointmentStatus))}
          >
            {[
              ...(['scheduled', ...QUICK_STATUSES] as AppointmentStatus[])
                .filter(s => s !== a.status && s !== next)
                .map(s => (
                  <Dropdown.Item key={s} id={s} textValue={t(`appointments.actions.${s}`)} className='gap-2' variant={s === 'cancelled' ? 'danger' : 'default'}>
                    <Icon icon={STATUS_ICON[s]} fontSize={16} className={s === 'cancelled' ? '' : 'text-muted'} />
                    <Label>{t(`appointments.actions.${s}`)}</Label>
                  </Dropdown.Item>
                )),
              ...(onEdit
                ? [
                    <Dropdown.Item key='edit' id='edit' textValue={t('common.edit')} className='gap-2'>
                      <Icon icon='lucide:pencil' fontSize={16} className='text-muted' />
                      <Label>{t('common.edit')}</Label>
                    </Dropdown.Item>
                  ]
                : [])
            ]}
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
    </div>
  )
}

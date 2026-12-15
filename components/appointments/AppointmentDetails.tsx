'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { Button, Modal } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import StatusChip from '@/components/kit/StatusChip'
import { fmtDate, fmtTime, fileNo } from '@/lib/format'
import { useClinicSettings } from '@/lib/api/lookups'
import useLanguage from '@/core/hooks/useLanguage'
import type { AppointmentItem } from '@/lib/api/appointments'
import { cn } from '@/lib/utils'
import { QUICK_STATUSES, useStatusChange } from './StatusActions'
import { STATUS_ICON, endOf, reminderUrl } from './utils'

/** Small details sheet for one appointment: who, when, contact + reminder, status actions, edit/delete. */
export default function AppointmentDetails({
  appointment: a,
  onClose,
  onEdit,
  onDelete
}: {
  appointment: AppointmentItem | null
  onClose: () => void
  onEdit: (a: AppointmentItem) => void
  onDelete: (a: AppointmentItem) => void
}) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const settings = useClinicSettings()
  const { change, isPending } = useStatusChange()

  return (
    <Modal isOpen={!!a} onOpenChange={open => !open && onClose()}>
      <Modal.Backdrop>
        <Modal.Container placement='auto' size='sm' scroll='inside'>
          <Modal.Dialog>
            {a && (
              <>
                <Modal.CloseTrigger />
                <Modal.Header className='gap-1.5 pr-10'>
                  <span className='text-xs font-medium text-amber'>
                    {fmtDate(a.startsAt, language, { weekday: 'long', day: 'numeric', month: 'long' })}
                  </span>
                  <Modal.Heading className='text-xl font-medium' style={{ fontFamily: 'var(--font-heading)' }}>
                    <Link href={`/patients/${a.patientId}`} className='hover:text-accent hover:underline' onClick={onClose}>
                      {a.patientName}
                    </Link>
                  </Modal.Heading>
                  <div className='flex flex-wrap items-center gap-2 text-sm text-muted'>
                    <span className='tabular font-medium text-foreground'>
                      {fmtTime(a.startsAt, language)} – {fmtTime(endOf(a), language)}
                    </span>
                    <span aria-hidden>·</span>
                    <span>{t('appointments.minutes', { count: a.durationMin })}</span>
                    <StatusChip kind='appointment' value={a.status} />
                  </div>
                </Modal.Header>

                <Modal.Body className='flex flex-col gap-4 py-1'>
                  {a.patientConditions.length > 0 && (
                    <div role='alert' className='flex flex-wrap items-center gap-1.5 rounded-xl border border-danger/20 bg-danger/5 px-3 py-2'>
                      <Icon icon='lucide:heart-pulse' fontSize={15} className='text-danger' />
                      {a.patientConditions.map(c => (
                        <span key={c} className='rounded-full bg-danger/10 px-2 py-0.5 text-xs font-medium text-danger'>
                          {t(`patients.conditions.${c}`)}
                        </span>
                      ))}
                    </div>
                  )}

                  <dl className='grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm'>
                    <dt className='text-muted'>{t('appointments.fields.reason')}</dt>
                    <dd className='text-foreground'>{a.reason || <span className='text-muted'>—</span>}</dd>
                    <dt className='text-muted'>{t('patients.fileNo')}</dt>
                    <dd className='tabular text-foreground' dir='ltr' style={{ textAlign: 'start' }}>
                      {fileNo(a.patientId)}
                    </dd>
                    {a.notes && (
                      <>
                        <dt className='text-muted'>{t('common.notes')}</dt>
                        <dd className='whitespace-pre-wrap text-foreground'>{a.notes}</dd>
                      </>
                    )}
                  </dl>

                  {a.patientPhone ? (
                    <div className='flex flex-col gap-2 rounded-xl border border-border bg-surface-secondary/50 p-3'>
                      <div className='flex items-center gap-2 text-sm'>
                        <Icon icon='lucide:phone' fontSize={15} className='text-muted' />
                        <bdi dir='ltr' className='tabular font-medium'>
                          {a.patientPhone}
                        </bdi>
                      </div>
                      <div className='flex gap-2'>
                        <a href={`tel:${a.patientPhone}`} className='button button--secondary button--sm min-h-10 shrink-0 gap-1.5 px-4'>
                          <Icon icon='lucide:phone-call' fontSize={15} />
                          {t('appointments.details.call')}
                        </a>
                        <a
                          href={reminderUrl(a, t, language, settings.data?.clinicName ?? t('common.appName')) ?? '#'}
                          target='_blank'
                          rel='noreferrer'
                          className='button button--secondary button--sm min-h-10 flex-1 gap-1.5'
                        >
                          <Icon icon='lucide:message-circle' fontSize={15} className='text-success' />
                          {t('appointments.details.remind')}
                        </a>
                      </div>
                    </div>
                  ) : (
                    <p className='text-xs text-muted'>{t('appointments.details.noPhone')}</p>
                  )}

                  <div className='flex flex-col gap-2'>
                    <span className='text-xs font-semibold uppercase tracking-wider text-muted'>{t('appointments.changeStatus')}</span>
                    <div className='grid grid-cols-2 gap-2'>
                      {QUICK_STATUSES.map(s => {
                        const current = a.status === s
                        return (
                          <Button
                            key={s}
                            size='sm'
                            variant={current ? 'primary' : s === 'cancelled' ? 'danger-soft' : 'secondary'}
                            isDisabled={current || isPending}
                            onPress={async () => {
                              await change(a, s)
                              onClose()
                            }}
                            className={cn('min-h-10 w-full justify-start gap-2', current && 'opacity-100')}
                          >
                            <Icon icon={current ? 'lucide:check' : STATUS_ICON[s]} fontSize={16} />
                            {t(`appointments.actions.${s}`)}
                          </Button>
                        )
                      })}
                    </div>
                  </div>
                </Modal.Body>

                <Modal.Footer className='items-center'>
                  <Button variant='tertiary' className='me-auto gap-1.5 text-danger' onPress={() => onDelete(a)}>
                    <Icon icon='lucide:trash-2' fontSize={16} />
                    {t('common.delete')}
                  </Button>
                  <Button variant='secondary' className='gap-1.5' onPress={() => onEdit(a)}>
                    <Icon icon='lucide:pencil' fontSize={15} />
                    {t('common.edit')}
                  </Button>
                  <Link href={`/patients/${a.patientId}`} onClick={onClose} className='button button--primary button--md gap-1.5'>
                    <Icon icon='lucide:folder-open' fontSize={16} />
                    {t('appointments.details.openFile')}
                  </Link>
                </Modal.Footer>
              </>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}

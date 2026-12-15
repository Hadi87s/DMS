'use client'

import { useCallback, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Card, Dropdown, Label, Skeleton, toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import Money from '@/components/kit/Money'
import EmptyState from '@/components/kit/EmptyState'
import ConfirmDialog from '@/components/kit/ConfirmDialog'
import PaymentForm from '@/components/payments/PaymentForm'
import StatementModal from '@/components/payments/StatementModal'
import ReceiptPrint from '@/components/payments/ReceiptPrint'
import { METHOD_ICON } from '@/components/payments/methods'
import { useDeletePayment, usePatientPayments } from '@/lib/api/payments'
import { errorMessage } from '@/lib/api'
import { fmtDate } from '@/lib/format'
import { useCan } from '@/core/hooks/useAbility'
import useLanguage from '@/core/hooks/useLanguage'
import type { Patient, Payment } from '@/lib/types'

/** The patient's account: what they owe, what they paid, every payment, and a printable statement. */
export default function PaymentsTab({ patient }: { patient: Patient }) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const payments = usePatientPayments(patient.id)
  const del = useDeletePayment()
  const isDoctor = useCan('manage', 'Settings') // only the doctor edits / deletes payments (the API checks too)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Payment | null>(null)
  const [deleting, setDeleting] = useState<Payment | null>(null)
  const [statementOpen, setStatementOpen] = useState(false)
  const [receipt, setReceipt] = useState<Payment | null>(null)
  const clearReceipt = useCallback(() => setReceipt(null), [])
  const b = patient.balance

  const openNew = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const onDelete = async () => {
    if (!deleting) return
    try {
      await del.mutateAsync({ id: deleting.id, patientId: patient.id })
      toast.success(t('payments.deleted'))
      setDeleting(null)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  }

  const items = payments.data ?? []

  return (
    <div className='flex flex-col gap-4'>
      {/* Balance */}
      <Card className={`p-0 ${b.balance > 0 ? 'border-danger/30' : ''}`}>
        <div className='flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between'>
          <div className='grid flex-1 grid-cols-3 gap-3'>
            <Stat label={t('payments.balance.charged')}>
              <Money value={b.charged} className='text-xl font-medium md:text-2xl' />
            </Stat>
            <Stat label={t('payments.balance.paid')}>
              <Money value={b.paid} className='text-xl font-medium text-success md:text-2xl' />
            </Stat>
            <Stat label={b.balance < 0 ? t('payments.balance.credit') : t('payments.balance.owes')}>
              {b.balance === 0 ? (
                <span className='flex items-center gap-1.5 text-lg font-medium text-success'>
                  <Icon icon='lucide:circle-check' fontSize={18} />
                  {t('payments.balance.settled')}
                </span>
              ) : (
                <Money value={Math.abs(b.balance)} tone={b.balance > 0 ? 'out' : 'in'} className='text-xl font-semibold md:text-2xl' />
              )}
            </Stat>
          </div>
          <div className='flex flex-wrap gap-2'>
            <Button variant='secondary' className='min-h-10 flex-1 gap-1.5 md:flex-none' onPress={() => setStatementOpen(true)}>
              <Icon icon='lucide:scroll-text' fontSize={16} />
              {t('payments.statement.button')}
            </Button>
            <Button variant='primary' className='min-h-10 flex-1 gap-1.5 md:flex-none' onPress={openNew}>
              <Icon icon='lucide:banknote-arrow-down' fontSize={17} />
              {t('payments.record')}
            </Button>
          </div>
        </div>
        {b.planned > 0 && (
          <div className='flex items-center gap-1.5 border-t border-border px-5 py-2.5 text-xs text-muted'>
            <Icon icon='lucide:clipboard-list' fontSize={14} className='text-amber' />
            {t('payments.balance.plannedNote')} <Money value={b.planned} className='font-medium text-amber' />
          </div>
        )}
      </Card>

      {/* Payments list */}
      <Card className='p-0'>
        <div className='flex items-center justify-between gap-2 px-5 pt-4 pb-2'>
          <h3 className='text-base font-medium'>{t('payments.list.title')}</h3>
          {items.length > 0 && <span className='text-xs text-muted'>{t('payments.list.count', { count: items.length })}</span>}
        </div>
        {payments.isLoading ? (
          <div className='flex flex-col gap-2 px-5 pb-5'>
            {[0, 1, 2].map(i => (
              <Skeleton key={i} className='h-14 rounded-xl' />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            compact
            icon='lucide:wallet'
            title={t('payments.list.empty')}
            description={t('payments.list.emptyBody')}
            action={
              <Button variant='secondary' onPress={openNew}>
                {t('payments.record')}
              </Button>
            }
          />
        ) : (
          <ul className='divide-y divide-border'>
            {items.map(p => (
              <li key={p.id} className='flex items-center gap-3 px-5 py-3'>
                <span className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success'>
                  <Icon icon={METHOD_ICON[p.method]} fontSize={18} />
                </span>
                <div className='min-w-0 flex-1'>
                  <Money value={p.amount} className='font-medium' />
                  <div className='flex flex-wrap gap-x-2 text-xs text-muted'>
                    <span>{fmtDate(p.date, language)}</span>
                    <span>· {t(`payments.method.${p.method}`)}</span>
                    {p.note && <span className='truncate'>· {p.note}</span>}
                  </div>
                </div>
                <Dropdown>
                  <Button isIconOnly variant='tertiary' aria-label={t('common.more')} className='h-10 w-10'>
                    <Icon icon='lucide:ellipsis-vertical' fontSize={18} />
                  </Button>
                  <Dropdown.Popover placement='bottom end'>
                    <Dropdown.Menu
                      aria-label={t('common.more')}
                      onAction={key => {
                        if (key === 'receipt') setReceipt(p)
                        if (key === 'edit') {
                          setEditing(p)
                          setFormOpen(true)
                        }
                        if (key === 'delete') setDeleting(p)
                      }}
                    >
                      <Dropdown.Item id='receipt' textValue={t('payments.receipt.print')} className='gap-2'>
                        <Icon icon='lucide:printer' fontSize={16} />
                        <Label>{t('payments.receipt.print')}</Label>
                      </Dropdown.Item>
                      {isDoctor ? (
                        <Dropdown.Item id='edit' textValue={t('common.edit')} className='gap-2'>
                          <Icon icon='lucide:pencil' fontSize={16} />
                          <Label>{t('common.edit')}</Label>
                        </Dropdown.Item>
                      ) : null}
                      {isDoctor ? (
                        <Dropdown.Item id='delete' textValue={t('common.delete')} variant='danger' className='gap-2'>
                          <Icon icon='lucide:trash-2' fontSize={16} />
                          <Label>{t('common.delete')}</Label>
                        </Dropdown.Item>
                      ) : null}
                    </Dropdown.Menu>
                  </Dropdown.Popover>
                </Dropdown>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <PaymentForm isOpen={formOpen} onOpenChange={setFormOpen} patientId={patient.id} payment={editing} />
      <StatementModal patient={patient} isOpen={statementOpen} onOpenChange={setStatementOpen} />
      {receipt && <ReceiptPrint payment={receipt} patient={patient} onDone={clearReceipt} />}
      <ConfirmDialog
        isOpen={!!deleting}
        onOpenChange={o => !o && setDeleting(null)}
        title={t('payments.deleteTitle')}
        body={t('payments.deleteBody')}
        onConfirm={onDelete}
        isPending={del.isPending}
      />
    </div>
  )
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className='flex min-w-0 flex-col gap-1'>
      <span className='text-xs text-muted'>{label}</span>
      {children}
    </div>
  )
}

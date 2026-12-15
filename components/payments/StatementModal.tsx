'use client'

import { useTranslation } from 'react-i18next'
import { Button, Modal, Skeleton } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import Money from '@/components/kit/Money'
import EmptyState from '@/components/kit/EmptyState'
import PrintArea, { printNow } from './PrintArea'
import { PrintHeader } from './PrintHeader'
import { buildStatement, type StatementEntry } from './statement'
import { MethodTag } from './methods'
import { usePatientTreatments } from '@/lib/api/treatments'
import { usePatientPayments } from '@/lib/api/payments'
import { useCurrency } from '@/lib/api/lookups'
import { fileNo, fmtDate, money, todayISO } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import type { Patient } from '@/lib/types'

const PRINT_ID = 'dms-statement-print'

/** Account statement: billed treatments and payments in date order with a running balance. Printable. */
export default function StatementModal({ patient, isOpen, onOpenChange }: { patient: Patient; isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation()
  const { language, isRTL } = useLanguage()
  const treatments = usePatientTreatments(patient.id)
  const payments = usePatientPayments(patient.id)
  const loading = treatments.isLoading || payments.isLoading
  const st = buildStatement(treatments.data ?? [], payments.data ?? [])
  const plannedTotal = (treatments.data ?? []).filter(x => x.status === 'planned').reduce((s, x) => s + x.price, 0)

  return (
    <>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <Modal.Backdrop>
          <Modal.Container placement='center' size='lg' scroll='inside'>
            <Modal.Dialog>
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading className='text-xl font-medium' style={{ fontFamily: 'var(--font-heading)' }}>
                  {t('payments.statement.title')}
                </Modal.Heading>
                <p className='text-sm text-muted'>
                  {patient.fullName} · <bdi dir='ltr'>{fileNo(patient.id)}</bdi>
                </p>
              </Modal.Header>
              <Modal.Body className='py-1'>
                {loading ? (
                  <div className='flex flex-col gap-2'>
                    {[0, 1, 2, 3].map(i => (
                      <Skeleton key={i} className='h-12 rounded-xl' />
                    ))}
                  </div>
                ) : st.entries.length === 0 ? (
                  <EmptyState compact icon='lucide:scroll-text' title={t('payments.statement.empty')} />
                ) : (
                  <div className='flex flex-col'>
                    <ul className='divide-y divide-border'>
                      {st.entries.map(e => (
                        <ScreenLine key={e.key} e={e} />
                      ))}
                    </ul>
                    <Totals charged={st.charged} paid={st.paid} balance={st.balance} />
                    {plannedTotal > 0 && (
                      <p className='mt-3 flex items-center gap-1.5 text-xs text-muted'>
                        <Icon icon='lucide:clipboard-list' fontSize={14} className='text-amber' />
                        {t('payments.statement.plannedNote')}
                        <Money value={plannedTotal} className='text-amber' />
                      </p>
                    )}
                  </div>
                )}
              </Modal.Body>
              <Modal.Footer>
                <Button variant='tertiary' onPress={() => onOpenChange(false)}>
                  {t('common.close')}
                </Button>
                <Button variant='primary' className='gap-1.5' isDisabled={loading || st.entries.length === 0} onPress={() => printNow(PRINT_ID)}>
                  <Icon icon='lucide:printer' fontSize={16} />
                  {t('payments.statement.print')}
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      {isOpen && !loading && (
        <PrintArea id={PRINT_ID} dir={isRTL ? 'rtl' : 'ltr'}>
          <StatementSheet patient={patient} entries={st.entries} charged={st.charged} paid={st.paid} balance={st.balance} language={language} />
        </PrintArea>
      )}
    </>
  )
}

function ScreenLine({ e }: { e: StatementEntry }) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const charge = e.kind === 'charge'
  return (
    <li className='flex items-start gap-3 py-3'>
      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${charge ? 'bg-foreground/5 text-muted' : 'bg-success/10 text-success'}`}>
        <Icon icon={charge ? 'lucide:stethoscope' : 'lucide:banknote-arrow-down'} fontSize={15} />
      </span>
      <div className='min-w-0 flex-1'>
        <div className='text-sm font-medium text-foreground'>
          {charge ? e.treatment!.name : t('payments.statement.paymentLine')}
          {charge && e.treatment!.teeth.length > 0 && (
            <span className='ms-1.5 text-xs font-normal text-muted'>
              ({t('treatments.teethShort')} <bdi dir='ltr'>{e.treatment!.teeth.join(', ')}</bdi>)
            </span>
          )}
        </div>
        <div className='mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted'>
          <span>{fmtDate(e.date, language)}</span>
          {!charge && <MethodTag method={e.payment!.method} className='text-xs text-muted' />}
          {!charge && e.payment!.note && <span>· {e.payment!.note}</span>}
        </div>
      </div>
      <div className='flex shrink-0 flex-col items-end gap-0.5 text-end'>
        <span dir='ltr' className={`text-sm font-medium ${charge ? '' : 'text-success'}`}>
          {charge ? '+' : '−'}
          <Money value={e.amount} />
        </span>
        <span className='text-xs text-muted'>
          {t('payments.statement.running')} <Money value={e.balance} tone='balance' />
        </span>
      </div>
    </li>
  )
}

function Totals({ charged, paid, balance }: { charged: number; paid: number; balance: number }) {
  const { t } = useTranslation()
  return (
    <div className='mt-2 grid grid-cols-3 gap-2 rounded-2xl border border-border bg-surface-secondary/60 p-3 text-center'>
      <div>
        <div className='text-xs text-muted'>{t('payments.statement.totalCharges')}</div>
        <Money value={charged} className='font-medium' />
      </div>
      <div>
        <div className='text-xs text-muted'>{t('payments.statement.totalPayments')}</div>
        <Money value={paid} className='font-medium text-success' />
      </div>
      <div>
        <div className='text-xs text-muted'>{balance < 0 ? t('payments.balance.credit') : t('payments.statement.balanceDue')}</div>
        <Money value={Math.abs(balance)} tone={balance > 0 ? 'out' : balance < 0 ? 'in' : undefined} className='font-semibold' />
      </div>
    </div>
  )
}

/** Paper version (A4): clinic header, patient, table with running balance, totals. */
function StatementSheet({
  patient,
  entries,
  charged,
  paid,
  balance,
  language
}: {
  patient: Patient
  entries: StatementEntry[]
  charged: number
  paid: number
  balance: number
  language: 'ar' | 'en'
}) {
  const { t } = useTranslation()
  const currency = useCurrency()
  const m = (v: number) => <bdi dir='ltr'>{money(v, currency)}</bdi>
  const cell = 'border-b border-[#ddd] px-2 py-1.5 align-top'
  return (
    <div className='mx-auto max-w-[180mm]'>
      <PrintHeader title={t('payments.statement.title')} />
      <div className='mb-4 flex flex-wrap justify-between gap-2 text-[12px]'>
        <div>
          <div className='text-[11px] text-[#666]'>{t('common.patient')}</div>
          <div className='text-[14px] font-semibold'>{patient.fullName}</div>
          <div>
            {t('payments.print.fileNo')}: <bdi dir='ltr'>{fileNo(patient.id)}</bdi>
            {patient.phone && (
              <>
                {' · '}
                <bdi dir='ltr'>{patient.phone}</bdi>
              </>
            )}
          </div>
        </div>
        <div className='text-end'>
          <div className='text-[11px] text-[#666]'>{t('payments.print.date')}</div>
          <div>{fmtDate(todayISO(), language)}</div>
        </div>
      </div>
      <table className='w-full border-collapse text-[12px]'>
        <thead>
          <tr className='bg-[#f2f2ee] text-start text-[11px]'>
            <th className={`${cell} text-start`}>{t('common.date')}</th>
            <th className={`${cell} text-start`}>{t('payments.statement.description')}</th>
            <th className={`${cell} text-end`}>{t('payments.statement.charge')}</th>
            <th className={`${cell} text-end`}>{t('payments.statement.payment')}</th>
            <th className={`${cell} text-end`}>{t('payments.statement.running')}</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(e => (
            <tr key={e.key}>
              <td className={`${cell} whitespace-nowrap`}>{fmtDate(e.date, language)}</td>
              <td className={cell}>
                {e.kind === 'charge' ? (
                  <>
                    {e.treatment!.name}
                    {e.treatment!.teeth.length > 0 && (
                      <span className='text-[#666]'>
                        {' '}
                        ({t('treatments.teethShort')} <bdi dir='ltr'>{e.treatment!.teeth.join(', ')}</bdi>)
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    {t('payments.statement.paymentLine')} — {t(`payments.method.${e.payment!.method}`)}
                    {e.payment!.note && <span className='text-[#666]'> · {e.payment!.note}</span>}
                  </>
                )}
              </td>
              <td className={`${cell} text-end`}>{e.kind === 'charge' ? m(e.amount) : ''}</td>
              <td className={`${cell} text-end`}>{e.kind === 'payment' ? m(e.amount) : ''}</td>
              <td className={`${cell} text-end font-medium`}>{m(e.balance)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className='font-semibold'>
            <td className='px-2 pt-2' colSpan={2}>
              {t('common.total')}
            </td>
            <td className='px-2 pt-2 text-end'>{m(charged)}</td>
            <td className='px-2 pt-2 text-end'>{m(paid)}</td>
            <td className='px-2 pt-2 text-end'></td>
          </tr>
        </tfoot>
      </table>
      <div className='mt-5 flex justify-end'>
        <div className='rounded-md border-2 border-[#1a1a1a] px-4 py-2 text-end'>
          <div className='text-[11px]'>{balance < 0 ? t('payments.balance.credit') : t('payments.statement.balanceDue')}</div>
          <div className='text-[18px] font-bold'>{m(Math.abs(balance))}</div>
        </div>
      </div>
      <p className='mt-10 text-center text-[11px] text-[#666]'>{t('payments.print.thanks')}</p>
    </div>
  )
}

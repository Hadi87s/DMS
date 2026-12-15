'use client'

import { useEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import PrintArea, { printNow } from './PrintArea'
import { PrintHeader } from './PrintHeader'
import { useCurrency } from '@/lib/api/lookups'
import { fileNo, fmtDate, money } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import type { Patient, Payment } from '@/lib/types'

const PRINT_ID = 'dms-receipt-print'

/** Prints a receipt for one payment as soon as it is rendered, then calls onDone. */
export default function ReceiptPrint({ payment, patient, onDone }: { payment: Payment; patient: Patient; onDone: () => void }) {
  const { t } = useTranslation()
  const { language, isRTL } = useLanguage()
  const currency = useCurrency()

  useEffect(() => {
    const after = () => onDone()
    window.addEventListener('afterprint', after, { once: true })
    printNow(PRINT_ID)
    return () => window.removeEventListener('afterprint', after)
  }, [payment.id, onDone])

  const row = (label: string, value: ReactNode) => (
    <div className='flex justify-between gap-4 border-b border-[#ddd] py-2 text-[13px]'>
      <span className='text-[#555]'>{label}</span>
      <span className='font-medium'>{value}</span>
    </div>
  )

  return (
    <PrintArea id={PRINT_ID} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className='mx-auto max-w-[140mm]'>
        <PrintHeader title={t('payments.receipt.title')} />
        {row(t('payments.receipt.number'), <bdi dir='ltr'>{`R-${String(payment.id).padStart(5, '0')}`}</bdi>)}
        {row(t('common.date'), fmtDate(payment.date, language))}
        {row(
          t('payments.receipt.receivedFrom'),
          <>
            {patient.fullName} (<bdi dir='ltr'>{fileNo(patient.id)}</bdi>)
          </>
        )}
        {row(t('payments.fields.method'), t(`payments.method.${payment.method}`))}
        {payment.note && row(t('payments.fields.note'), payment.note)}
        <div className='my-5 rounded-md border-2 border-[#1a1a1a] px-4 py-3 text-center'>
          <div className='text-[12px]'>{t('payments.receipt.amount')}</div>
          <div className='text-[24px] font-bold'>
            <bdi dir='ltr'>{money(payment.amount, currency)}</bdi>
          </div>
        </div>
        {row(
          patient.balance.balance < 0 ? t('payments.balance.credit') : t('payments.receipt.remaining'),
          <bdi dir='ltr'>{money(Math.abs(patient.balance.balance), currency)}</bdi>
        )}
        <div className='mt-14 flex justify-end'>
          <div className='w-48 border-t border-[#1a1a1a] pt-1 text-center text-[11px] text-[#555]'>{t('payments.receipt.signature')}</div>
        </div>
        <p className='mt-8 text-center text-[11px] text-[#666]'>{t('payments.print.thanks')}</p>
      </div>
    </PrintArea>
  )
}

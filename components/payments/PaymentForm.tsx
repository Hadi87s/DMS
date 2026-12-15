'use client'

import { useEffect, useRef } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import { Skeleton, toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import FormModal from '@/components/kit/FormModal'
import PatientPicker from '@/components/kit/PatientPicker'
import Money from '@/components/kit/Money'
import { FieldRow, MoneyInput, TextInput } from '@/components/kit/fields'
import { MethodChoice } from './methods'
import { paymentSchema, type PaymentInput } from '@/lib/validation'
import { useSavePayment } from '@/lib/api/payments'
import { usePatient } from '@/lib/api/patients'
import { errorMessage } from '@/lib/api'
import { todayISO } from '@/lib/format'
import type { Payment } from '@/lib/types'

type FormValues = Omit<PaymentInput, 'patientId' | 'amount'> & { patientId: number | null; amount: number | undefined }

/**
 * Record a payment (or, for the doctor, correct one). Opened from a patient's file the patient is
 * fixed; the amount starts at what the patient still owes.
 */
export default function PaymentForm({
  isOpen,
  onOpenChange,
  patientId,
  payment
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  /** Preset patient (the picker is locked). */
  patientId?: number
  /** Edit this payment instead of recording a new one. */
  payment?: Payment | null
}) {
  const { t } = useTranslation()
  const save = useSavePayment()
  const { control, handleSubmit, reset, setValue } = useForm<FormValues>({
    resolver: yupResolver(paymentSchema) as never,
    defaultValues: { patientId: null, amount: undefined, date: todayISO(), method: 'cash', note: null }
  })
  const chosen = useWatch({ control, name: 'patientId' })
  const patient = usePatient(chosen)
  const amountTouched = useRef(false)
  const prefilledFor = useRef<number | null>(null)

  useEffect(() => {
    if (!isOpen) return
    amountTouched.current = false
    prefilledFor.current = null
    reset(
      payment
        ? { patientId: payment.patientId, amount: payment.amount, date: payment.date, method: payment.method, note: payment.note }
        : { patientId: patientId ?? null, amount: undefined, date: todayISO(), method: 'cash', note: null }
    )
    if (payment) prefilledFor.current = payment.patientId
  }, [isOpen, payment, patientId, reset])

  // New payment: start the amount at what the chosen patient still owes (once per patient, unless typed).
  const owes = patient.data?.balance.balance
  useEffect(() => {
    if (!isOpen || payment || !chosen || owes == null) return
    if (prefilledFor.current === chosen || amountTouched.current) return
    prefilledFor.current = chosen
    setValue('amount', owes > 0 ? owes : undefined)
  }, [isOpen, payment, chosen, owes, setValue])

  const onSubmit = handleSubmit(async data => {
    try {
      await save.mutateAsync({ id: payment?.id, data: data as PaymentInput })
      toast.success(payment ? t('payments.updated') : t('payments.created'))
      onOpenChange(false)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  })

  const b = patient.data?.balance

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={payment ? t('payments.editTitle') : t('payments.newTitle')}
      onSubmit={onSubmit}
      isSubmitting={save.isPending}
      submitLabel={payment ? t('common.save') : t('payments.save')}
    >
      <div className='flex flex-col gap-2'>
        <Controller
          control={control}
          name='patientId'
          render={({ field, fieldState }) => (
            <PatientPicker
              value={field.value}
              onChange={id => field.onChange(id)}
              isDisabled={!!patientId || !!payment}
              error={fieldState.error?.message}
              autoFocus={!patientId && !payment}
            />
          )}
        />
        {chosen ? (
          patient.isLoading ? (
            <Skeleton className='h-11 rounded-xl' />
          ) : b ? (
            <BalanceLine balance={b.balance} charged={b.charged} paid={b.paid} />
          ) : null
        ) : null}
      </div>

      <FieldRow>
        <div onKeyDown={() => (amountTouched.current = true)} onPaste={() => (amountTouched.current = true)}>
          <MoneyInput
            control={control}
            name='amount'
            label={t('common.amount')}
            isRequired
            autoFocus={!!patientId && !payment}
            description={!payment && owes != null && owes > 0 ? t('payments.prefilledHint') : undefined}
          />
        </div>
        <TextInput control={control} name='date' type='date' label={t('common.date')} isRequired />
      </FieldRow>

      <Controller
        control={control}
        name='method'
        render={({ field }) => <MethodChoice value={field.value} onChange={field.onChange} label={t('payments.fields.method')} />}
      />

      <TextInput control={control} name='note' label={t('payments.fields.note')} placeholder={t('payments.fields.notePlaceholder')} />
    </FormModal>
  )
}

/** One line under the patient picker: owes / has credit / settled. */
function BalanceLine({ balance, charged, paid }: { balance: number; charged: number; paid: number }) {
  const { t } = useTranslation()
  const tone = balance > 0 ? 'border-danger/25 bg-danger/5' : balance < 0 ? 'border-success/25 bg-success/5' : 'border-border bg-surface-secondary/60'
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border px-3 py-2.5 text-sm ${tone}`}>
      <span className='inline-flex items-center gap-1.5 font-medium'>
        <Icon icon='lucide:wallet' fontSize={16} className='text-muted' />
        {balance > 0 ? (
          <>
            {t('payments.balance.owes')}: <Money value={balance} tone='out' />
          </>
        ) : balance < 0 ? (
          <>
            {t('payments.balance.credit')}: <Money value={-balance} tone='in' />
          </>
        ) : (
          <span className='text-success'>{t('payments.balance.settled')}</span>
        )}
      </span>
      <span className='text-xs text-muted'>
        {t('payments.balance.charged')} <Money value={charged} /> · {t('payments.balance.paid')} <Money value={paid} />
      </span>
    </div>
  )
}

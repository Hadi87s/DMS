'use client'

import { useEffect } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import { toast } from '@/components/ui'
import FormModal from '@/components/kit/FormModal'
import ToothChart from '@/components/kit/ToothChart'
import { FieldRow, MoneyInput, SelectInput, TextAreaInput, TextInput } from '@/components/kit/fields'
import ProcedureCombo from './ProcedureCombo'
import { treatmentSchema, type TreatmentInput } from '@/lib/validation'
import { TREATMENT_STATUSES, type TreatmentStatus } from '@/lib/constants'
import { useSaveTreatment } from '@/lib/api/treatments'
import { errorMessage } from '@/lib/api'
import { todayISO } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import type { Treatment } from '@/lib/types'

type FormValues = Omit<TreatmentInput, 'price'> & { price: number | undefined }

/** Add or edit a treatment: procedure from the price list (or free text), teeth, date, price, status. */
export default function TreatmentForm({
  isOpen,
  onOpenChange,
  patientId,
  treatment,
  defaultTeeth,
  defaultStatus = 'done'
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  patientId: number
  treatment?: Treatment | null
  defaultTeeth?: number[]
  defaultStatus?: TreatmentStatus
}) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const save = useSaveTreatment()
  const { control, handleSubmit, reset, setValue, formState } = useForm<FormValues>({
    resolver: yupResolver(treatmentSchema) as never,
    defaultValues: { patientId, procedureId: null, name: '', teeth: [], date: todayISO(), price: undefined, status: defaultStatus, notes: null }
  })
  const status = useWatch({ control, name: 'status' })

  useEffect(() => {
    if (!isOpen) return
    reset(
      treatment
        ? {
            patientId,
            procedureId: treatment.procedureId,
            name: treatment.name,
            teeth: treatment.teeth,
            date: treatment.date,
            price: treatment.price,
            status: treatment.status,
            notes: treatment.notes
          }
        : { patientId, procedureId: null, name: '', teeth: defaultTeeth ?? [], date: todayISO(), price: undefined, status: defaultStatus, notes: null }
    )
  }, [isOpen, treatment, patientId, defaultTeeth, defaultStatus, reset])

  const onSubmit = handleSubmit(async data => {
    try {
      await save.mutateAsync({ id: treatment?.id, data: data as TreatmentInput })
      toast.success(treatment ? t('treatments.updated') : t('treatments.created'))
      onOpenChange(false)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  })

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={treatment ? t('treatments.editTitle') : t('treatments.newTitle')}
      onSubmit={onSubmit}
      isSubmitting={save.isPending}
      size='lg'
    >
      <Controller
        control={control}
        name='name'
        render={({ field, fieldState }) => (
          <Controller
            control={control}
            name='procedureId'
            render={({ field: proc }) => (
              <ProcedureCombo
                name={field.value ?? ''}
                procedureId={proc.value ?? null}
                autoFocus={!treatment}
                error={fieldState.error?.message}
                onPick={p => {
                  proc.onChange(p.id)
                  field.onChange(language === 'en' ? p.nameEn || p.nameAr : p.nameAr)
                  setValue('price', p.defaultPrice, { shouldValidate: formState.isSubmitted })
                }}
                onType={v => {
                  field.onChange(v)
                  // A typed name no longer matches the chosen price-list item.
                  if (proc.value) proc.onChange(null)
                }}
              />
            )}
          />
        )}
      />

      <Controller
        control={control}
        name='teeth'
        render={({ field }) => <ToothChart size='sm' label={t('treatments.fields.teeth')} value={field.value ?? []} onChange={field.onChange} />}
      />

      <FieldRow cols={3}>
        <MoneyInput control={control} name='price' label={t('treatments.fields.price')} isRequired />
        <TextInput control={control} name='date' type='date' label={t('common.date')} isRequired />
        <SelectInput
          control={control}
          name='status'
          label={t('treatments.fields.status')}
          isRequired
          options={TREATMENT_STATUSES.map(s => ({ id: s, label: t(`treatments.status.${s}`) }))}
        />
      </FieldRow>
      {status === 'planned' && <p className='-mt-2 text-xs text-amber'>{t('treatments.fields.plannedHint')}</p>}

      <TextAreaInput control={control} name='notes' label={t('common.notes')} rows={2} placeholder={t('treatments.fields.notesPlaceholder')} />
    </FormModal>
  )
}

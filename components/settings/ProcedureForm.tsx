'use client'

import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import { Button, toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import FormModal from '@/components/kit/FormModal'
import { FieldRow, MoneyInput, SelectInput, TextInput } from '@/components/kit/fields'
import SwitchField from './SwitchField'
import { procedureSchema } from '@/lib/validation'
import { PROCEDURE_CATEGORIES } from '@/lib/constants'
import { useSaveProcedure, type ProcedureInput } from '@/lib/api/settings'
import { errorMessage } from '@/lib/api'
import type { Procedure } from '@/lib/types'

const EMPTY: ProcedureInput = { nameAr: '', nameEn: '', category: 'general', defaultPrice: undefined as unknown as number, active: true }

/** Add / edit one price-list entry. */
export default function ProcedureForm({
  isOpen,
  onOpenChange,
  procedure,
  onDelete
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  procedure?: Procedure | null
  onDelete?: (p: Procedure) => void
}) {
  const { t } = useTranslation()
  const save = useSaveProcedure()
  const { control, handleSubmit, reset } = useForm<ProcedureInput>({
    resolver: yupResolver(procedureSchema) as never,
    defaultValues: EMPTY
  })

  useEffect(() => {
    if (isOpen)
      reset(
        procedure
          ? { nameAr: procedure.nameAr, nameEn: procedure.nameEn, category: procedure.category, defaultPrice: procedure.defaultPrice, active: procedure.active }
          : EMPTY
      )
  }, [isOpen, procedure, reset])

  const onSubmit = handleSubmit(async data => {
    try {
      await save.mutateAsync({ id: procedure?.id, data })
      toast.success(procedure ? t('settings.prices.updated') : t('settings.prices.created'))
      onOpenChange(false)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  })

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={procedure ? t('settings.prices.editTitle') : t('settings.prices.newTitle')}
      description={t('settings.prices.formHint')}
      onSubmit={onSubmit}
      isSubmitting={save.isPending}
      footerStart={
        procedure && onDelete ? (
          <Button type='button' variant='ghost' className='gap-1.5 text-danger' onPress={() => onDelete(procedure)} isDisabled={save.isPending}>
            <Icon icon='lucide:trash-2' fontSize={16} />
            {t('common.delete')}
          </Button>
        ) : undefined
      }
    >
      <TextInput control={control} name='nameAr' label={t('settings.prices.nameAr')} isRequired autoFocus dir='rtl' />
      <TextInput control={control} name='nameEn' label={t('settings.prices.nameEn')} isRequired dir='ltr' />
      <FieldRow>
        <SelectInput
          control={control}
          name='category'
          label={t('settings.prices.category')}
          isRequired
          options={PROCEDURE_CATEGORIES.map(c => ({ id: c, label: t(`settings.categories.${c}`) }))}
        />
        <MoneyInput control={control} name='defaultPrice' label={t('settings.prices.defaultPrice')} isRequired />
      </FieldRow>
      <Controller
        control={control}
        name='active'
        render={({ field }) => (
          <SwitchField
            isSelected={!!field.value}
            onChange={field.onChange}
            label={t('settings.prices.activeLabel')}
            description={t('settings.prices.activeHint')}
            className='items-start'
          />
        )}
      />
    </FormModal>
  )
}

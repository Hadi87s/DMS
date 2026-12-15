'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import { toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import FormModal from '@/components/kit/FormModal'
import { FieldRow, MoneyInput, SelectInput, TextAreaInput, TextInput } from '@/components/kit/fields'
import { expenseSchema, type ExpenseInput } from '@/lib/validation'
import { EXPENSE_CATEGORIES } from '@/lib/constants'
import { useSaveExpense } from '@/lib/api/expenses'
import { errorMessage } from '@/lib/api'
import { todayISO } from '@/lib/format'
import type { Expense } from '@/lib/types'
import { CATEGORY_ICON } from './categories'

const empty = (): ExpenseInput => ({
  date: todayISO(),
  category: undefined as unknown as ExpenseInput['category'],
  amount: undefined as unknown as number,
  vendor: null,
  description: null
})

/** New / edit expense (money the clinic spent). */
export default function ExpenseForm({ isOpen, onOpenChange, expense }: { isOpen: boolean; onOpenChange: (open: boolean) => void; expense?: Expense | null }) {
  const { t } = useTranslation()
  const save = useSaveExpense()
  const { control, handleSubmit, reset } = useForm<ExpenseInput>({
    resolver: yupResolver(expenseSchema) as never,
    defaultValues: empty()
  })

  useEffect(() => {
    if (!isOpen) return
    reset(
      expense
        ? { date: expense.date, category: expense.category, amount: expense.amount, vendor: expense.vendor, description: expense.description }
        : empty()
    )
  }, [isOpen, expense, reset])

  const onSubmit = handleSubmit(async data => {
    try {
      await save.mutateAsync({ id: expense?.id, data })
      toast.success(expense ? t('expenses.updated') : t('expenses.created'))
      onOpenChange(false)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  })

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={expense ? t('expenses.editTitle') : t('expenses.newTitle')}
      description={expense ? undefined : t('expenses.newHint')}
      onSubmit={onSubmit}
      isSubmitting={save.isPending}
    >
      <FieldRow>
        <MoneyInput control={control} name='amount' label={t('common.amount')} isRequired autoFocus={!expense} />
        <TextInput control={control} name='date' type='date' label={t('common.date')} isRequired />
      </FieldRow>
      <SelectInput
        control={control}
        name='category'
        label={t('expenses.fields.category')}
        isRequired
        options={EXPENSE_CATEGORIES.map(c => ({
          id: c,
          textValue: t(`expenses.categories.${c}`),
          label: (
            <span className='flex items-center gap-2'>
              <Icon icon={CATEGORY_ICON[c]} fontSize={15} className='text-muted' />
              {t(`expenses.categories.${c}`)}
            </span>
          ),
          description: t(`expenses.categoryHints.${c}`)
        }))}
      />
      <TextInput control={control} name='vendor' label={t('expenses.fields.vendor')} placeholder={t('expenses.fields.vendorPlaceholder')} />
      <TextAreaInput control={control} name='description' label={t('expenses.fields.description')} placeholder={t('expenses.fields.descriptionPlaceholder')} rows={2} />
    </FormModal>
  )
}

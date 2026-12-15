'use client'

import { Suspense, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, DataTable, ListBox, Select, Skeleton, toast, type DataTableColumn } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import PageHeader from '@/components/kit/PageHeader'
import EmptyState from '@/components/kit/EmptyState'
import Money from '@/components/kit/Money'
import ConfirmDialog from '@/components/kit/ConfirmDialog'
import { useNewParam } from '@/components/kit/useNewParam'
import ExpenseForm from '@/components/expenses/ExpenseForm'
import { CATEGORY_ICON } from '@/components/expenses/categories'
import RangePicker, { useRange } from '@/components/analytics/RangePicker'
import BarList from '@/components/analytics/BarList'
import { StatTile } from '@/components/analytics/StatTile'
import { useVizColors } from '@/components/analytics/vizColors'
import { useDeleteExpense, useExpenses } from '@/lib/api/expenses'
import { useCurrency } from '@/lib/api/lookups'
import { errorMessage } from '@/lib/api'
import { fmtDate, money } from '@/lib/format'
import { ltr, pct } from '@/components/analytics/bidi'
import useLanguage from '@/core/hooks/useLanguage'
import { EXPENSE_CATEGORIES, type ExpenseCategory } from '@/lib/constants'
import type { Expense } from '@/lib/types'

function ExpensesPage() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const currency = useCurrency()
  const colors = useVizColors()
  const { state, setState, range } = useRange('thisMonth')
  const expenses = useExpenses(range)
  const del = useDeleteExpense()
  const [formOpen, setFormOpen] = useNewParam()
  const [editing, setEditing] = useState<Expense | null>(null)
  const [deleting, setDeleting] = useState<Expense | null>(null)
  const [category, setCategory] = useState<ExpenseCategory | 'all'>('all')

  const data = expenses.data
  const rows = useMemo(() => (data?.items ?? []).filter(e => category === 'all' || e.category === category), [data, category])
  const biggest = data?.byCategory[0]
  const change = data?.previous && data.previous.total > 0 ? (data.total - data.previous.total) / data.previous.total : null
  const catLabel = (c: ExpenseCategory) => t(`expenses.categories.${c}`)

  const openNew = () => {
    setEditing(null)
    setFormOpen(true)
  }
  const openEdit = (e: Expense) => {
    setEditing(e)
    setFormOpen(true)
  }

  const columns: DataTableColumn<Expense>[] = [
    {
      key: 'date',
      label: t('common.date'),
      sortable: true,
      getValue: e => e.date,
      render: e => <span className='whitespace-nowrap'>{fmtDate(e.date, language)}</span>
    },
    {
      key: 'category',
      label: t('expenses.fields.category'),
      sortable: true,
      getValue: e => catLabel(e.category),
      render: e => (
        <span className='inline-flex items-center gap-2 whitespace-nowrap'>
          <span className='flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-soft text-amber'>
            <Icon icon={CATEGORY_ICON[e.category]} fontSize={15} />
          </span>
          {catLabel(e.category)}
        </span>
      )
    },
    {
      key: 'amount',
      label: t('common.amount'),
      sortable: true,
      align: 'end',
      getValue: e => e.amount,
      render: e => <Money value={e.amount} className='font-medium' />
    },
    {
      key: 'description',
      label: t('expenses.fields.description'),
      getValue: e => e.description ?? '',
      render: e => (e.description ? <span className='line-clamp-2 min-w-40 max-w-md'>{e.description}</span> : <span className='text-muted'>—</span>)
    },
    {
      key: 'vendor',
      label: t('expenses.fields.vendor'),
      sortable: true,
      getValue: e => e.vendor ?? '',
      render: e => e.vendor ?? <span className='text-muted'>—</span>
    },
    {
      key: 'actions',
      label: t('common.actions'),
      align: 'end',
      hideable: false,
      render: e => (
        <div className='flex justify-end gap-0.5'>
          <Button isIconOnly size='sm' variant='ghost' aria-label={t('common.edit')} onPress={() => openEdit(e)}>
            <Icon icon='lucide:pencil' fontSize={15} />
          </Button>
          <Button isIconOnly size='sm' variant='ghost' aria-label={t('common.delete')} className='text-danger' onPress={() => setDeleting(e)}>
            <Icon icon='lucide:trash-2' fontSize={15} />
          </Button>
        </div>
      )
    }
  ]

  const rangeLabel = (from: string, to: string) => `${fmtDate(from, language, { day: 'numeric', month: 'short' })} – ${fmtDate(to, language)}`

  return (
    <div className='mx-auto max-w-7xl'>
      <PageHeader
        title={t('expenses.title')}
        subtitle={t('expenses.subtitle')}
        actions={
          <>
            <RangePicker value={state} onChange={setState} presets={['thisMonth', 'lastMonth', 'last3Months', 'thisYear', 'allTime', 'custom']} />
            <Button variant='primary' onPress={openNew} className='gap-1.5'>
              <Icon icon='lucide:plus' fontSize={17} />
              {t('expenses.new')}
            </Button>
          </>
        }
      />

      <div className='mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 [&>*:first-child]:col-span-2 sm:[&>*:first-child]:col-span-1'>
        <StatTile
          icon='lucide:wallet'
          tone='amber'
          isLoading={expenses.isLoading}
          label={t('expenses.kpi.total')}
          value={<bdi dir='ltr'>{money(data?.total ?? 0, currency)}</bdi>}
          change={data?.previous ? change : undefined}
          goodWhen='down'
          changeLabel={data?.previous && change != null ? t('expenses.kpi.vsPrevious') : undefined}
          hint={data ? t('expenses.kpi.entries', { count: data.count }) : undefined}
        />
        <StatTile
          icon='lucide:rotate-ccw-clock'
          isLoading={expenses.isLoading}
          label={t('expenses.kpi.previous')}
          value={data?.previous ? <bdi dir='ltr'>{money(data.previous.total, currency)}</bdi> : <span className='text-muted'>—</span>}
          hint={data?.previous ? rangeLabel(data.previous.from, data.previous.to) : t('expenses.kpi.allTimeHint')}
        />
        <StatTile
          icon={biggest ? CATEGORY_ICON[biggest.category] : 'lucide:tags'}
          tone='amber'
          isLoading={expenses.isLoading}
          label={t('expenses.kpi.biggest')}
          value={biggest ? catLabel(biggest.category) : <span className='text-muted'>—</span>}
          hint={
            biggest && data ? (
              <>
                <bdi dir='ltr'>{money(biggest.total, currency)}</bdi> · {t('expenses.kpi.shareOfTotal', { pct: pct(biggest.total / data.total) })}
              </>
            ) : undefined
          }
        />
      </div>

      <div className='flex flex-col gap-4'>
        <section className='rounded-2xl border border-border bg-surface p-5 shadow-[var(--surface-shadow)]'>
          <h3 className='text-base font-medium'>{t('expenses.breakdown.title')}</h3>
          <p className='mb-4 mt-1 text-sm text-muted'>
            {biggest && data ? t('expenses.breakdown.takeaway', { category: catLabel(biggest.category), pct: pct(biggest.total / data.total) }) : t('expenses.breakdown.hint')}
          </p>
          {expenses.isLoading ? (
            <div className='flex flex-col gap-3'>
              {[0, 1, 2, 3].map(i => (
                <Skeleton key={i} className='h-5 rounded-md' />
              ))}
            </div>
          ) : !data?.byCategory.length ? (
            <EmptyState compact icon='lucide:chart-bar' title={t('expenses.breakdown.empty')} />
          ) : (
            <div className={expenses.isFetching ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
              <BarList
                ariaLabel={t('expenses.breakdown.title')}
                color={colors.amber}
                labelWidth='11rem'
                rows={data.byCategory.map(c => ({
                  key: c.category,
                  label: catLabel(c.category),
                  icon: CATEGORY_ICON[c.category],
                  value: c.total,
                  detail: `${catLabel(c.category)}: ${money(c.total, currency)} (${pct(c.total / data.total)}) · ${t('expenses.kpi.entries', { count: c.count })}`,
                  display: (
                    <span className='inline-flex items-baseline gap-1.5'>
                      <bdi dir='ltr'>{money(c.total, currency)}</bdi>
                      <span className='w-8 text-end text-xs font-normal text-muted' dir='ltr'>
                        {pct(c.total / data.total)}
                      </span>
                    </span>
                  )
                }))}
              />
            </div>
          )}
        </section>

        <DataTable
          aria-label={t('expenses.title')}
          rows={rows}
          getRowKey={e => e.id}
          columns={columns}
          pageSize={12}
          isLoading={expenses.isLoading}
          searchPlaceholder={t('expenses.searchPlaceholder')}
          onRowAction={openEdit}
          defaultSort={{ column: 'date', direction: 'descending' }}
          columnToggle={false}
          emptyContent={
            <EmptyState
              icon='lucide:receipt'
              title={category === 'all' ? t('expenses.empty') : t('expenses.emptyCategory')}
              description={t('expenses.emptyBody')}
              action={
                <Button variant='primary' onPress={openNew}>
                  {t('expenses.new')}
                </Button>
              }
            />
          }
          toolbarStart={
            <Select
              aria-label={t('expenses.fields.category')}
              className='w-48'
              selectedKey={category}
              onSelectionChange={k => setCategory((k ?? 'all') as ExpenseCategory | 'all')}
            >
              <Select.Trigger className='h-8 min-h-8 gap-2'>
                <Icon icon='lucide:tags' fontSize={14} className='text-muted' />
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {[
                    <ListBox.Item key='all' id='all' textValue={t('expenses.allCategories')}>
                      {t('expenses.allCategories')}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>,
                    ...EXPENSE_CATEGORIES.map(c => (
                      <ListBox.Item key={c} id={c} textValue={catLabel(c)}>
                        <span className='flex items-center gap-2'>
                          <Icon icon={CATEGORY_ICON[c]} fontSize={14} className='text-muted' />
                          {catLabel(c)}
                        </span>
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))
                  ]}
                </ListBox>
              </Select.Popover>
            </Select>
          }
        />
      </div>

      {data && rows.length > 0 && category !== 'all' && (
        <p className='mt-3 text-end text-sm text-muted'>
          {t('expenses.filteredTotal', { category: catLabel(category), count: rows.length })}{' '}
          <Money value={rows.reduce((s, e) => s + e.amount, 0)} className='font-medium text-foreground' />
        </p>
      )}

      <ExpenseForm
        isOpen={formOpen}
        onOpenChange={open => {
          setFormOpen(open)
          if (!open) setEditing(null)
        }}
        expense={editing}
      />
      <ConfirmDialog
        isOpen={!!deleting}
        onOpenChange={o => !o && setDeleting(null)}
        title={t('expenses.deleteTitle')}
        body={deleting ? t('expenses.deleteBody', { amount: ltr(money(deleting.amount, currency)), category: catLabel(deleting.category) }) : undefined}
        isPending={del.isPending}
        onConfirm={async () => {
          if (!deleting) return
          try {
            await del.mutateAsync(deleting.id)
            toast.success(t('expenses.deleted'))
            setDeleting(null)
          } catch (err) {
            toast.danger(errorMessage(err, t))
          }
        }}
      />
    </div>
  )
}

export default function Page() {
  return (
    <Suspense>
      <ExpensesPage />
    </Suspense>
  )
}

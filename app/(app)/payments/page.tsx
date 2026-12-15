'use client'

import { Suspense, useMemo, useState } from 'react'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { Button, Card, DataTable, Dropdown, KPI, KPIGroup, Label, ListBox, Select, Skeleton, toast, type DataTableColumn } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import PageHeader from '@/components/kit/PageHeader'
import Money from '@/components/kit/Money'
import EmptyState from '@/components/kit/EmptyState'
import ConfirmDialog from '@/components/kit/ConfirmDialog'
import { useNewParam } from '@/components/kit/useNewParam'
import PaymentForm from '@/components/payments/PaymentForm'
import RangePicker, { resolveRange, type DateRange } from '@/components/payments/RangePicker'
import { METHOD_ICON, MethodTag } from '@/components/payments/methods'
import { useDeletePayment, usePayments } from '@/lib/api/payments'
import { usePatients } from '@/lib/api/patients'
import { useCurrency } from '@/lib/api/lookups'
import { errorMessage } from '@/lib/api'
import { fileNo, fmtDate, money, num } from '@/lib/format'
import { PAYMENT_METHODS, type PaymentMethod } from '@/lib/constants'
import { useCan } from '@/core/hooks/useAbility'
import useLanguage from '@/core/hooks/useLanguage'
import type { Payment } from '@/lib/types'

function PaymentsPage() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const currency = useCurrency()
  const isDoctor = useCan('manage', 'Settings') // edit / delete payments (the API checks too)
  const seesTotals = useCan('read', 'Finance') // income totals are for the doctor; the assistant sees the list
  const [range, setRange] = useState<DateRange>({ preset: 'thisMonth' })
  const [method, setMethod] = useState<PaymentMethod | 'all'>('all')
  const [formOpen, setFormOpen] = useNewParam()
  const [editing, setEditing] = useState<Payment | null>(null)
  const [deleting, setDeleting] = useState<Payment | null>(null)
  const del = useDeletePayment()

  const filters = useMemo(() => resolveRange(range), [range])
  const ledger = usePayments(filters)
  const totals = ledger.data?.totals
  const rows = useMemo(() => (ledger.data?.items ?? []).filter(p => method === 'all' || p.method === method), [ledger.data, method])

  const openNew = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const onDelete = async () => {
    if (!deleting) return
    try {
      await del.mutateAsync({ id: deleting.id, patientId: deleting.patientId })
      toast.success(t('payments.deleted'))
      setDeleting(null)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  }

  const columns: DataTableColumn<Payment>[] = [
    {
      key: 'date',
      label: t('common.date'),
      sortable: true,
      getValue: p => `${p.date}-${String(p.id).padStart(8, '0')}`,
      render: p => <span className='whitespace-nowrap'>{fmtDate(p.date, language)}</span>
    },
    {
      key: 'patientName',
      label: t('common.patient'),
      sortable: true,
      hideable: false,
      getValue: p => `${p.patientName ?? ''} ${p.patientId}`,
      render: p => (
        <Link href={`/patients/${p.patientId}?tab=payments`} className='group flex min-w-0 flex-col'>
          <span className='truncate font-medium text-foreground group-hover:text-accent group-hover:underline'>{p.patientName}</span>
          <span className='tabular text-xs text-muted'>
            <bdi dir='ltr'>{fileNo(p.patientId)}</bdi>
          </span>
        </Link>
      )
    },
    {
      key: 'amount',
      label: t('common.amount'),
      sortable: true,
      align: 'end',
      getValue: p => p.amount,
      render: p => <Money value={p.amount} className='font-medium' />
    },
    {
      key: 'method',
      label: t('payments.fields.method'),
      sortable: true,
      getValue: p => t(`payments.method.${p.method}`),
      render: p => <MethodTag method={p.method} />
    },
    {
      key: 'note',
      label: t('payments.fields.note'),
      getValue: p => p.note ?? '',
      render: p => (p.note ? <span className='line-clamp-1 max-w-64 text-sm text-muted'>{p.note}</span> : <span className='text-muted'>—</span>)
    },
    ...(isDoctor
      ? [
          {
            key: 'actions',
            label: t('common.actions'),
            align: 'end',
            hideable: false,
            pinned: 'end',
            render: (p: Payment) => (
              <Dropdown>
                <Button isIconOnly size='sm' variant='tertiary' aria-label={t('common.more')} className='h-9 w-9'>
                  <Icon icon='lucide:ellipsis-vertical' fontSize={17} />
                </Button>
                <Dropdown.Popover placement='bottom end'>
                  <Dropdown.Menu
                    aria-label={t('common.more')}
                    onAction={k => {
                      if (k === 'edit') {
                        setEditing(p)
                        setFormOpen(true)
                      } else setDeleting(p)
                    }}
                  >
                    <Dropdown.Item id='edit' textValue={t('common.edit')} className='gap-2'>
                      <Icon icon='lucide:pencil' fontSize={16} />
                      <Label>{t('common.edit')}</Label>
                    </Dropdown.Item>
                    <Dropdown.Item id='delete' textValue={t('common.delete')} variant='danger' className='gap-2'>
                      <Icon icon='lucide:trash-2' fontSize={16} />
                      <Label>{t('common.delete')}</Label>
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown>
            )
          } as DataTableColumn<Payment>
        ]
      : [])
  ]

  return (
    <div className='mx-auto max-w-7xl'>
      <PageHeader
        title={t('payments.title')}
        subtitle={t('payments.subtitle')}
        actions={
          <Button variant='primary' onPress={openNew} className='gap-1.5'>
            <Icon icon='lucide:banknote-arrow-down' fontSize={17} />
            {t('payments.record')}
          </Button>
        }
      />

      <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
        <RangePicker value={range} onChange={setRange} />
        {filters.from || filters.to ? (
          <span className='text-xs text-muted'>
            {filters.from ? fmtDate(filters.from, language) : '…'} — {filters.to ? fmtDate(filters.to, language) : '…'}
          </span>
        ) : null}
      </div>

      {!seesTotals ? null : ledger.isLoading || !totals ? (
        <Skeleton className='mb-4 h-28 rounded-2xl' />
      ) : (
        <KPIGroup className='mb-4' columns={3}>
          <KPI
            label={t('payments.kpi.total')}
            icon={<Icon icon='lucide:banknote-arrow-down' fontSize={16} />}
            value={<span dir='ltr' className='tabular text-accent'>{money(totals.sum, currency)}</span>}
          />
          <KPI label={t('payments.kpi.count')} icon={<Icon icon='lucide:receipt-text' fontSize={16} />} value={<span className='tabular'>{num(totals.count)}</span>} />
          <KPI
            label={t('payments.kpi.average')}
            icon={<Icon icon='lucide:calculator' fontSize={16} />}
            value={<span dir='ltr' className='tabular'>{money(totals.count ? Math.round(totals.sum / totals.count) : 0, currency)}</span>}
          />
        </KPIGroup>
      )}

      <div className={`mb-4 grid gap-4 ${seesTotals ? 'lg:grid-cols-2' : ''}`}>
        {seesTotals && <ByMethodCard totals={totals} loading={ledger.isLoading} />}
        <OutstandingCard />
      </div>

      <DataTable
        aria-label={t('payments.title')}
        rows={rows}
        getRowKey={p => p.id}
        columns={columns}
        pageSize={15}
        isLoading={ledger.isLoading}
        searchPlaceholder={t('payments.searchPlaceholder')}
        defaultSort={{ column: 'date', direction: 'descending' }}
        columnToggle={false}
        emptyContent={
          <EmptyState
            compact
            icon='lucide:wallet'
            title={t('payments.emptyRange')}
            action={
              <Button variant='secondary' onPress={openNew}>
                {t('payments.record')}
              </Button>
            }
          />
        }
        toolbarStart={
          <Select
            aria-label={t('payments.fields.method')}
            className='w-44'
            selectedKey={method}
            onSelectionChange={k => setMethod(String(k ?? 'all') as PaymentMethod | 'all')}
          >
            <Select.Trigger className='h-8 min-h-8'>
              <Icon icon='lucide:wallet' fontSize={14} className='text-muted' />
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {[
                  <ListBox.Item key='all' id='all' textValue={t('payments.allMethods')}>
                    {t('payments.allMethods')}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>,
                  ...PAYMENT_METHODS.map(m => (
                    <ListBox.Item key={m} id={m} textValue={t(`payments.method.${m}`)}>
                      {t(`payments.method.${m}`)}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))
                ]}
              </ListBox>
            </Select.Popover>
          </Select>
        }
      />

      <PaymentForm isOpen={formOpen} onOpenChange={setFormOpen} payment={editing} />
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

/** Share of income by payment method, as simple bars. */
function ByMethodCard({ totals, loading }: { totals?: { sum: number; byMethod: Record<PaymentMethod, { sum: number; count: number }> }; loading: boolean }) {
  const { t } = useTranslation()
  return (
    <Card className='p-5'>
      <h3 className='mb-4 text-base font-medium'>{t('payments.kpi.byMethod')}</h3>
      {loading || !totals ? (
        <Skeleton className='h-32 rounded-xl' />
      ) : (
        <ul className='flex flex-col gap-3.5'>
          {PAYMENT_METHODS.map(m => {
            const v = totals.byMethod[m]
            const share = totals.sum > 0 ? v.sum / totals.sum : 0
            return (
              <li key={m} className='flex flex-col gap-1.5'>
                <div className='flex items-center justify-between gap-2 text-sm'>
                  <span className='inline-flex items-center gap-2'>
                    <Icon icon={METHOD_ICON[m]} fontSize={16} className='text-muted' />
                    {t(`payments.method.${m}`)}
                    {v.count > 0 && <span className='text-xs text-muted'>({num(v.count)})</span>}
                  </span>
                  <span className='flex items-center gap-2'>
                    <Money value={v.sum} className={v.sum ? 'font-medium' : 'text-muted'} />
                    <span className='tabular w-10 text-end text-xs text-muted'>{Math.round(share * 100)}%</span>
                  </span>
                </div>
                <div className='h-2 overflow-hidden rounded-full bg-foreground/[0.06]'>
                  <div className='h-full rounded-full bg-accent' style={{ width: `${Math.max(share * 100, v.sum > 0 ? 2 : 0)}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}

/** What patients still owe the clinic (today, all patients), with the biggest balances. */
function OutstandingCard() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const patients = usePatients()
  const owing = useMemo(() => (patients.data ?? []).filter(p => p.balance > 0).sort((a, b) => b.balance - a.balance), [patients.data])
  const total = owing.reduce((s, p) => s + p.balance, 0)
  return (
    <Card className='p-5'>
      <div className='mb-3 flex flex-wrap items-start justify-between gap-2'>
        <div>
          <h3 className='text-base font-medium'>{t('payments.outstanding.title')}</h3>
          <p className='text-xs text-muted'>{t('payments.outstanding.subtitle')}</p>
        </div>
        {!patients.isLoading && (
          <div className='text-end'>
            <Money value={total} className='text-2xl font-semibold text-danger' />
            <div className='text-xs text-muted'>{t('payments.outstanding.patients', { count: owing.length })}</div>
          </div>
        )}
      </div>
      {patients.isLoading ? (
        <Skeleton className='h-32 rounded-xl' />
      ) : owing.length === 0 ? (
        <EmptyState compact icon='lucide:circle-check' title={t('payments.outstanding.none')} />
      ) : (
        <ul className='divide-y divide-border'>
          {owing.slice(0, 5).map(p => (
            <li key={p.id}>
              <Link href={`/patients/${p.id}?tab=payments`} className='flex min-h-11 items-center justify-between gap-3 py-2 hover:text-accent'>
                <span className='min-w-0'>
                  <span className='block truncate text-sm font-medium'>{p.fullName}</span>
                  <span className='block text-xs text-muted'>
                    {p.lastVisit ? t('payments.outstanding.lastVisit', { date: fmtDate(p.lastVisit, language) }) : <bdi dir='ltr'>{fileNo(p.id)}</bdi>}
                  </span>
                </span>
                <Money value={p.balance} tone='out' className='font-medium' />
              </Link>
            </li>
          ))}
          {owing.length > 5 && (
            <li className='pt-2'>
              <Link href='/patients' className='text-xs font-medium text-accent hover:underline'>
                {t('payments.outstanding.more', { count: owing.length - 5 })}
              </Link>
            </li>
          )}
        </ul>
      )}
    </Card>
  )
}

export default function Page() {
  return (
    <Suspense>
      <PaymentsPage />
    </Suspense>
  )
}

'use client'

import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Card, Dropdown, Label, Skeleton, toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import Money from '@/components/kit/Money'
import StatusChip from '@/components/kit/StatusChip'
import EmptyState from '@/components/kit/EmptyState'
import ConfirmDialog from '@/components/kit/ConfirmDialog'
import ToothChart, { type ToothMark } from '@/components/kit/ToothChart'
import TreatmentForm from '@/components/treatments/TreatmentForm'
import { treatmentToInput, useDeleteTreatment, usePatientTreatments, useSaveTreatment } from '@/lib/api/treatments'
import { errorMessage } from '@/lib/api'
import { fmtDate, todayISO } from '@/lib/format'
import type { TreatmentStatus } from '@/lib/constants'
import useLanguage from '@/core/hooks/useLanguage'
import type { Patient, Treatment } from '@/lib/types'

// When a tooth has several treatments, the chart shows the one that still needs attention.
const MARK_RANK: Record<ToothMark, number> = { done: 1, planned: 2, in_progress: 3 }

/** The patient's dental work: chart, treatment plan, and history grouped by visit. */
export default function TreatmentsTab({ patient }: { patient: Patient }) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const list = usePatientTreatments(patient.id)
  const save = useSaveTreatment()
  const del = useDeleteTreatment()
  const [tooth, setTooth] = useState<number | null>(null)
  const [form, setForm] = useState<{ open: boolean; treatment?: Treatment | null; status?: TreatmentStatus }>({ open: false })
  const [deleting, setDeleting] = useState<Treatment | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

  const all = useMemo(() => list.data ?? [], [list.data])

  const marks = useMemo(() => {
    const m: Record<number, ToothMark> = {}
    for (const tr of all) for (const n of tr.teeth) if (!m[n] || MARK_RANK[tr.status] > MARK_RANK[m[n]]) m[n] = tr.status
    return m
  }, [all])

  const shown = tooth ? all.filter(tr => tr.teeth.includes(tooth)) : all
  const plan = shown.filter(tr => tr.status === 'planned')
  const history = shown.filter(tr => tr.status !== 'planned')
  const visits = useMemo(() => {
    const byDate = new Map<string, Treatment[]>()
    for (const tr of history) byDate.set(tr.date, [...(byDate.get(tr.date) ?? []), tr])
    return [...byDate.entries()].sort((a, b) => b[0].localeCompare(a[0]))
  }, [history])

  const billed = all.filter(tr => tr.status !== 'planned').reduce((s, tr) => s + tr.price, 0)
  const planned = all.filter(tr => tr.status === 'planned').reduce((s, tr) => s + tr.price, 0)
  const inProgress = all.filter(tr => tr.status === 'in_progress').length

  /** Quick status change. A planned item gets today's date when it starts / is done (that's when it is billed). */
  const setStatus = async (tr: Treatment, status: TreatmentStatus) => {
    setBusyId(tr.id)
    try {
      const data = { ...treatmentToInput(tr), status, date: tr.status === 'planned' ? todayISO() : tr.date }
      await save.mutateAsync({ id: tr.id, data })
      toast.success(status === 'done' ? t('treatments.markedDone') : t('treatments.started'))
    } catch (err) {
      toast.danger(errorMessage(err, t))
    } finally {
      setBusyId(null)
    }
  }

  const onDelete = async () => {
    if (!deleting) return
    try {
      await del.mutateAsync({ id: deleting.id, patientId: patient.id })
      toast.success(t('treatments.deleted'))
      setDeleting(null)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  }

  const openNew = (status: TreatmentStatus = 'done') => setForm({ open: true, treatment: null, status })
  const rowProps = {
    busyId,
    onDone: (tr: Treatment) => setStatus(tr, 'done'),
    onStart: (tr: Treatment) => setStatus(tr, 'in_progress'),
    onEdit: (tr: Treatment) => setForm({ open: true, treatment: tr }),
    onDelete: (tr: Treatment) => setDeleting(tr),
    onTooth: (n: number) => setTooth(n)
  }

  return (
    <div className='flex flex-col gap-4'>
      <div className='grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_280px]'>
        <Card className='p-4 md:p-5'>
          <div className='mb-1 flex items-center justify-between gap-2'>
            <h3 className='text-base font-medium'>{t('treatments.chartTitle')}</h3>
          </div>
          <p className='mb-3 text-xs text-muted'>{t('treatments.chartHint')}</p>
          {list.isLoading ? (
            <Skeleton className='h-40 rounded-xl' />
          ) : (
            <ToothChart marks={marks} value={tooth ? [tooth] : []} onToothClick={n => setTooth(cur => (cur === n ? null : n))} />
          )}
        </Card>

        <Card className='flex flex-col gap-4 p-4 md:p-5'>
          <div className='grid grid-cols-2 gap-3 lg:grid-cols-1'>
            <div>
              <div className='text-xs text-muted'>{t('treatments.totals.billed')}</div>
              <Money value={billed} className='text-2xl font-medium' />
              <div className='text-xs text-muted'>{t('treatments.totals.count', { count: all.filter(x => x.status !== 'planned').length })}</div>
            </div>
            <div>
              <div className='text-xs text-muted'>{t('treatments.totals.planned')}</div>
              <Money value={planned} className='text-2xl font-medium text-amber' />
              {inProgress > 0 && <div className='text-xs text-warning'>{t('treatments.totals.inProgress', { count: inProgress })}</div>}
            </div>
          </div>
          <div className='mt-auto flex flex-col gap-2'>
            <Button variant='primary' className='min-h-10 w-full gap-1.5' onPress={() => openNew('done')}>
              <Icon icon='lucide:plus' fontSize={17} />
              {t('treatments.add')}
            </Button>
            <Button variant='secondary' className='min-h-10 w-full gap-1.5' onPress={() => openNew('planned')}>
              <Icon icon='lucide:clipboard-list' fontSize={16} />
              {t('treatments.plan.add')}
            </Button>
          </div>
        </Card>
      </div>

      {tooth && (
        <div className='flex flex-wrap items-center gap-2 rounded-2xl border border-accent/25 bg-accent/5 px-4 py-2.5 text-sm'>
          <Icon icon='lucide:filter' fontSize={15} className='text-accent' />
          <span>{t('treatments.filteredByTooth', { n: tooth })}</span>
          <Button size='sm' variant='tertiary' className='ms-auto gap-1' onPress={() => setTooth(null)}>
            <Icon icon='lucide:x' fontSize={14} />
            {t('treatments.clearFilter')}
          </Button>
        </div>
      )}

      {list.isLoading ? (
        <Skeleton className='h-64 rounded-2xl' />
      ) : all.length === 0 ? (
        <Card className='border-dashed'>
          <EmptyState
            icon='lucide:stethoscope'
            title={t('treatments.empty')}
            description={t('treatments.emptyBody')}
            action={
              <Button variant='primary' onPress={() => openNew('done')}>
                {t('treatments.add')}
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          {/* Treatment plan */}
          {plan.length > 0 && (
            <Card className='border-amber/40 bg-amber-soft/30 p-0'>
              <div className='flex flex-wrap items-end justify-between gap-2 px-4 pt-4 pb-2 md:px-5'>
                <div>
                  <h3 className='flex items-center gap-2 text-base font-medium'>
                    <Icon icon='lucide:clipboard-list' fontSize={17} className='text-amber' />
                    {t('treatments.plan.title')}
                  </h3>
                  <p className='text-xs text-muted'>{t('treatments.plan.subtitle')}</p>
                </div>
                <div className='text-end'>
                  <div className='text-xs text-muted'>{t('treatments.plan.total')}</div>
                  <Money value={plan.reduce((s, x) => s + x.price, 0)} className='text-lg font-semibold text-amber' />
                </div>
              </div>
              <ul className='divide-y divide-amber/20'>
                {plan.map(tr => (
                  <TreatmentRow key={tr.id} tr={tr} showDate {...rowProps} />
                ))}
              </ul>
            </Card>
          )}

          {/* History by visit */}
          <Card className='p-0'>
            <div className='flex items-center justify-between gap-2 px-4 pt-4 pb-1 md:px-5'>
              <h3 className='text-base font-medium'>{t('treatments.history')}</h3>
            </div>
            {visits.length === 0 ? (
              <EmptyState compact icon='lucide:history' title={tooth ? t('treatments.noneForTooth', { n: tooth }) : t('treatments.noHistory')} />
            ) : (
              visits.map(([date, items]) => (
                <section key={date} className='border-t border-border first:border-t-0'>
                  <div className='flex items-center justify-between gap-2 bg-surface-secondary/50 px-4 py-2 text-xs md:px-5'>
                    <span className='inline-flex items-center gap-1.5 font-medium text-foreground'>
                      <Icon icon='lucide:calendar' fontSize={13} className='text-muted' />
                      {fmtDate(date, language, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <span className='text-muted'>
                      {t('treatments.visitTotal')} <Money value={items.reduce((s, x) => s + x.price, 0)} className='font-medium text-foreground' />
                    </span>
                  </div>
                  <ul className='divide-y divide-border'>
                    {items.map(tr => (
                      <TreatmentRow key={tr.id} tr={tr} {...rowProps} />
                    ))}
                  </ul>
                </section>
              ))
            )}
          </Card>
        </>
      )}

      <TreatmentForm
        isOpen={form.open}
        onOpenChange={open => setForm(f => ({ ...f, open }))}
        patientId={patient.id}
        treatment={form.treatment}
        defaultStatus={form.status}
        defaultTeeth={tooth && !form.treatment ? [tooth] : undefined}
      />
      <ConfirmDialog
        isOpen={!!deleting}
        onOpenChange={o => !o && setDeleting(null)}
        title={t('treatments.deleteTitle')}
        body={deleting ? t('treatments.deleteBody', { name: deleting.name }) : undefined}
        onConfirm={onDelete}
        isPending={del.isPending}
      />
    </div>
  )
}

function TreatmentRow({
  tr,
  showDate,
  busyId,
  onDone,
  onStart,
  onEdit,
  onDelete,
  onTooth
}: {
  tr: Treatment
  showDate?: boolean
  busyId: number | null
  onDone: (tr: Treatment) => void
  onStart: (tr: Treatment) => void
  onEdit: (tr: Treatment) => void
  onDelete: (tr: Treatment) => void
  onTooth: (n: number) => void
}) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const busy = busyId === tr.id
  return (
    <li className='flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 md:px-5'>
      <div className='min-w-0 flex-1'>
        <div className='flex flex-wrap items-center gap-2'>
          <span className='font-medium text-foreground'>{tr.name}</span>
          <StatusChip kind='treatment' value={tr.status} />
        </div>
        <div className='mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted'>
          {tr.teeth.length > 0 ? (
            tr.teeth.map(n => (
              <button
                key={n}
                type='button'
                onClick={() => onTooth(n)}
                aria-label={t('treatments.toothN', { n })}
                className='tabular rounded-md bg-accent/10 px-1.5 py-0.5 text-[11px] font-medium text-accent hover:bg-accent/20'
              >
                {n}
              </button>
            ))
          ) : (
            <span>{t('treatments.noTeeth')}</span>
          )}
          {showDate && <span>· {t('treatments.plan.addedOn', { date: fmtDate(tr.date, language) })}</span>}
        </div>
        {tr.notes && <p className='mt-1 whitespace-pre-wrap text-sm text-muted'>{tr.notes}</p>}
      </div>
      <div className='flex items-center justify-between gap-2 sm:justify-end'>
        <Money value={tr.price} className={`font-medium ${tr.status === 'planned' ? 'text-amber' : ''}`} />
        <div className='flex items-center gap-1'>
          {tr.status === 'planned' && (
            <Button size='sm' variant='secondary' className='min-h-9 gap-1' isDisabled={busy} onPress={() => onStart(tr)}>
              <Icon icon='lucide:play' fontSize={14} />
              {t('treatments.plan.start')}
            </Button>
          )}
          {tr.status !== 'done' && (
            <Button size='sm' variant='secondary' className='min-h-9 gap-1 text-success' isDisabled={busy} onPress={() => onDone(tr)}>
              <Icon icon='lucide:check' fontSize={15} />
              {t('treatments.markDone')}
            </Button>
          )}
          <Dropdown>
            <Button isIconOnly variant='tertiary' aria-label={t('common.more')} className='h-10 w-10'>
              <Icon icon='lucide:ellipsis-vertical' fontSize={18} />
            </Button>
            <Dropdown.Popover placement='bottom end'>
              <Dropdown.Menu aria-label={t('common.more')} onAction={k => (k === 'edit' ? onEdit(tr) : onDelete(tr))}>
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
        </div>
      </div>
    </li>
  )
}

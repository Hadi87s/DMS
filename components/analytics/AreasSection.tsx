'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { DataTable, Skeleton, ToggleButton, ToggleButtonGroup, type DataTableColumn } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import EmptyState from '@/components/kit/EmptyState'
import Money from '@/components/kit/Money'
import { useCurrency } from '@/lib/api/lookups'
import { money } from '@/lib/format'
import { pct } from '@/components/analytics/bidi'
import type { AnalyticsResponse } from '@/lib/api/analytics'
import { cn } from '@/lib/utils'
import Section from './Section'
import VizCard from './VizCard'
import BarList, { type BarListRow } from './BarList'
import { summarizeAreas, type AreaView } from './areas'
import { useVizColors } from './vizColors'

const TOP_BARS = 10
/** Below this many patients in the period, shares jump around too much to lean on. */
const FEW_PATIENTS = 20

type Metric = 'patients' | 'income'

export default function AreasSection({ data, isLoading, isFetching }: { data?: AnalyticsResponse; isLoading: boolean; isFetching: boolean }) {
  const { t } = useTranslation()
  const currency = useCurrency()
  const colors = useVizColors()
  const [metric, setMetric] = useState<Metric>('patients')
  const s = useMemo(() => (data ? summarizeAreas(data.areas) : null), [data])
  const name = (a: AreaView) => a.name ?? t('analytics.areas.notRecorded')
  const isEmpty = !!s && s.totalPatients === 0 && s.totalIncome === 0

  /* Ranked bars: top areas, the rest folded into "Other areas", "Not recorded" last in gray. */
  const bars: BarListRow[] = useMemo(() => {
    if (!s) return []
    const value = (a: { patients: number; received: number }) => (metric === 'patients' ? a.patients : a.received)
    const ranked = metric === 'patients' ? s.byPatients : s.byIncome
    // Fold the tail into "Other areas" only when it holds at least two areas.
    const cut = ranked.length > TOP_BARS + 1 ? TOP_BARS : ranked.length
    const top = ranked.slice(0, cut)
    const rest = ranked.slice(cut)
    const total = metric === 'patients' ? s.totalPatients : s.totalIncome
    const show = (v: number) => (metric === 'patients' ? String(v) : money(v, currency))
    const detail = (label: string, v: number) => `${label}: ${show(v)} (${pct(total ? v / total : 0)})`
    const rows: BarListRow[] = top.map((a, i) => ({
      key: a.key,
      label: name(a),
      value: value(a),
      display: <bdi dir='ltr'>{show(value(a))}</bdi>,
      detail: detail(name(a), value(a)),
      marker: <span className='w-4 shrink-0 text-center text-xs text-muted tabular'>{i + 1}</span>
    }))
    if (rest.length) {
      const v = rest.reduce((sum, a) => sum + value(a), 0)
      const label = t('analytics.areas.otherAreas', { count: rest.length })
      rows.push({ key: 'rest', label, value: v, display: <bdi dir='ltr'>{show(v)}</bdi>, detail: detail(label, v), color: colors.context, marker: <span className='w-4 shrink-0' /> })
    }
    if (s.unrecorded && value(s.unrecorded) > 0) {
      const label = t('analytics.areas.notRecorded')
      const v = value(s.unrecorded)
      rows.push({ key: 'none', label, value: v, display: <bdi dir='ltr'>{show(v)}</bdi>, detail: detail(label, v), color: colors.context, marker: <span className='w-4 shrink-0' /> })
    }
    return rows
  }, [s, metric, currency, colors, t]) // eslint-disable-line react-hooks/exhaustive-deps

  /* Plain-language insight. */
  const insight: ReactNode[] = []
  if (s && !isEmpty) {
    const [first, second] = s.byPatients
    if (first)
      insight.push(
        t('analytics.areas.insight.top', { area: name(first), share: pct(first.patientShare), income: pct(first.incomeShare) })
      )
    if (second) insight.push(t('analytics.areas.insight.second', { area: name(second), share: pct(second.patientShare) }))
    const richest = s.byIncome[0]
    if (richest && first && richest.key !== first.key)
      insight.push(t('analytics.areas.insight.income', { area: name(richest), income: pct(richest.incomeShare), share: pct(richest.patientShare) }))
    if (s.fastestGrowing)
      insight.push(t('analytics.areas.insight.growth', { area: name(s.fastestGrowing), last3: s.fastestGrowing.last3, prev3: s.fastestGrowing.prev3 }))
  }

  const columns: DataTableColumn<AreaView>[] = [
    {
      key: 'name',
      label: t('analytics.areas.cols.area'),
      sortable: true,
      hideable: false,
      getValue: a => (a.cityId == null ? '' : name(a)),
      render: a => <span className={cn('whitespace-nowrap font-medium', a.cityId == null && 'font-normal text-muted')}>{name(a)}</span>
    },
    { key: 'patients', label: t('analytics.areas.cols.patients'), sortable: true, align: 'end', render: a => <span className='tabular'>{a.patients}</span> },
    { key: 'patientShare', label: t('analytics.areas.cols.share'), sortable: true, align: 'end', render: a => <span className='tabular text-muted'>{pct(a.patientShare)}</span> },
    { key: 'newPatients', label: t('analytics.areas.cols.new'), sortable: true, align: 'end', render: a => <span className='tabular'>{a.newPatients}</span> },
    { key: 'allTime', label: t('analytics.areas.cols.allTime'), sortable: true, align: 'end', render: a => <span className='tabular'>{a.allTime}</span> },
    { key: 'visits', label: t('analytics.areas.cols.visits'), sortable: true, align: 'end', render: a => <span className='tabular'>{a.visits}</span> },
    { key: 'received', label: t('analytics.areas.cols.received'), sortable: true, align: 'end', render: a => <Money value={a.received} /> },
    { key: 'incomeShare', label: t('analytics.areas.cols.incomeShare'), sortable: true, align: 'end', render: a => <span className='tabular text-muted'>{pct(a.incomeShare)}</span> },
    {
      key: 'avgPerPayer',
      label: t('analytics.areas.cols.avg'),
      sortable: true,
      align: 'end',
      render: a => (a.payers ? <Money value={Math.round(a.avgPerPayer)} /> : <span className='text-muted'>—</span>)
    },
    {
      key: 'growth',
      label: t('analytics.areas.cols.growth'),
      sortable: true,
      align: 'end',
      getValue: a => (a.growth ?? (a.last3 > 0 ? 99 : -99)) as number,
      render: a => <Growth a={a} />
    }
  ]

  return (
    <Section id='areas' icon='lucide:map-pinned' title={t('analytics.areas.title')} subtitle={t('analytics.areas.subtitle')}>
      {/* Insight */}
      <div className='rounded-2xl border border-accent/20 bg-accent/5 p-5'>
        <div className='flex items-start gap-3'>
          <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground'>
            <Icon icon='lucide:lightbulb' fontSize={18} />
          </span>
          <div className='min-w-0 flex-1'>
            <p className='text-xs font-semibold uppercase tracking-wider text-accent'>{t('analytics.areas.insight.title')}</p>
            {isLoading ? (
              <div className='mt-2 flex flex-col gap-2'>
                <Skeleton className='h-4 w-full max-w-xl rounded-md' />
                <Skeleton className='h-4 w-2/3 rounded-md' />
              </div>
            ) : isEmpty || !s ? (
              <p className='mt-1.5 text-foreground'>{t('analytics.areas.insight.empty')}</p>
            ) : (
              <>
                <p className='mt-1.5 text-[17px] leading-relaxed text-foreground'>{insight.map((x, i) => <span key={i}>{x} </span>)}</p>
                <p className='mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted'>
                  <span className='inline-flex items-center gap-1.5'>
                    <Icon icon='lucide:users-round' fontSize={14} />
                    {t('analytics.areas.insight.base', { count: s.totalPatients })}
                  </span>
                  <span className='inline-flex items-center gap-1.5'>
                    <Icon icon={s.unrecordedShare > 0 ? 'lucide:circle-alert' : 'lucide:map-pin'} fontSize={14} />
                    {s.unrecordedShare > 0
                      ? t('analytics.areas.insight.unrecorded', { pct: pct(s.unrecordedShare), count: s.unrecorded?.patients ?? 0 })
                      : t('analytics.areas.insight.allRecorded')}
                  </span>
                  {s.totalPatients < FEW_PATIENTS && (
                    <span className='inline-flex items-center gap-1.5 text-warning'>
                      <Icon icon='lucide:triangle-alert' fontSize={14} />
                      {t('analytics.areas.insight.fewData')}
                    </span>
                  )}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className='grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]'>
        {/* Ranked bars */}
        <VizCard
          title={metric === 'patients' ? t('analytics.areas.chartPatients') : t('analytics.areas.chartIncome')}
          takeaway={
            s && (metric === 'patients' ? s.byPatients[0] : s.byIncome[0])
              ? metric === 'patients'
                ? t('analytics.areas.takeawayPatients', { area: name(s.byPatients[0]), share: pct(s.byPatients[0].patientShare) })
                : t('analytics.areas.takeawayIncome', { area: name(s.byIncome[0]), share: pct(s.byIncome[0].incomeShare) })
              : undefined
          }
          isLoading={isLoading}
          isFetching={isFetching}
          isEmpty={isEmpty}
          emptyIcon='lucide:map-pin'
          skeletonHeight={300}
          actions={
            <ToggleButtonGroup
              size='sm'
              selectionMode='single'
              disallowEmptySelection
              selectedKeys={new Set([metric])}
              onSelectionChange={k => setMetric([...k][0] as Metric)}
              aria-label={t('analytics.areas.rankBy')}
            >
              <ToggleButton id='patients'>{t('analytics.areas.byPatients')}</ToggleButton>
              <ToggleButton id='income'>{t('analytics.areas.byIncome')}</ToggleButton>
            </ToggleButtonGroup>
          }
        >
          <BarList rows={bars} color={colors.teal} labelWidth='8.5rem' ariaLabel={t('analytics.areas.chartPatients')} />
          <p className='mt-4 text-xs text-muted'>{metric === 'patients' ? t('analytics.areas.patientsNote') : t('analytics.areas.incomeNote')}</p>
        </VizCard>

        {/* If you were to move */}
        <section className='flex flex-col rounded-2xl border border-amber/35 bg-amber-soft/50 p-5'>
          <div className='flex items-start gap-3'>
            <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber text-white'>
              <Icon icon='lucide:signpost' fontSize={18} />
            </span>
            <div>
              <h3 className='text-base font-medium leading-snug'>{t('analytics.areas.move.title')}</h3>
              <p className='mt-1 text-sm text-muted'>{t('analytics.areas.move.subtitle')}</p>
            </div>
          </div>

          <div className='mt-4 flex-1'>
            {isLoading ? (
              <div className='flex flex-col gap-3'>
                {[0, 1, 2].map(i => (
                  <Skeleton key={i} className='h-16 rounded-xl' />
                ))}
              </div>
            ) : !s || !s.candidates.length ? (
              <EmptyState compact icon='lucide:signpost' title={t('analytics.areas.move.empty')} />
            ) : (
              <ol className={cn('flex flex-col gap-2.5 transition-opacity', isFetching && 'opacity-60')}>
                {s.candidates.slice(0, 3).map((a, i) => (
                  <li key={a.key} className='rounded-xl border border-border bg-surface p-3.5'>
                    <div className='flex items-center gap-3'>
                      <span
                        className={cn(
                          'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular',
                          i === 0 ? 'bg-accent text-accent-foreground' : 'bg-foreground/6 text-foreground'
                        )}
                      >
                        {i + 1}
                      </span>
                      <span className='min-w-0 flex-1 truncate font-medium'>{name(a)}</span>
                      <span className='text-end'>
                        <span className='text-lg font-semibold tabular'>{Math.round(a.score ?? 0)}</span>
                        <span className='ms-1 text-xs text-muted'>{t('analytics.areas.move.points')}</span>
                      </span>
                    </div>
                    <div className='mt-2 h-2 w-full' aria-hidden>
                      <div
                        className='h-full rounded-e-[4px]'
                        style={{ width: `${((a.score ?? 0) / (s.candidates[0].score || 1)) * 100}%`, background: i === 0 ? colors.teal : colors.context }}
                      />
                    </div>
                    <p className='mt-2 text-xs text-muted'>
                      {t('analytics.areas.move.detail', {
                        patients: pct(a.patientShare),
                        income: pct(a.incomeShare),
                        recent: pct(a.recentShare)
                      })}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className='mt-4 flex flex-col gap-2 border-t border-amber/25 pt-3 text-xs leading-relaxed text-muted'>
            <p className='flex gap-2'>
              <Icon icon='lucide:calculator' fontSize={14} className='mt-0.5 shrink-0' />
              <span>{t('analytics.areas.move.how')}</span>
            </p>
            <p className='flex gap-2'>
              <Icon icon='lucide:info' fontSize={14} className='mt-0.5 shrink-0' />
              <span>
                {t('analytics.areas.move.disclaimer')}{' '}
                {s && s.unrecordedShare > 0 ? t('analytics.areas.move.unrecorded', { pct: pct(s.unrecordedShare) }) : t('analytics.areas.move.recordedOnly')}
              </span>
            </p>
          </div>
        </section>
      </div>

      {/* Every area, every metric */}
      <VizCard
        title={t('analytics.areas.tableTitle')}
        takeaway={t('analytics.areas.tableHint')}
        isLoading={isLoading}
        isEmpty={isEmpty}
        skeletonHeight={260}
        className='border-0 bg-transparent p-0 shadow-none'
      >
        <DataTable
          aria-label={t('analytics.areas.tableTitle')}
          rows={s?.rows ?? []}
          getRowKey={a => a.key}
          columns={columns}
          searchable={false}
          columnToggle={false}
          hideCount
          pageSize={50}
          defaultSort={{ column: 'patients', direction: 'descending' }}
        />
      </VizCard>
    </Section>
  )
}

function Growth({ a }: { a: AreaView }) {
  const { t } = useTranslation()
  const title = t('analytics.areas.growthDetail', { last3: a.last3, prev3: a.prev3 })
  if (a.last3 === 0 && a.prev3 === 0) return <span className='text-muted' title={title}>—</span>
  if (a.growth == null)
    return (
      <span title={title} className='inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success'>
        <Icon icon='lucide:sparkles' fontSize={12} />
        {t('analytics.areas.newArea', { count: a.last3 })}
      </span>
    )
  const up = a.growth > 0
  const flat = a.growth === 0
  return (
    <span
      title={title}
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        flat ? 'bg-foreground/5 text-muted' : up ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
      )}
    >
      <Icon icon={flat ? 'lucide:minus' : up ? 'lucide:trending-up' : 'lucide:trending-down'} fontSize={12} />
      <bdi dir='ltr' className='tabular'>
        {up ? '+' : ''}
        {Math.round(a.growth * 100)}%
      </bdi>
    </span>
  )
}

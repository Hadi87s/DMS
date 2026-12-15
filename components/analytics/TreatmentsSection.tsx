'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ToggleButton, ToggleButtonGroup } from '@/components/ui'
import { useCurrency } from '@/lib/api/lookups'
import { money } from '@/lib/format'
import { ltr, pct } from '@/components/analytics/bidi'
import type { AnalyticsResponse } from '@/lib/api/analytics'
import Section from './Section'
import VizCard from './VizCard'
import BarList from './BarList'
import { StatTile } from './StatTile'
import { useVizColors } from './vizColors'

const TOP = 8
type By = 'count' | 'value'

export default function TreatmentsSection({ data, isLoading, isFetching }: { data?: AnalyticsResponse; isLoading: boolean; isFetching: boolean }) {
  const { t } = useTranslation()
  const currency = useCurrency()
  const colors = useVizColors()
  const [by, setBy] = useState<By>('count')
  const tr = data?.treatments
  const fmt = (v: number) => <bdi dir='ltr'>{money(v, currency)}</bdi>
  const procs = [...(tr?.procedures ?? [])].sort((a, b) => (by === 'count' ? b.count - a.count || b.value - a.value : b.value - a.value))
  const top = procs.slice(0, TOP)
  const rest = procs.length - top.length
  const lead = top[0]

  return (
    <Section id='treatments' icon='lucide:stethoscope' title={t('analytics.treatments.title')} subtitle={t('analytics.treatments.subtitle')}>
      <div className='grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4'>
        <StatTile icon='lucide:clipboard-check' isLoading={isLoading} label={t('analytics.treatments.count')} value={tr?.count ?? 0} />
        <StatTile icon='lucide:calendar-check' isLoading={isLoading} label={t('analytics.treatments.visits')} value={tr?.visits ?? 0} hint={t('analytics.treatments.visitsHint')} />
        <StatTile icon='lucide:coins' isLoading={isLoading} label={t('analytics.treatments.avgPerVisit')} value={fmt(Math.round(tr?.avgPerVisit ?? 0))} hint={t('analytics.treatments.avgHint')} />
        <StatTile icon='lucide:receipt-text' isLoading={isLoading} label={t('analytics.treatments.billed')} value={fmt(tr?.billed ?? 0)} />
      </div>

      <VizCard
        title={by === 'count' ? t('analytics.treatments.topByCount') : t('analytics.treatments.topByValue')}
        takeaway={
          lead && tr
            ? by === 'count'
              ? t('analytics.treatments.countTakeaway', { name: lead.name, count: lead.count })
              : t('analytics.treatments.valueTakeaway', { name: lead.name, value: ltr(money(lead.value, currency)), pct: pct(tr.billed ? lead.value / tr.billed : 0) })
            : undefined
        }
        isLoading={isLoading}
        isFetching={isFetching}
        isEmpty={!procs.length}
        emptyIcon='lucide:stethoscope'
        skeletonHeight={260}
        actions={
          <ToggleButtonGroup
            size='sm'
            selectionMode='single'
            disallowEmptySelection
            selectedKeys={new Set([by])}
            onSelectionChange={k => setBy([...k][0] as By)}
            aria-label={t('analytics.treatments.rankBy')}
          >
            <ToggleButton id='count'>{t('analytics.treatments.byCount')}</ToggleButton>
            <ToggleButton id='value'>{t('analytics.treatments.byValue')}</ToggleButton>
          </ToggleButtonGroup>
        }
      >
        <BarList
          color={colors.teal}
          labelWidth='13rem'
          ariaLabel={t('analytics.treatments.topByCount')}
          rows={top.map(p => ({
            key: p.name,
            label: p.name,
            value: by === 'count' ? p.count : p.value,
            display: by === 'count' ? p.count : fmt(p.value),
            detail: t('analytics.treatments.procDetail', { name: p.name, count: p.count, value: money(p.value, currency) })
          }))}
        />
        {rest > 0 && <p className='mt-3 text-xs text-muted'>{t('analytics.treatments.more', { count: rest })}</p>}
      </VizCard>
    </Section>
  )
}

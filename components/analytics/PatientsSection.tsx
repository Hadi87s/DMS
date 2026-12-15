'use client'

import { useTranslation } from 'react-i18next'
import useLanguage from '@/core/hooks/useLanguage'
import { monthLabel } from '@/lib/format'
import { pct } from '@/components/analytics/bidi'
import type { AnalyticsResponse } from '@/lib/api/analytics'
import Section from './Section'
import VizCard from './VizCard'
import BarList from './BarList'
import ColumnChart from './ColumnChart'
import SegmentedBar from './SegmentedBar'
import { useVizColors } from './vizColors'

const INK = '#1D1B16'

export default function PatientsSection({ data, isLoading, isFetching }: { data?: AnalyticsResponse; isLoading: boolean; isFetching: boolean }) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const colors = useVizColors()
  const dark = colors.dark
  const p = data?.patients
  const seen = p?.seen ?? 0

  /* New patients per month */
  const months = p?.newByMonth ?? []
  const newTotal = months.reduce((s, x) => s + x.count, 0)
  const busiest = [...months].sort((a, b) => b.count - a.count)[0]
  const avg = months.length ? newTotal / months.length : 0
  const last = months[months.length - 1]

  /* Gender (women amber, men teal — as on the patient avatars; unknown gray) */
  const g = (k: string | null) => p?.gender.find(x => x.gender === k)?.count ?? 0
  const women = g('female')
  const genderKnown = women + g('male')

  /* Ages in their natural order */
  const ages = p?.ages ?? []
  const agesKnown = ages.filter(a => a.group !== 'unknown').reduce((s, a) => s + a.count, 0)
  const topAge = ages.filter(a => a.group !== 'unknown').sort((a, b) => b.count - a.count)[0]
  const ageLabel = (grp: string) =>
    grp === 'unknown' ? t('analytics.patients.ageUnknown') : grp === '60+' ? t('analytics.patients.ageOver60') : t('analytics.patients.ageGroup', { group: grp })

  /* How they heard about the clinic */
  const referral = p?.referral ?? []
  const refKnown = referral.filter(r => r.source).reduce((s, r) => s + r.count, 0)
  const refLabel = (src: string | null) => (src ? t(`patients.referral.${src}`) : t('analytics.areas.notRecorded'))
  const topRef = referral.find(r => r.source)

  return (
    <Section id='patients' icon='lucide:users-round' title={t('analytics.patients.title')} subtitle={t('analytics.patients.subtitle', { count: seen })}>
      <div className='grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'>
        <VizCard
          title={t('analytics.patients.newTitle')}
          takeaway={
            busiest && newTotal
              ? t('analytics.patients.newTakeaway', {
                  count: newTotal,
                  avg: avg.toFixed(avg < 10 ? 1 : 0),
                  month: monthLabel(busiest.month, language),
                  best: busiest.count
                })
              : undefined
          }
          isLoading={isLoading}
          isFetching={isFetching}
          isEmpty={!newTotal}
          emptyIcon='lucide:user-round-plus'
          table={{
            head: [t('analytics.money.month'), t('analytics.patients.newPatients')],
            numeric: [1],
            rows: months.map(x => [monthLabel(x.month, language), x.count])
          }}
        >
          <ColumnChart
            color={colors.teal}
            ariaLabel={t('analytics.patients.newTitle')}
            labelKeys={[busiest?.month, last?.month].filter(Boolean) as string[]}
            labelEvery={months.length > 18 ? 3 : months.length > 12 ? 2 : 1}
            columns={months.map(x => ({
              key: x.month,
              label: monthLabel(x.month, language),
              value: x.count,
              display: x.count,
              detail: t('analytics.patients.newDetail', { month: monthLabel(x.month, language), count: x.count })
            }))}
          />
        </VizCard>

        <VizCard
          title={t('analytics.patients.genderTitle')}
          takeaway={genderKnown ? t('analytics.patients.genderTakeaway', { pct: pct(women / genderKnown) }) : undefined}
          isLoading={isLoading}
          isFetching={isFetching}
          isEmpty={!seen}
          emptyIcon='lucide:users-round'
          skeletonHeight={80}
        >
          <SegmentedBar
            ariaLabel={t('analytics.patients.genderTitle')}
            segments={[
              { key: 'female', label: t('common.gender.female'), labelText: t('common.gender.female'), value: women, color: colors.amber, ink: INK },
              { key: 'male', label: t('common.gender.male'), labelText: t('common.gender.male'), value: g('male'), color: colors.teal, ink: dark ? INK : '#FFFFFF' },
              { key: 'none', label: t('analytics.areas.notRecorded'), labelText: t('analytics.areas.notRecorded'), value: g(null), color: colors.context, ink: dark ? '#F2F0EA' : INK }
            ]}
          />
        </VizCard>
      </div>

      <div className='grid gap-4 lg:grid-cols-2'>
        <VizCard
          title={t('analytics.patients.agesTitle')}
          takeaway={topAge && agesKnown ? t('analytics.patients.agesTakeaway', { group: ageLabel(topAge.group), pct: pct(topAge.count / agesKnown) }) : undefined}
          isLoading={isLoading}
          isFetching={isFetching}
          isEmpty={!seen}
          emptyIcon='lucide:cake'
        >
          <BarList
            color={colors.teal}
            labelWidth='9rem'
            ariaLabel={t('analytics.patients.agesTitle')}
            rows={ages.map(a => ({
              key: a.group,
              label: ageLabel(a.group),
              value: a.count,
              display: a.count,
              color: a.group === 'unknown' ? colors.context : undefined,
              detail: `${ageLabel(a.group)}: ${a.count} (${pct(seen ? a.count / seen : 0)})`
            }))}
          />
        </VizCard>

        <VizCard
          title={t('analytics.patients.referralTitle')}
          takeaway={topRef && refKnown ? t('analytics.patients.referralTakeaway', { source: refLabel(topRef.source), pct: pct(topRef.count / refKnown) }) : undefined}
          isLoading={isLoading}
          isFetching={isFetching}
          isEmpty={!seen}
          emptyIcon='lucide:megaphone'
        >
          <BarList
            color={colors.teal}
            labelWidth='9.5rem'
            ariaLabel={t('analytics.patients.referralTitle')}
            rows={[...referral.filter(r => r.source), ...referral.filter(r => !r.source)].map(r => ({
              key: r.source ?? 'none',
              label: refLabel(r.source),
              value: r.count,
              display: r.count,
              color: r.source ? undefined : colors.context,
              detail: `${refLabel(r.source)}: ${r.count} (${pct(seen ? r.count / seen : 0)})`
            }))}
          />
        </VizCard>
      </div>
    </Section>
  )
}

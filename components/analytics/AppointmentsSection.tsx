'use client'

import { useTranslation } from 'react-i18next'
import useLanguage from '@/core/hooks/useLanguage'
import { pct } from '@/components/analytics/bidi'
import type { AnalyticsResponse } from '@/lib/api/analytics'
import Section from './Section'
import VizCard from './VizCard'
import ColumnChart from './ColumnChart'
import { StatTile } from './StatTile'
import { useVizColors } from './vizColors'

/** Week as the clinic lives it: Saturday first (ISO day numbers). */
const WEEK = [6, 7, 1, 2, 3, 4, 5]

const intlLocale = (lang: string) => (lang === 'ar' ? 'ar-PS-u-nu-latn' : 'en-GB')
/** 2024-01-01 was a Monday, so ISO day d is 2024-01-0d. */
const dayName = (iso: number, lang: string, width: 'short' | 'long') =>
  new Intl.DateTimeFormat(intlLocale(lang), { weekday: width }).format(new Date(2024, 0, iso))
const hourName = (h: number, lang: string) =>
  new Intl.DateTimeFormat(lang === 'ar' ? intlLocale(lang) : 'en-US', { hour: 'numeric' }).format(new Date(2024, 0, 1, h))

export default function AppointmentsSection({ data, isLoading, isFetching }: { data?: AnalyticsResponse; isLoading: boolean; isFetching: boolean }) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const colors = useVizColors()
  const a = data?.appointments
  const total = a?.total ?? 0

  const days = WEEK.map(d => ({ dow: d, count: a?.byWeekday.find(x => x.dow === d)?.count ?? 0 }))
  const busyDay = [...days].sort((x, y) => y.count - x.count)[0]
  const dayTotal = days.reduce((s, d) => s + d.count, 0)

  const hoursPresent = (a?.byHour ?? []).map(h => h.hour)
  const lo = hoursPresent.length ? Math.min(8, ...hoursPresent) : 8
  const hi = hoursPresent.length ? Math.max(18, ...hoursPresent) : 18
  const hours = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map(h => ({ hour: h, count: a?.byHour.find(x => x.hour === h)?.count ?? 0 }))
  const busyHour = [...hours].sort((x, y) => y.count - x.count)[0]

  return (
    <Section id='appointments' icon='lucide:calendar-days' title={t('analytics.appointments.title')} subtitle={t('analytics.appointments.subtitle')}>
      <div className='grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4'>
        <StatTile icon='lucide:calendar-days' isLoading={isLoading} label={t('analytics.appointments.total')} value={total} />
        <StatTile
          icon='lucide:calendar-check'
          isLoading={isLoading}
          label={t('analytics.appointments.completed')}
          value={a?.byStatus.done ?? 0}
          hint={a ? t('analytics.appointments.upcoming', { count: a.byStatus.scheduled + a.byStatus.confirmed }) : undefined}
        />
        <StatTile
          icon='lucide:user-x'
          tone={a?.noShowRate && a.noShowRate >= 0.15 ? 'danger' : 'accent'}
          isLoading={isLoading}
          label={t('analytics.appointments.noShowRate')}
          value={a?.noShowRate == null ? <span className='text-muted'>—</span> : <bdi dir='ltr'>{pct(a.noShowRate)}</bdi>}
          hint={a ? t('analytics.appointments.noShows', { count: a.byStatus.no_show }) : undefined}
        />
        <StatTile
          icon='lucide:calendar-x'
          tone='amber'
          isLoading={isLoading}
          label={t('analytics.appointments.cancelled')}
          value={a?.byStatus.cancelled ?? 0}
          hint={a?.cancelRate != null ? t('analytics.appointments.cancelRate', { pct: pct(a.cancelRate) }) : undefined}
        />
      </div>

      <div className='grid gap-4 lg:grid-cols-2'>
        <VizCard
          title={t('analytics.appointments.byDay')}
          takeaway={busyDay?.count ? t('analytics.appointments.byDayTakeaway', { day: dayName(busyDay.dow, language, 'long'), count: busyDay.count, pct: pct(busyDay.count / dayTotal) }) : undefined}
          isLoading={isLoading}
          isFetching={isFetching}
          isEmpty={!dayTotal}
          emptyIcon='lucide:calendar-days'
          table={{
            head: [t('analytics.appointments.day'), t('analytics.appointments.count')],
            numeric: [1],
            rows: days.map(d => [dayName(d.dow, language, 'long'), d.count])
          }}
        >
          <ColumnChart
            color={colors.teal}
            context={colors.context}
            emphasis='max'
            height={140}
            ariaLabel={t('analytics.appointments.byDay')}
            columns={days.map(d => ({
              key: d.dow,
              label: dayName(d.dow, language, 'short'),
              value: d.count,
              display: d.count,
              detail: t('analytics.appointments.detail', { label: dayName(d.dow, language, 'long'), count: d.count })
            }))}
          />
        </VizCard>
        <VizCard
          title={t('analytics.appointments.byHour')}
          takeaway={busyHour?.count ? t('analytics.appointments.byHourTakeaway', { hour: hourName(busyHour.hour, language), count: busyHour.count }) : undefined}
          isLoading={isLoading}
          isFetching={isFetching}
          isEmpty={!dayTotal}
          emptyIcon='lucide:clock'
          table={{
            head: [t('analytics.appointments.hour'), t('analytics.appointments.count')],
            numeric: [1],
            rows: hours.map(h => [hourName(h.hour, language), h.count])
          }}
        >
          <ColumnChart
            color={colors.teal}
            context={colors.context}
            emphasis='max'
            height={140}
            labelEvery={hours.length > 12 ? 2 : 1}
            ariaLabel={t('analytics.appointments.byHour')}
            columns={hours.map(h => ({
              key: h.hour,
              label: hourName(h.hour, language),
              value: h.count,
              display: h.count,
              detail: t('analytics.appointments.detail', { label: hourName(h.hour, language), count: h.count })
            }))}
          />
        </VizCard>
      </div>
    </Section>
  )
}

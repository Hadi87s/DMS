'use client'

import { useTranslation } from 'react-i18next'
import Icon from '@/components/icon/Icon'
import PageHeader from '@/components/kit/PageHeader'
import { ErrorMessage } from '@/components/ui'
import RangePicker, { useRange } from '@/components/analytics/RangePicker'
import AreasSection from '@/components/analytics/AreasSection'
import MoneySection from '@/components/analytics/MoneySection'
import PatientsSection from '@/components/analytics/PatientsSection'
import TreatmentsSection from '@/components/analytics/TreatmentsSection'
import AppointmentsSection from '@/components/analytics/AppointmentsSection'
import { useAnalytics } from '@/lib/api/analytics'
import { errorMessage } from '@/lib/api'
import { fmtDate, monthLabel } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'

const SECTIONS = [
  { id: 'areas', icon: 'lucide:map-pinned' },
  { id: 'money', icon: 'lucide:wallet' },
  { id: 'patients', icon: 'lucide:users-round' },
  { id: 'treatments', icon: 'lucide:stethoscope' },
  { id: 'appointments', icon: 'lucide:calendar-days' }
] as const

export default function AnalyticsPage() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { state, setState, range } = useRange('last12Months')
  const q = useAnalytics(range)
  const props = { data: q.data, isLoading: q.isLoading, isFetching: q.isFetching && !q.isLoading }

  const r = q.data?.range
  const period = r
    ? r.from
      ? `${fmtDate(r.from, language)} – ${fmtDate(r.to, language)}`
      : t('analytics.sinceStart', { month: monthLabel(r.firstMonth, language) })
    : null

  return (
    <div className='mx-auto max-w-7xl'>
      <PageHeader
        title={t('analytics.title')}
        subtitle={period ? t('analytics.subtitle', { period }) : t('analytics.subtitleLoading')}
        actions={
          <RangePicker
            value={state}
            onChange={setState}
            presets={['last12Months', 'thisMonth', 'lastMonth', 'last3Months', 'last6Months', 'thisYear', 'allTime', 'custom']}
          />
        }
      />

      <nav aria-label={t('analytics.sectionsNav')} className='-mt-2 mb-8 flex gap-2 overflow-x-auto pb-1'>
        {SECTIONS.map(s => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className='inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-sm text-muted transition-colors hover:border-accent/40 hover:text-foreground'
          >
            <Icon icon={s.icon} fontSize={15} />
            {t(`analytics.nav.${s.id}`)}
          </a>
        ))}
      </nav>

      {q.isError && !q.data ? (
        <ErrorMessage message={errorMessage(q.error, t)} />
      ) : (
        <div className='flex flex-col gap-12'>
          <AreasSection {...props} />
          <MoneySection {...props} />
          <PatientsSection {...props} />
          <TreatmentsSection {...props} />
          <AppointmentsSection {...props} />
        </div>
      )}
    </div>
  )
}

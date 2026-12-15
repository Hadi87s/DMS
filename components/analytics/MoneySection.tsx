'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import Money from '@/components/kit/Money'
import { CATEGORY_ICON, METHOD_ICON } from '@/components/expenses/categories'
import useLanguage from '@/core/hooks/useLanguage'
import { useCurrency } from '@/lib/api/lookups'
import { money, monthLabel } from '@/lib/format'
import { ltr, pct } from '@/components/analytics/bidi'
import type { AnalyticsResponse } from '@/lib/api/analytics'
import Section from './Section'
import VizCard from './VizCard'
import BarList from './BarList'
import MoneyChart, { MoneyLegend } from './MoneyChart'
import { StatTile } from './StatTile'
import { useVizColors } from './vizColors'

export default function MoneySection({ data, isLoading, isFetching }: { data?: AnalyticsResponse; isLoading: boolean; isFetching: boolean }) {
  const { t } = useTranslation()
  const { language, isRTL } = useLanguage()
  const currency = useCurrency()
  const colors = useVizColors()
  const m = data?.money
  const fmt = (v: number) => <bdi dir='ltr'>{money(v, currency)}</bdi>
  const names = { income: t('analytics.money.income'), expenses: t('analytics.money.expenses'), net: t('analytics.money.net') }
  const months = m?.months ?? []
  const hasMonths = months.some(x => x.income || x.expenses)
  const best = [...months].sort((a, b) => b.net - a.net)[0]
  const lossMonths = months.filter(x => x.net < 0).length

  return (
    <Section id='money' icon='lucide:wallet' title={t('analytics.money.title')} subtitle={t('analytics.money.subtitle')}>
      <div className='grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4'>
        <StatTile icon='lucide:banknote-arrow-down' isLoading={isLoading} label={names.income} value={fmt(m?.income ?? 0)} hint={t('analytics.money.incomeHint')} />
        <StatTile icon='lucide:banknote-arrow-up' tone='amber' isLoading={isLoading} label={names.expenses} value={fmt(m?.expenses ?? 0)} hint={t('analytics.money.expensesHint')} />
        <StatTile
          icon='lucide:piggy-bank'
          tone={m && m.net < 0 ? 'danger' : 'accent'}
          isLoading={isLoading}
          label={names.net}
          value={fmt(m?.net ?? 0)}
          hint={m && m.income > 0 ? t('analytics.money.margin', { pct: pct(m.net / m.income) }) : undefined}
        />
        <StatTile
          icon='lucide:receipt-text'
          isLoading={isLoading}
          label={t('analytics.money.billed')}
          value={fmt(m?.billed ?? 0)}
          hint={m && m.billed > 0 ? t('analytics.money.collected', { pct: pct(Math.min(m.income / m.billed, 9.99)) }) : undefined}
        />
      </div>

      <VizCard
        title={t('analytics.money.chartTitle')}
        takeaway={
          m && hasMonths
            ? [
                t('analytics.money.takeaway', { income: ltr(money(m.income, currency)), expenses: ltr(money(m.expenses, currency)), net: ltr(money(m.net, currency)) }),
                best && best.net > 0 ? t('analytics.money.bestMonth', { month: monthLabel(best.month, language), net: ltr(money(best.net, currency)) }) : '',
                lossMonths ? t('analytics.money.lossMonths', { count: lossMonths }) : ''
              ]
                .filter(Boolean)
                .join(' ')
            : undefined
        }
        isLoading={isLoading}
        isFetching={isFetching}
        isEmpty={!hasMonths}
        emptyIcon='lucide:chart-column'
        skeletonHeight={300}
        table={{
          head: [t('analytics.money.month'), names.income, names.expenses, names.net],
          numeric: [1, 2, 3],
          rows: months.map(x => [monthLabel(x.month, language), fmt(x.income), fmt(x.expenses), <Money key='n' value={x.net} tone={x.net < 0 ? 'out' : undefined} />])
        }}
      >
        <MoneyLegend names={names} colors={colors} />
        <MoneyChart
          labels={months.map(x => monthLabel(x.month, language))}
          income={months.map(x => x.income)}
          expenses={months.map(x => x.expenses)}
          net={months.map(x => x.net)}
          names={names}
          currency={currency}
          colors={colors}
          isRTL={isRTL}
        />
      </VizCard>

      <div className='grid gap-4 lg:grid-cols-2'>
        <VizCard
          title={t('analytics.money.byMethod')}
          takeaway={
            m?.byMethod[0] && m.income > 0
              ? t('analytics.money.byMethodTakeaway', { method: t(`analytics.methods.${m.byMethod[0].method}`), pct: pct(m.byMethod[0].total / m.income) })
              : undefined
          }
          isLoading={isLoading}
          isFetching={isFetching}
          isEmpty={!m?.byMethod.length}
          emptyIcon='lucide:banknote'
          skeletonHeight={140}
        >
          <BarList
            color={colors.teal}
            labelWidth='10.5rem'
            ariaLabel={t('analytics.money.byMethod')}
            rows={(m?.byMethod ?? []).map(x => ({
              key: x.method,
              label: t(`analytics.methods.${x.method}`),
              icon: METHOD_ICON[x.method],
              value: x.total,
              display: fmt(x.total),
              detail: `${t(`analytics.methods.${x.method}`)}: ${money(x.total, currency)} (${pct(m!.income ? x.total / m!.income : 0)}) · ${t('analytics.money.payments', { count: x.count })}`
            }))}
          />
        </VizCard>
        <VizCard
          title={t('analytics.money.byCategory')}
          takeaway={
            m?.byCategory[0] && m.expenses > 0
              ? t('analytics.money.byCategoryTakeaway', { category: t(`expenses.categories.${m.byCategory[0].category}`), pct: pct(m.byCategory[0].total / m.expenses) })
              : undefined
          }
          actions={
            <Link href='/expenses' className='text-sm text-accent hover:underline'>
              {t('analytics.money.openExpenses')}
            </Link>
          }
          isLoading={isLoading}
          isFetching={isFetching}
          isEmpty={!m?.byCategory.length}
          emptyIcon='lucide:receipt'
          emptyText={t('analytics.money.noExpenses')}
          skeletonHeight={200}
        >
          <BarList
            color={colors.amber}
            labelWidth='10.5rem'
            ariaLabel={t('analytics.money.byCategory')}
            rows={(m?.byCategory ?? []).map(x => ({
              key: x.category,
              label: t(`expenses.categories.${x.category}`),
              icon: CATEGORY_ICON[x.category],
              value: x.total,
              display: fmt(x.total),
              detail: `${t(`expenses.categories.${x.category}`)}: ${money(x.total, currency)} (${pct(m!.expenses ? x.total / m!.expenses : 0)})`
            }))}
          />
        </VizCard>
      </div>
    </Section>
  )
}

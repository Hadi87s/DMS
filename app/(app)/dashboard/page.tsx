'use client'

import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui'
import Money from '@/components/kit/Money'
import HydrationGate from '@/components/wrappers/HydrationGate'
import QuickActions from '@/components/dashboard/QuickActions'
import StatCard from '@/components/dashboard/StatCard'
import TodayAgenda from '@/components/dashboard/TodayAgenda'
import { OwingList, RecallList, RecentPayments } from '@/components/dashboard/Panels'
import { useAppointmentDialogs } from '@/components/appointments/useAppointmentDialogs'
import { isActive } from '@/components/appointments/utils'
import { useDashboard } from '@/lib/api/dashboard'
import { fmtDate, num, todayISO } from '@/lib/format'
import { useAuth } from '@/core/context/AuthContext'
import { useCan } from '@/core/hooks/useAbility'
import useLanguage from '@/core/hooks/useLanguage'

function greetingKey(h: number) {
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'
}

function Dashboard() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { user } = useAuth()
  const canFinance = useCan('read', 'Finance')

  // The browser's today; rolls over if the page stays open past midnight.
  const [today, setToday] = useState(() => todayISO())
  useEffect(() => {
    const id = setInterval(() => setToday(todayISO()), 60_000)
    return () => clearInterval(id)
  }, [])

  const dash = useDashboard(today)
  const d = dash.data
  const dialogs = useAppointmentDialogs()
  const name = (user?.name as string | undefined)?.trim()
  const remaining = d ? d.today.filter(a => isActive(a) && a.status !== 'done' && new Date(a.startsAt).getTime() + a.durationMin * 60_000 > Date.now()).length : 0

  return (
    <div className='mx-auto flex max-w-7xl flex-col gap-6'>
      {/* Greeting */}
      <header className='flex flex-col gap-4'>
        <div>
          <div className='mb-1 text-xs font-medium uppercase tracking-wider text-amber'>
            {fmtDate(today, language, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
          <h1 className='text-3xl font-medium leading-tight text-foreground md:text-[34px]'>
            {name ? t(`dashboard.greeting.${greetingKey(new Date().getHours())}`, { name }) : t(`dashboard.greeting.${greetingKey(new Date().getHours())}Plain`)}
          </h1>
          <p className='mt-1.5 text-sm text-muted'>
            {d ? (d.counts.appointmentsToday ? remaining ? t('dashboard.summary', { count: d.counts.appointmentsToday, remaining }) : t('dashboard.summaryDone', { count: d.counts.appointmentsToday }) : t('dashboard.summaryNone')) : ' '}
          </p>
        </div>
        <QuickActions />
      </header>

      {/* Today + clinic at a glance */}
      <div className='grid gap-4 lg:grid-cols-3'>
        <div className='lg:col-span-2'>
          <TodayAgenda
            date={today}
            appointments={d?.today ?? []}
            isLoading={dash.isLoading}
            onOpen={dialogs.openDetails}
            onEdit={dialogs.openEdit}
            onBook={() => dialogs.openNew({ date: today })}
          />
        </div>
        <div className='flex flex-col gap-4'>
          <div className='grid grid-cols-2 gap-3'>
            {d ? (
              <>
                <StatCard icon='lucide:calendar-days' label={t('dashboard.kpi.today')} value={num(d.counts.appointmentsToday)} href='/appointments' />
                <StatCard icon='lucide:calendar-range' label={t('dashboard.kpi.week')} value={num(d.counts.appointmentsWeek)} href='/appointments?view=week' />
                <StatCard icon='lucide:users-round' label={t('dashboard.kpi.patients')} value={num(d.counts.patients)} href='/patients' />
                <StatCard icon='lucide:user-round-plus' tone='amber' label={t('dashboard.kpi.newThisMonth')} value={num(d.counts.newThisMonth)} />
              </>
            ) : (
              [0, 1, 2, 3].map(i => <Skeleton key={i} className='h-[106px] rounded-2xl' />)
            )}
          </div>
          {d ? <RecentPayments items={d.recentPayments} /> : <Skeleton className='h-72 rounded-2xl' />}
        </div>
      </div>

      {/* Money (doctor only) */}
      {canFinance && (
        <section className='flex flex-col gap-3'>
          <h2 className='text-xl font-medium'>{t('dashboard.money.title')}</h2>
          <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
            {d?.money ? (
              <>
                <StatCard icon='lucide:banknote-arrow-down' tone='success' label={t('dashboard.kpi.receivedToday')} value={<Money value={d.money.receivedToday} />} href='/payments' />
                <StatCard
                  icon='lucide:wallet'
                  tone='success'
                  label={t('dashboard.kpi.receivedMonth')}
                  value={<Money value={d.money.receivedMonth} />}
                  hint={
                    <>
                      {t('dashboard.kpi.expensesMonth')} <Money value={d.money.expensesMonth} />
                    </>
                  }
                  href='/payments'
                />
                <StatCard
                  icon='lucide:scale'
                  tone={d.money.netMonth < 0 ? 'danger' : 'accent'}
                  label={t('dashboard.kpi.netMonth')}
                  value={<Money value={d.money.netMonth} className={d.money.netMonth < 0 ? 'text-danger' : ''} />}
                  hint={t('dashboard.kpi.netHint')}
                  href='/analytics'
                />
                <StatCard
                  icon='lucide:hand-coins'
                  tone='danger'
                  label={t('dashboard.kpi.outstanding')}
                  value={<Money value={d.money.outstanding} />}
                  hint={t('dashboard.kpi.owingHint', { count: d.money.owingCount })}
                  href='/patients'
                />
              </>
            ) : (
              [0, 1, 2, 3].map(i => <Skeleton key={i} className='h-[120px] rounded-2xl' />)
            )}
          </div>
        </section>
      )}

      {/* Follow-ups: who owes (doctor) and who is due for a check-up */}
      {d && (
        <div className='grid items-start gap-4 lg:grid-cols-2'>
          <div className={canFinance && d.topOwing ? '' : 'lg:col-span-2'}>
            <RecallList items={d.recall} total={d.recallTotal} wide={!(canFinance && d.topOwing)} />
          </div>
          {canFinance && d.topOwing && <OwingList items={d.topOwing} total={d.money?.owingCount ?? d.topOwing.length} />}
        </div>
      )}

      {dialogs.dialogs}
    </div>
  )
}

/** Dates and greetings depend on the browser's clock, so render after hydration. */
export default function DashboardPage() {
  return (
    <HydrationGate
      fallback={
        <div className='mx-auto flex max-w-7xl flex-col gap-6'>
          <Skeleton className='h-24 w-80 rounded-xl' />
          <Skeleton className='h-96 rounded-2xl' />
        </div>
      }
    >
      <Dashboard />
    </HydrationGate>
  )
}

'use client'

import { Suspense, useEffect, useMemo, useRef } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { Button, Card, Input, Skeleton, TextField, ToggleButton, ToggleButtonGroup } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import PageHeader from '@/components/kit/PageHeader'
import HydrationGate from '@/components/wrappers/HydrationGate'
import { useNewParam } from '@/components/kit/useNewParam'
import TimeGrid from '@/components/appointments/TimeGrid'
import { DayList, WeekList } from '@/components/appointments/AgendaList'
import { useAppointmentDialogs } from '@/components/appointments/useAppointmentDialogs'
import { GRID_START, dayRange, isActive, isFriday, minutesOf, shiftDate, weekStartOf } from '@/components/appointments/utils'
import { useAppointments } from '@/lib/api/appointments'
import { fmtDate, parseDate, todayISO } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import { cn } from '@/lib/utils'

type View = 'day' | 'week'
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function AppointmentsPage() {
  const { t } = useTranslation()
  const { language, isRTL } = useLanguage()
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [newOpen, setNewOpen] = useNewParam()

  const today = todayISO()
  const date = DATE_RE.test(params.get('date') ?? '') ? (params.get('date') as string) : today
  const view: View = params.get('view') === 'week' ? 'week' : 'day'

  const go = (next: { date?: string; view?: View }) => {
    const sp = new URLSearchParams(params.toString())
    const d = next.date ?? date
    const v = next.view ?? view
    if (d === today) sp.delete('date')
    else sp.set('date', d)
    if (v === 'day') sp.delete('view')
    else sp.set('view', v)
    router.replace(sp.size ? `${pathname}?${sp}` : pathname, { scroll: false })
  }

  const start = view === 'week' ? weekStartOf(date) : date
  const days = useMemo(
    () => (view === 'week' ? Array.from({ length: 7 }, (_, i) => shiftDate(start, i)) : [date]),
    [view, start, date]
  )
  const [from, to] = dayRange(start, days.length)
  const appts = useAppointments(from, to)
  const list = appts.data ?? []

  const dialogs = useAppointmentDialogs({ onSaved: d => d !== date && view === 'day' && go({ date: d }) })

  // "New" from the top bar (?new=1) opens the booking form for the day being viewed.
  useEffect(() => {
    if (newOpen) {
      dialogs.openNew({ date: view === 'day' ? date : today })
      setNewOpen(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newOpen])

  // Scroll the timeline to "now" (today) or to the first appointment, once per day/week shown.
  const scroller = useRef<HTMLDivElement>(null)
  const scrolledFor = useRef('')
  useEffect(() => {
    const key = `${view}:${start}`
    if (!appts.data || appts.isPlaceholderData || scrolledFor.current === key || !scroller.current) return
    scrolledFor.current = key
    const earliest = Math.min(...appts.data.map(a => minutesOf(new Date(a.startsAt))), 24 * 60)
    const startH = Math.min(GRID_START, Math.floor(earliest / 60))
    const target = days.includes(today) ? minutesOf(new Date()) - 60 : earliest - 30
    const hourPx = view === 'week' ? 56 : 72
    scroller.current.scrollTo({ top: Math.max(0, ((target - startH * 60) / 60) * hourPx), behavior: 'smooth' })
  }, [appts.data, appts.isPlaceholderData, view, start, days, today])

  const step = view === 'week' ? 7 : 1
  const active = list.filter(isActive).length
  const title =
    view === 'day'
      ? fmtDate(date, language, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
      : `${fmtDate(days[0], language, { day: 'numeric', month: 'short' })} – ${fmtDate(days[6], language, { day: 'numeric', month: 'short', year: 'numeric' })}`

  return (
    <div className='mx-auto max-w-7xl'>
      <PageHeader
        kicker={t('appointments.title')}
        title={date === today && view === 'day' ? t('common.today') : title}
        subtitle={
          <>
            {date === today && view === 'day' ? `${title} · ` : ''}
            {appts.isLoading
              ? t('common.loading')
              : view === 'day' && isFriday(date) && !list.length
                ? t('appointments.dayOff')
                : t('appointments.count', { count: active })}
          </>
        }
        actions={
          <Button
            variant='primary'
            onPress={() => dialogs.openNew({ date: view === 'day' ? date : today })}
            className='gap-1.5'
          >
            <Icon icon='lucide:calendar-plus' fontSize={17} />
            {t('appointments.book')}
          </Button>
        }
      />

      {/* Toolbar */}
      <div className='mb-4 flex flex-wrap items-center gap-2'>
        <div className='flex items-center gap-1'>
          <Button
            isIconOnly
            variant='secondary'
            aria-label={t('appointments.prev')}
            onPress={() => go({ date: shiftDate(date, -step) })}
            className='min-h-10 min-w-10'
          >
            <Icon icon={isRTL ? 'lucide:chevron-right' : 'lucide:chevron-left'} fontSize={18} />
          </Button>
          <Button
            variant='secondary'
            onPress={() => go({ date: today })}
            isDisabled={days.includes(today)}
            className='min-h-10'
          >
            {t('common.today')}
          </Button>
          <Button
            isIconOnly
            variant='secondary'
            aria-label={t('appointments.next')}
            onPress={() => go({ date: shiftDate(date, step) })}
            className='min-h-10 min-w-10'
          >
            <Icon icon={isRTL ? 'lucide:chevron-left' : 'lucide:chevron-right'} fontSize={18} />
          </Button>
        </div>
        <TextField
          aria-label={t('appointments.pickDate')}
          type='date'
          value={date}
          onChange={v => DATE_RE.test(v) && go({ date: v })}
          className='w-40'
        >
          <Input className='min-h-10' />
        </TextField>
        <ToggleButtonGroup
          selectionMode='single'
          disallowEmptySelection
          selectedKeys={new Set([view])}
          onSelectionChange={k => go({ view: [...k][0] as View })}
          className='ms-auto'
        >
          <ToggleButton id='day' className='min-h-10 gap-1.5'>
            <Icon icon='lucide:calendar-days' fontSize={15} />
            {t('appointments.views.day')}
          </ToggleButton>
          <ToggleButton id='week' className='min-h-10 gap-1.5'>
            <Icon icon='lucide:calendar-range' fontSize={15} />
            {t('appointments.views.week')}
          </ToggleButton>
        </ToggleButtonGroup>
      </div>

      {appts.isLoading ? (
        <Skeleton className='h-[560px] rounded-2xl' />
      ) : (
        <>
          {/* Phones: simple lists */}
          <div className='md:hidden'>
            {view === 'day' ? (
              <Card className='p-1.5'>
                <DayList
                  date={date}
                  appointments={list}
                  onOpen={dialogs.openDetails}
                  onEdit={dialogs.openEdit}
                  onBook={() => dialogs.openNew({ date })}
                />
              </Card>
            ) : (
              <WeekList
                days={days}
                appointments={list}
                onOpen={dialogs.openDetails}
                onEdit={dialogs.openEdit}
                onDay={d => go({ date: d, view: 'day' })}
              />
            )}
          </div>

          {/* Wider screens: timeline */}
          <Card
            className={cn(
              'hidden overflow-hidden p-0 md:flex',
              appts.isPlaceholderData && 'opacity-70 transition-opacity'
            )}
          >
            <div ref={scroller} className='max-h-[calc(100dvh-260px)] min-h-[420px] overflow-y-auto pe-3'>
              {view === 'week' && (
                <div className='sticky top-0 z-30 flex border-b border-border bg-surface'>
                  <div className='w-12 shrink-0 sm:w-14' />
                  {days.map(d => {
                    const n = list.filter(a => isActive(a) && todayISO(new Date(a.startsAt)) === d).length
                    return (
                      <button
                        key={d}
                        type='button'
                        onClick={() => go({ date: d, view: 'day' })}
                        className={cn(
                          'flex flex-1 flex-col items-center gap-0.5 border-s border-border py-2.5 hover:bg-surface-secondary/60',
                          isFriday(d) && 'text-muted'
                        )}
                      >
                        <span className='text-xs text-muted'>{fmtDate(d, language, { weekday: 'short' })}</span>
                        <span
                          className={cn(
                            'tabular flex h-8 w-8 items-center justify-center rounded-full text-base font-medium',
                            d === today ? 'bg-accent text-accent-foreground' : 'text-foreground'
                          )}
                        >
                          {parseDate(d).getDate()}
                        </span>
                        <span className='text-[11px] text-muted'>
                          {isFriday(d) ? t('appointments.dayOff') : n ? t('appointments.count', { count: n }) : '—'}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
              <div className='py-3'>
                <TimeGrid
                  days={days}
                  appointments={list}
                  hourHeight={view === 'week' ? 56 : 72}
                  compact={view === 'week'}
                  onSlot={(d, time) => dialogs.openNew({ date: d, time })}
                  onOpen={dialogs.openDetails}
                />
              </div>
            </div>
          </Card>
          {view === 'day' && !list.length && (
            <p className='mt-3 hidden text-center text-sm text-muted md:block'>
              {isFriday(date) ? t('appointments.dayOff') : t('appointments.emptyDay')} ·{' '}
              {t('appointments.emptyDayBody')}
            </p>
          )}
        </>
      )}

      {dialogs.dialogs}
    </div>
  )
}

export default function Page() {
  return (
    <Suspense>
      <HydrationGate fallback={<Skeleton className='mx-auto h-[560px] max-w-7xl rounded-2xl' />}>
        <AppointmentsPage />
      </HydrationGate>
    </Suspense>
  )
}

'use client'

import { useEffect, useMemo, useState, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from '@/components/icon/Icon'
import { fmtTime, todayISO } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import type { AppointmentItem } from '@/lib/api/appointments'
import { cn } from '@/lib/utils'
import { AlertDot } from './AppointmentRow'
import { GRID_END, GRID_START, STATUS_STYLE, endOf, isFriday, layoutLanes, minutesOf } from './utils'

const SLOT = 15 // minutes a click snaps to

/** Re-renders every minute (for the "now" line). */
function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(id)
  }, [])
  return now
}

const label = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

/**
 * Vertical timeline for one or more days (one column per day). Appointment blocks are sized by
 * duration and coloured by status; overlapping ones sit side by side. Clicking an empty spot asks
 * for a new appointment at that time (snapped to 15 minutes).
 */
export default function TimeGrid({
  days,
  appointments,
  hourHeight = 64,
  compact,
  onSlot,
  onOpen
}: {
  days: string[]
  appointments: AppointmentItem[]
  hourHeight?: number
  compact?: boolean
  onSlot: (date: string, time: string) => void
  onOpen: (a: AppointmentItem) => void
}) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const now = useNow()
  const today = todayISO(now)
  const [hover, setHover] = useState<{ day: string; m: number } | null>(null)

  // Widen the visible hours if something is booked outside 08:00–20:00.
  const [startH, endH] = useMemo(() => {
    let s = GRID_START
    let e = GRID_END
    for (const a of appointments) {
      s = Math.min(s, Math.floor(minutesOf(new Date(a.startsAt)) / 60))
      const end = endOf(a)
      const endM = todayISO(end) !== todayISO(new Date(a.startsAt)) ? 24 * 60 : minutesOf(end)
      e = Math.max(e, Math.ceil(endM / 60))
    }
    return [s, Math.min(24, e)]
  }, [appointments])

  const px = hourHeight / 60
  const height = (endH - startH) * hourHeight
  const hours = Array.from({ length: endH - startH }, (_, i) => startH + i)

  const byDay = useMemo(() => {
    const map = new Map<string, AppointmentItem[]>()
    for (const d of days) map.set(d, [])
    for (const a of appointments) map.get(todayISO(new Date(a.startsAt)))?.push(a)
    return map
  }, [days, appointments])

  const slotAt = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const m = startH * 60 + Math.floor((e.clientY - rect.top) / px / SLOT) * SLOT
    return Math.max(startH * 60, Math.min(endH * 60 - SLOT, m))
  }

  return (
    <div className='flex' style={{ height }}>
      {/* Hour labels */}
      <div className='relative w-12 shrink-0 sm:w-14' aria-hidden>
        {hours.map(h => (
          <div key={h} className='tabular absolute end-2 -translate-y-1/2 text-[11px] text-muted' style={{ top: (h - startH) * hourHeight }} dir='ltr'>
            {h === startH ? '' : label(h * 60)}
          </div>
        ))}
      </div>

      {days.map(day => {
        const list = byDay.get(day) ?? []
        const lanes = layoutLanes(list)
        const off = isFriday(day)
        const isToday = day === today
        const nowM = minutesOf(now)
        return (
          <div
            key={day}
            className={cn(
              'relative flex-1 border-s border-border',
              off && 'bg-[repeating-linear-gradient(135deg,transparent_0,transparent_8px,color-mix(in_oklab,var(--foreground)_4%,transparent)_8px,color-mix(in_oklab,var(--foreground)_4%,transparent)_9px)]',
              !off && 'cursor-pointer'
            )}
            onMouseMove={e => {
              if (e.target !== e.currentTarget) return setHover(null)
              const m = slotAt(e)
              if (hover?.day !== day || hover.m !== m) setHover({ day, m })
            }}
            onMouseLeave={() => setHover(null)}
            onClick={e => {
              if (e.target !== e.currentTarget) return
              onSlot(day, label(slotAt(e)))
            }}
          >
            {/* Hour + half-hour lines */}
            {hours.map(h => (
              <div key={h} className='pointer-events-none absolute inset-x-0' style={{ top: (h - startH) * hourHeight }}>
                <div className='border-t border-border' />
                <div className='border-t border-dashed border-border/60' style={{ marginTop: hourHeight / 2 - 1 }} />
              </div>
            ))}

            {/* Hover hint for an empty slot */}
            {hover?.day === day && (
              <div
                className='pointer-events-none absolute inset-x-1 flex items-center gap-1 rounded-lg border border-dashed border-accent/50 bg-accent/5 px-2 text-[11px] font-medium text-accent'
                style={{ top: (hover.m - startH * 60) * px + 1, height: SLOT * 2 * px - 2 }}
              >
                <Icon icon='lucide:plus' fontSize={12} />
                <span className='tabular' dir='ltr'>
                  {label(hover.m)}
                </span>
              </div>
            )}

            {/* Appointments */}
            {list.map(a => {
              const s = new Date(a.startsAt)
              const top = (minutesOf(s) - startH * 60) * px
              const h = Math.max(a.durationMin * px, 22)
              const { lane, lanes: n } = lanes.get(a.id) ?? { lane: 0, lanes: 1 }
              const st = STATUS_STYLE[a.status]
              const tiny = h < 40
              return (
                <button
                  key={a.id}
                  type='button'
                  onClick={() => onOpen(a)}
                  className={cn(
                    'absolute flex overflow-hidden rounded-lg border text-start shadow-[0_1px_2px_rgb(0_0_0/0.04)] outline-none transition-shadow hover:z-10 hover:shadow-md focus-visible:ring-2 focus-visible:ring-accent',
                    st.block
                  )}
                  style={{
                    top: top + 1,
                    height: h - 2,
                    insetInlineStart: `calc(${(lane / n) * 100}% + 3px)`,
                    width: `calc(${100 / n}% - 6px)`
                  }}
                >
                  <span className={cn('w-[3px] shrink-0', st.bar)} aria-hidden />
                  <span className={cn('flex min-w-0 flex-1 px-2', tiny ? 'items-center gap-1.5' : 'flex-col justify-start py-1')}>
                    <span className='flex min-w-0 items-center gap-1'>
                      <span className={cn('truncate text-[13px] font-medium leading-tight text-foreground', st.text)}>{a.patientName}</span>
                      <AlertDot a={a} />
                    </span>
                    <span className={cn('truncate text-[11px] leading-tight text-muted', tiny && compact && 'shrink-0')}>
                      <span className='tabular'>
                        {fmtTime(s, language)}
                      </span>
                      {!compact && a.reason ? ` · ${a.reason}` : ''}
                    </span>
                    {!compact && h >= 64 && <span className='mt-auto truncate pb-0.5 text-[11px] text-muted'>{t(`appointments.status.${a.status}`)}</span>}
                  </span>
                </button>
              )
            })}

            {/* Now line */}
            {isToday && nowM >= startH * 60 && nowM <= endH * 60 && (
              <div className='pointer-events-none absolute inset-x-0 z-20' style={{ top: (nowM - startH * 60) * px }}>
                <div className='relative border-t-2 border-danger'>
                  <span className='absolute -start-[5px] -top-[6px] h-2.5 w-2.5 rounded-full bg-danger' />
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

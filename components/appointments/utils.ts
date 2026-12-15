import type { TFunction } from 'i18next'
import { addDays, fmtDate, fmtTime, parseDate, todayISO, whatsappUrl, type Lang } from '@/lib/format'
import type { AppointmentStatus } from '@/lib/constants'
import type { AppointmentItem } from '@/lib/api/appointments'

/** Clinic working hours (form suggestions) and the hours the timeline shows. */
export const WORK_START = 9
export const WORK_END = 18
export const GRID_START = 8
export const GRID_END = 20

export const DURATIONS = [15, 30, 45, 60, 90]
export const REASONS = ['checkup', 'cleaning', 'filling', 'root_canal', 'extraction', 'follow_up', 'consultation'] as const

/** Friday is the weekly day off in Palestine; the week starts on Saturday. */
export const isFriday = (date: string) => parseDate(date).getDay() === 5

/** Saturday of the week containing `date`. */
export function weekStartOf(date: string) {
  const d = parseDate(date)
  return todayISO(addDays(d, -((d.getDay() + 1) % 7)))
}

export const shiftDate = (date: string, days: number) => todayISO(addDays(parseDate(date), days))

/** [from, to) ISO range covering `days` local days starting at `date`. */
export function dayRange(date: string, days = 1): [string, string] {
  const d = parseDate(date)
  return [d.toISOString(), addDays(d, days).toISOString()]
}

/** "HH:MM" (24h) of a Date in the browser's time zone. */
export const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`

/** Minutes since local midnight. */
export const minutesOf = (d: Date) => d.getHours() * 60 + d.getMinutes()

export const endOf = (a: Pick<AppointmentItem, 'startsAt' | 'durationMin'>) => new Date(new Date(a.startsAt).getTime() + a.durationMin * 60_000)

/** Appointments that still take up time in the chair. */
export const isActive = (a: { status: AppointmentStatus }) => a.status !== 'cancelled' && a.status !== 'no_show'

/** Active appointments overlapping [start, start + minutes). */
export function overlapsWith(list: AppointmentItem[], start: Date, minutes: number, exceptId?: number) {
  const s = start.getTime()
  const e = s + minutes * 60_000
  return list.filter(a => a.id !== exceptId && isActive(a) && new Date(a.startsAt).getTime() < e && endOf(a).getTime() > s)
}

/** First free half hour in working hours on `date` (after now when it's today). */
export function nextFreeSlot(date: string, list: AppointmentItem[], minutes: number) {
  const now = new Date()
  const isToday = date === todayISO(now)
  const candidates: string[] = []
  for (let m = WORK_START * 60; m + minutes <= WORK_END * 60; m += 30) candidates.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`)
  const future = candidates.filter(c => !isToday || new Date(`${date}T${c}`) > now)
  return future.find(c => overlapsWith(list, new Date(`${date}T${c}`), minutes).length === 0) ?? future[0] ?? `${String(WORK_START).padStart(2, '0')}:00`
}

/**
 * Places overlapping appointments side by side: each gets a lane and the number of lanes in its
 * cluster (a chain of overlapping appointments).
 */
export function layoutLanes(list: AppointmentItem[]) {
  const sorted = [...list].sort((a, b) => a.startsAt.localeCompare(b.startsAt) || b.durationMin - a.durationMin)
  const out = new Map<number, { lane: number; lanes: number }>()
  let cluster: AppointmentItem[] = []
  let laneEnds: number[] = []
  let clusterEnd = 0
  const flush = () => {
    for (const a of cluster) out.get(a.id)!.lanes = laneEnds.length
    cluster = []
    laneEnds = []
  }
  for (const a of sorted) {
    const s = new Date(a.startsAt).getTime()
    const e = endOf(a).getTime()
    if (cluster.length && s >= clusterEnd) flush()
    let lane = laneEnds.findIndex(end => end <= s)
    if (lane === -1) {
      lane = laneEnds.length
      laneEnds.push(e)
    } else laneEnds[lane] = e
    cluster.push(a)
    clusterEnd = Math.max(clusterEnd, e)
    out.set(a.id, { lane, lanes: 1 })
  }
  flush()
  return out
}

/** Colours per status: block tint, the bar on the start edge, and text tweaks. */
export const STATUS_STYLE: Record<AppointmentStatus, { block: string; bar: string; text?: string }> = {
  scheduled: { block: 'bg-surface border-foreground/15', bar: 'bg-foreground/35' },
  confirmed: { block: 'bg-[color-mix(in_oklab,var(--accent)_10%,var(--surface))] border-accent/25', bar: 'bg-accent' },
  done: { block: 'bg-[color-mix(in_oklab,var(--success)_10%,var(--surface))] border-success/25', bar: 'bg-success' },
  cancelled: { block: 'bg-[color-mix(in_oklab,var(--danger)_5%,var(--surface))] border-danger/15', bar: 'bg-danger/60', text: 'line-through decoration-danger/50' },
  no_show: { block: 'bg-amber-soft border-amber/30', bar: 'bg-amber' }
}

export const STATUS_ICON: Record<AppointmentStatus, string> = {
  scheduled: 'lucide:calendar-clock',
  confirmed: 'lucide:calendar-check',
  done: 'lucide:circle-check',
  cancelled: 'lucide:circle-x',
  no_show: 'lucide:user-x'
}

/** Strips the Unicode isolates i18n wraps around inserted values (kept out of WhatsApp texts). */
const plain = (s: string) => s.replace(/[⁦-⁩]/g, '')

/** WhatsApp link with a prefilled reminder for this appointment. */
export function reminderUrl(a: AppointmentItem, t: TFunction, lang: Lang, clinic: string) {
  if (!a.patientPhone) return null
  const text = plain(
    t('appointments.reminder', {
      name: a.patientName.split(/\s+/)[0],
      clinic,
      date: fmtDate(a.startsAt, lang, { weekday: 'long', day: 'numeric', month: 'long' }),
      time: fmtTime(a.startsAt, lang)
    })
  )
  return `${whatsappUrl(a.patientPhone)}?text=${encodeURIComponent(text)}`
}

/** WhatsApp link inviting a patient back for a check-up. */
export function recallUrl(p: { fullName: string; phone: string | null }, t: TFunction, clinic: string) {
  if (!p.phone) return null
  const text = plain(t('dashboard.recall.message', { name: p.fullName.split(/\s+/)[0], clinic }))
  return `${whatsappUrl(p.phone)}?text=${encodeURIComponent(text)}`
}

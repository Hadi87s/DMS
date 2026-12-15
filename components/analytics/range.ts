// Date ranges for the expenses and analytics pages. Pure functions on 'YYYY-MM-DD' strings, so the
// API routes can use them too (previous-period comparison).

export type RangePreset = 'thisMonth' | 'lastMonth' | 'last3Months' | 'last6Months' | 'thisYear' | 'last12Months' | 'allTime' | 'custom'

export interface DateRange {
  from?: string // undefined = since the beginning
  to?: string
}

const pad = (n: number) => String(n).padStart(2, '0')
export const iso = (y: number, m: number, d: number) => {
  const dt = new Date(Date.UTC(y, m - 1, d))
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`
}
const parts = (d: string) => d.split('-').map(Number) as [number, number, number]

/** Last day of the month of `d`. */
export const monthEnd = (d: string) => {
  const [y, m] = parts(d)
  return iso(y, m + 1, 0)
}
/** First day of the month `offset` months from `d`'s month. */
export const monthStart = (d: string, offset = 0) => {
  const [y, m] = parts(d)
  return iso(y, m + offset, 1)
}
export const addDaysISO = (d: string, n: number) => {
  const [y, m, day] = parts(d)
  return iso(y, m, day + n)
}
export const daysBetween = (a: string, b: string) => {
  const [y1, m1, d1] = parts(a)
  const [y2, m2, d2] = parts(b)
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000)
}

/** Turns a preset into from/to dates (whole months, so monthly charts line up). */
export function presetRange(preset: RangePreset, today: string, custom?: DateRange): DateRange {
  const [y] = parts(today)
  switch (preset) {
    case 'thisMonth':
      return { from: monthStart(today), to: monthEnd(today) }
    case 'lastMonth': {
      const from = monthStart(today, -1)
      return { from, to: monthEnd(from) }
    }
    case 'last3Months':
      return { from: monthStart(today, -2), to: monthEnd(today) }
    case 'last6Months':
      return { from: monthStart(today, -5), to: monthEnd(today) }
    case 'last12Months':
      return { from: monthStart(today, -11), to: monthEnd(today) }
    case 'thisYear':
      return { from: iso(y, 1, 1), to: iso(y, 12, 31) }
    case 'allTime':
      return {}
    case 'custom':
      return custom ?? {}
  }
}

/**
 * The equal period just before [from, to]. Whole calendar months compare with the same number of
 * months before them (Dec → Nov, Q4 → Q3); any other range is shifted back by its length in days.
 */
export function previousPeriod(from: string, to: string): { from: string; to: string } {
  const [fy, fm, fd] = parts(from)
  const [ty, tm] = parts(to)
  if (fd === 1 && to === monthEnd(to)) {
    const months = (ty - fy) * 12 + (tm - fm) + 1
    const pFrom = iso(fy, fm - months, 1)
    return { from: pFrom, to: addDaysISO(from, -1) }
  }
  const len = daysBetween(from, to) + 1
  return { from: addDaysISO(from, -len), to: addDaysISO(from, -1) }
}

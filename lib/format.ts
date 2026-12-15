// Formatting helpers. Numbers use Latin digits in both languages (easier to read for prices and
// phone numbers, and what Palestinian clinics use on receipts).

export type Lang = 'ar' | 'en'

const locale = (lang: Lang) => (lang === 'ar' ? 'ar-PS-u-nu-latn' : 'en-GB')

const CURRENCY_SYMBOL: Record<string, string> = { ILS: '₪', JOD: 'JD', USD: '$' }

/** 1250 → "₪1,250" (no decimals unless needed). */
export function money(value: number | null | undefined, currency = 'ILS') {
  const v = Number(value ?? 0)
  const n = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(v) ? 0 : 2 }).format(Math.abs(v))
  return `${v < 0 ? '-' : ''}${CURRENCY_SYMBOL[currency] ?? currency}${n}`
}

export function num(value: number | null | undefined) {
  return new Intl.NumberFormat('en-US').format(Number(value ?? 0))
}

export function pct(value: number, digits = 0) {
  return `${(value * 100).toFixed(digits)}%`
}

/** Parses 'YYYY-MM-DD' as a local date (not UTC). */
export function parseDate(d: string) {
  const [y, m, day] = d.slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, day)
}

/** Today's date as 'YYYY-MM-DD' in the browser's time zone. */
export function todayISO(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(d: Date, n: number) {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

/** "15 Dec 2026" / "15 ديسمبر 2026" */
export function fmtDate(d: string | Date | null | undefined, lang: Lang, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!d) return '—'
  const date = typeof d === 'string' ? (d.length === 10 ? parseDate(d) : new Date(d)) : d
  return new Intl.DateTimeFormat(locale(lang), opts).format(date)
}

export function fmtTime(d: string | Date, lang: Lang) {
  return new Intl.DateTimeFormat(locale(lang), { hour: 'numeric', minute: '2-digit' }).format(typeof d === 'string' ? new Date(d) : d)
}

export function fmtDateTime(d: string | Date, lang: Lang) {
  return `${fmtDate(d, lang, { weekday: 'short', day: 'numeric', month: 'short' })} · ${fmtTime(d, lang)}`
}

export function monthLabel(ym: string, lang: Lang) {
  const [y, m] = ym.split('-').map(Number)
  return new Intl.DateTimeFormat(locale(lang), { month: 'short', year: '2-digit' }).format(new Date(y, m - 1, 1))
}

/** Age in whole years from a 'YYYY-MM-DD' birth date. */
export function age(birthDate: string | null | undefined): number | null {
  if (!birthDate) return null
  const b = parseDate(birthDate)
  const now = new Date()
  let a = now.getFullYear() - b.getFullYear()
  if (now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())) a--
  return a >= 0 ? a : null
}

/** File number shown to people: 7 → "#0007". */
export function fileNo(id: number) {
  return `#${String(id).padStart(4, '0')}`
}

/** Initials for avatars: "سارة عودة" → "سع", "Sara Odeh" → "SO". */
export function initials(name: string) {
  return name
    .split(/[\s-]+/)
    // skip titles ("د.", "Dr.") and anything that isn't a word
    .filter(w => w && !/\.$/.test(w) && /^\p{L}/u.test(w))
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase()
}

/** WhatsApp link for a Palestinian mobile ("0599…" → 970599…). */
export function whatsappUrl(phone: string) {
  let p = phone.replace(/[^\d+]/g, '')
  if (p.startsWith('+')) p = p.slice(1)
  else if (p.startsWith('00')) p = p.slice(2)
  else if (p.startsWith('0')) p = `970${p.slice(1)}`
  return `https://wa.me/${p}`
}

/** City name in the current language (falls back to Arabic). */
export function cityName(c: { nameAr: string; nameEn: string | null } | null | undefined, lang: Lang) {
  if (!c) return null
  return lang === 'en' ? c.nameEn || c.nameAr : c.nameAr
}

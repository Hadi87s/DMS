import { pct as fmtPct } from '@/lib/format'

/**
 * Left-to-right isolate (LRI … PDI) for numbers that carry a sign or symbol ("26%", "-3") inside
 * translated sentences, so Arabic text never shows them as "%26".
 */
export const ltr = (s: string | number) => `⁦${s}⁩`

/** pct() from lib/format, isolated left-to-right. */
export const pct = (value: number, digits = 0) => ltr(fmtPct(value, digits))

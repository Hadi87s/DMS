// Numbers behind "Where patients come from": shares, growth, the plain-language insight and the
// relocation candidates. Pure functions over the API's per-area rows.
import type { AreaStat } from '@/lib/api/analytics'

export interface AreaView extends AreaStat {
  key: string
  patientShare: number // of all patients in the period (incl. "not recorded")
  incomeShare: number // of all income in the period
  recentShare: number // of new patients in the last 3 months, recorded areas only
  avgPerPayer: number
  growth: number | null // (last3 − prev3) / prev3; null when prev3 = 0
}

export interface AreaSummary {
  rows: AreaView[] // by patients, most first; "not recorded" last
  recorded: AreaView[]
  unrecorded: AreaView | null
  totalPatients: number
  totalIncome: number
  unrecordedShare: number
  byPatients: AreaView[] // recorded only
  byIncome: AreaView[] // recorded only
  candidates: AreaView[] // recorded, by relocation score
  fastestGrowing: AreaView | null
}

export function summarizeAreas(areas: AreaStat[]): AreaSummary {
  const totalPatients = areas.reduce((s, a) => s + a.patients, 0)
  const totalIncome = areas.reduce((s, a) => s + a.received, 0)
  const recentTotal = areas.filter(a => a.cityId != null).reduce((s, a) => s + a.last3, 0)

  const rows: AreaView[] = areas
    .filter(a => a.patients > 0 || a.received > 0 || a.allTime > 0)
    .map(a => ({
      ...a,
      key: a.cityId == null ? 'none' : String(a.cityId),
      patientShare: totalPatients ? a.patients / totalPatients : 0,
      incomeShare: totalIncome ? a.received / totalIncome : 0,
      recentShare: a.cityId != null && recentTotal ? a.last3 / recentTotal : 0,
      avgPerPayer: a.payers ? a.received / a.payers : 0,
      growth: a.prev3 > 0 ? (a.last3 - a.prev3) / a.prev3 : null
    }))
    .sort((a, b) => (a.cityId == null ? 1 : b.cityId == null ? -1 : b.patients - a.patients || b.received - a.received))

  const recorded = rows.filter(r => r.cityId != null)
  const unrecorded = rows.find(r => r.cityId == null) ?? null
  const active = recorded.filter(r => r.patients > 0 || r.received > 0)

  // "Growing" needs a few new patients to mean anything: at least 2 in the last 3 months and more than before.
  const growing = recorded.filter(r => r.last3 >= 2 && r.last3 > r.prev3).sort((a, b) => b.last3 - b.prev3 - (a.last3 - a.prev3) || b.last3 - a.last3)

  return {
    rows,
    recorded,
    unrecorded,
    totalPatients,
    totalIncome,
    unrecordedShare: totalPatients && unrecorded ? unrecorded.patients / totalPatients : 0,
    byPatients: [...active].sort((a, b) => b.patients - a.patients || b.received - a.received),
    byIncome: [...active].sort((a, b) => b.received - a.received),
    candidates: [...active].filter(r => (r.score ?? 0) > 0).sort((a, b) => (b.score ?? 0) - (a.score ?? 0)),
    fastestGrowing: growing[0] ?? null
  }
}

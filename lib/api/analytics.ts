'use client'
// Clinic analytics for a date range: one request returns every section of the analytics page.
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { apiClient, keys } from '.'
import type { AppointmentStatus, ExpenseCategory, Gender, PaymentMethod, ReferralSource } from '@/lib/constants'

export interface AreaStat {
  cityId: number | null // null = no area recorded
  name: string | null // in the request language
  /** Patients seen in the period: registered, treated or paid in it. */
  patients: number
  /** Patients registered in the period. */
  newPatients: number
  allTime: number
  visits: number // treatment days in the period
  received: number // payments in the period by patients of this area
  payers: number // patients of this area who paid in the period
  last3: number // new patients in the 3 months up to the end of the period
  prev3: number // new patients in the 3 months before that
  /**
   * Relocation score 0–100 (null for "not recorded"): 40% share of the period's patients + 40% share of
   * the period's income + 20% share of the newest patients (last 3 months), among recorded areas.
   */
  score: number | null
}

export interface MonthMoney {
  month: string // 'YYYY-MM'
  income: number
  expenses: number
  net: number
}

export interface AnalyticsResponse {
  range: { from: string | null; to: string; firstMonth: string; lastMonth: string }
  areas: AreaStat[]
  money: {
    income: number
    expenses: number
    net: number
    billed: number // value of treatments done / in progress in the period
    months: MonthMoney[]
    byMethod: { method: PaymentMethod; total: number; count: number }[]
    byCategory: { category: ExpenseCategory; total: number; count: number }[]
  }
  patients: {
    seen: number
    newTotal: number
    newByMonth: { month: string; count: number }[]
    gender: { gender: Gender | null; count: number }[]
    ages: { group: string; count: number }[] // '0-12' … '60+', 'unknown'
    referral: { source: ReferralSource | null; count: number }[]
  }
  treatments: {
    count: number
    billed: number
    visits: number
    avgPerVisit: number
    procedures: { name: string; count: number; value: number }[]
  }
  appointments: {
    total: number
    byStatus: Record<AppointmentStatus, number>
    noShowRate: number | null // no-shows ÷ (done + no-shows)
    cancelRate: number | null // cancelled ÷ total
    byWeekday: { dow: number; count: number }[] // ISO: 1 = Monday … 7 = Sunday
    byHour: { hour: number; count: number }[]
  }
}

export function useAnalytics(range: { from?: string; to?: string }) {
  return useQuery({
    queryKey: [...keys.analytics, range.from ?? '', range.to ?? ''],
    queryFn: () => apiClient.get<AnalyticsResponse>('/analytics', { params: range }).then(r => r.data),
    placeholderData: keepPreviousData
  })
}

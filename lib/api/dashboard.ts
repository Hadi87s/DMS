'use client'
import { useQuery } from '@tanstack/react-query'
import { apiClient, keys } from '.'
import type { Payment } from '@/lib/types'
import type { AppointmentItem } from './appointments'

export interface DashboardData {
  date: string
  /** Every appointment on `date` (all statuses), by start time. */
  today: AppointmentItem[]
  counts: {
    patients: number
    newThisMonth: number
    /** Not cancelled. */
    appointmentsToday: number
    /** Saturday–Friday week containing `date`, not cancelled. */
    appointmentsWeek: number
  }
  /** Doctor only. */
  money?: {
    receivedToday: number
    receivedMonth: number
    expensesMonth: number
    netMonth: number
    /** Sum of what patients owe (positive balances only). */
    outstanding: number
    owingCount: number
  }
  recentPayments: (Payment & { patientName: string })[]
  /** Doctor only: the 5 patients who owe the most. */
  topOwing?: { id: number; fullName: string; phone: string | null; balance: number }[]
  /** Last visit over 6 months ago and nothing booked. */
  recall: { id: number; fullName: string; phone: string | null; lastVisit: string }[]
  recallTotal: number
}

/** Everything the dashboard shows. `date` = the browser's today (YYYY-MM-DD). */
export function useDashboard(date: string) {
  return useQuery({
    queryKey: [...keys.dashboard, date],
    queryFn: () => apiClient.get<DashboardData>('/dashboard', { params: { date } }).then(r => r.data),
    refetchInterval: 60_000
  })
}

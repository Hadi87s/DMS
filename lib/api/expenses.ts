'use client'
// Expenses (money out): list + totals for a date range, and create / edit / delete. Doctor only.
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient, keys } from '.'
import type { ExpenseCategory } from '@/lib/constants'
import type { Expense } from '@/lib/types'
import type { ExpenseInput } from '@/lib/validation'

export interface ExpenseCategoryTotal {
  category: ExpenseCategory
  total: number
  count: number
}

export interface ExpensesResponse {
  items: Expense[]
  total: number
  count: number
  byCategory: ExpenseCategoryTotal[] // biggest first
  /** The equal-length period just before `from` (null for "all time"). */
  previous: { from: string; to: string; total: number } | null
}

export interface ExpenseFilter {
  from?: string
  to?: string
  category?: ExpenseCategory
}

export function useExpenses(filter: ExpenseFilter) {
  return useQuery({
    queryKey: [...keys.expenses, filter.from ?? '', filter.to ?? '', filter.category ?? ''],
    queryFn: () => apiClient.get<ExpensesResponse>('/expenses', { params: filter }).then(r => r.data),
    placeholderData: keepPreviousData
  })
}

/** Expenses change the money totals on the dashboard and in the analytics. */
function useRefresh() {
  const qc = useQueryClient()
  return () => {
    for (const k of [keys.expenses, keys.dashboard, keys.analytics]) qc.invalidateQueries({ queryKey: k })
  }
}

export function useSaveExpense() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, data }: { id?: number; data: ExpenseInput }) =>
      (id ? apiClient.patch<{ id: number }>(`/expenses/${id}`, data) : apiClient.post<{ id: number }>('/expenses', data)).then(r => r.data),
    onSuccess: refresh
  })
}

export function useDeleteExpense() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: number) => apiClient.delete(`/expenses/${id}`),
    onSuccess: refresh
  })
}

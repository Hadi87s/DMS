'use client'
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { apiClient, keys, moneyKeys } from '.'
import type { Payment } from '@/lib/types'
import type { PaymentMethod } from '@/lib/constants'
import type { PaymentInput } from '@/lib/validation'

export interface PaymentFilters {
  from?: string
  to?: string
  patientId?: number
  method?: PaymentMethod
}

export interface PaymentTotals {
  sum: number
  count: number
  byMethod: Record<PaymentMethod, { sum: number; count: number }>
}

export const paymentKeys = {
  ledger: (f: PaymentFilters) => [...keys.payments, 'ledger', f] as const,
  forPatient: (patientId: number) => [...keys.payments, 'patient', patientId] as const
}

/** A payment changes the patient's balance and every income total. */
function refresh(qc: QueryClient, patientId?: number) {
  for (const k of moneyKeys) qc.invalidateQueries({ queryKey: k })
  if (patientId) qc.invalidateQueries({ queryKey: keys.patient(patientId) })
}

/** Every payment received (with patient names) and totals for the same filter. */
export function usePayments(filters: PaymentFilters = {}) {
  return useQuery({
    queryKey: paymentKeys.ledger(filters),
    queryFn: () =>
      apiClient
        .get<{ items: Payment[]; totals: PaymentTotals }>('/payments', {
          params: Object.fromEntries(Object.entries(filters).filter(([, v]) => v != null && v !== ''))
        })
        .then(r => r.data),
    placeholderData: prev => prev
  })
}

export function usePatientPayments(patientId: number) {
  return useQuery({
    queryKey: paymentKeys.forPatient(patientId),
    queryFn: () => apiClient.get<{ items: Payment[] }>(`/patients/${patientId}/payments`).then(r => r.data.items),
    enabled: !!patientId
  })
}

export function useSavePayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id?: number; data: PaymentInput }) =>
      (id ? apiClient.patch<{ id: number }>(`/payments/${id}`, data) : apiClient.post<{ id: number }>('/payments', data)).then(r => r.data),
    onSuccess: (_r, v) => refresh(qc, v.data.patientId)
  })
}

/** Doctor only (the API refuses others). */
export function useDeletePayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: number; patientId: number }) => apiClient.delete(`/payments/${id}`),
    onSuccess: (_r, v) => refresh(qc, v.patientId)
  })
}

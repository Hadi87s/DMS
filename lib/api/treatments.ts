'use client'
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { apiClient, keys, moneyKeys } from '.'
import type { Treatment } from '@/lib/types'
import type { TreatmentInput } from '@/lib/validation'

export const treatmentKeys = {
  forPatient: (patientId: number) => [...keys.treatments, 'patient', patientId] as const
}

/** Treatments change balances, visit dates and the money totals shown everywhere. */
function refresh(qc: QueryClient, patientId?: number) {
  for (const k of moneyKeys) qc.invalidateQueries({ queryKey: k })
  if (patientId) qc.invalidateQueries({ queryKey: keys.patient(patientId) })
}

export function usePatientTreatments(patientId: number) {
  return useQuery({
    queryKey: treatmentKeys.forPatient(patientId),
    queryFn: () => apiClient.get<{ items: Treatment[] }>(`/patients/${patientId}/treatments`).then(r => r.data.items),
    enabled: !!patientId
  })
}

export function useSaveTreatment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id?: number; data: TreatmentInput }) =>
      (id ? apiClient.patch<{ id: number }>(`/treatments/${id}`, data) : apiClient.post<{ id: number }>('/treatments', data)).then(r => r.data),
    onSuccess: (_r, v) => refresh(qc, v.data.patientId)
  })
}

export function useDeleteTreatment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: number; patientId: number }) => apiClient.delete(`/treatments/${id}`),
    onSuccess: (_r, v) => refresh(qc, v.patientId)
  })
}

/** The editable fields of a saved treatment, for quick status changes (PATCH sends the whole treatment). */
export function treatmentToInput(tr: Treatment): TreatmentInput {
  return {
    patientId: tr.patientId,
    procedureId: tr.procedureId,
    name: tr.name,
    teeth: tr.teeth,
    date: tr.date,
    price: tr.price,
    status: tr.status,
    notes: tr.notes
  }
}

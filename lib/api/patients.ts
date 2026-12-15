'use client'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient, keys } from '.'
import type { Patient, PatientListItem } from '@/lib/types'
import type { PatientInput } from '@/lib/validation'

export function usePatients() {
  return useQuery({
    queryKey: keys.patients,
    queryFn: () => apiClient.get<{ items: PatientListItem[] }>('/patients').then(r => r.data.items)
  })
}

/** Quick search for pickers (name, phone or file number). */
export function usePatientSearch(term: string) {
  return useQuery({
    queryKey: [...keys.patients, 'search', term],
    queryFn: () => apiClient.get<{ items: PatientListItem[] }>('/patients', { params: { q: term } }).then(r => r.data.items),
    enabled: term.trim().length > 0,
    placeholderData: prev => prev
  })
}

export function usePatient(id: number | null | undefined) {
  return useQuery({
    queryKey: keys.patient(id ?? 0),
    queryFn: () => apiClient.get<Patient>(`/patients/${id}`).then(r => r.data),
    enabled: !!id
  })
}

export function useSavePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id?: number; data: PatientInput }) =>
      (id ? apiClient.patch<{ id: number }>(`/patients/${id}`, data) : apiClient.post<{ id: number }>('/patients', data)).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.patients })
      qc.invalidateQueries({ queryKey: keys.cities })
      qc.invalidateQueries({ queryKey: keys.analytics })
      qc.invalidateQueries({ queryKey: keys.dashboard })
    }
  })
}

export function useDeletePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => apiClient.delete(`/patients/${id}`),
    onSuccess: () => {
      for (const k of [keys.patients, keys.payments, keys.appointments, keys.dashboard, keys.analytics, keys.cities])
        qc.invalidateQueries({ queryKey: k })
    }
  })
}

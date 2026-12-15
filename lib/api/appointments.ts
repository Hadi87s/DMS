'use client'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient, keys } from '.'
import type { Appointment } from '@/lib/types'
import type { AppointmentStatus, Condition } from '@/lib/constants'
import type { AppointmentInput } from '@/lib/validation'

/** An appointment as the list endpoints return it: with the patient's name, phone and medical alerts. */
export interface AppointmentItem extends Appointment {
  patientName: string
  patientPhone: string | null
  patientConditions: Condition[]
}

/** Appointments starting in [from, to) — ISO strings (local day/week boundaries built in the browser). */
export function useAppointments(from: string, to: string, enabled = true) {
  return useQuery({
    queryKey: [...keys.appointments, 'range', from, to],
    queryFn: () => apiClient.get<{ items: AppointmentItem[] }>('/appointments', { params: { from, to } }).then(r => r.data.items),
    enabled,
    placeholderData: prev => prev
  })
}

/** One patient's appointments: upcoming (soonest first) and past (latest first). */
export function usePatientAppointments(patientId: number) {
  return useQuery({
    queryKey: [...keys.appointments, 'patient', patientId],
    queryFn: () =>
      apiClient.get<{ upcoming: AppointmentItem[]; past: AppointmentItem[] }>(`/patients/${patientId}/appointments`).then(r => r.data),
    enabled: patientId > 0
  })
}

function useRefresh() {
  const qc = useQueryClient()
  return () => {
    for (const k of [keys.appointments, keys.patients, keys.dashboard, keys.analytics]) qc.invalidateQueries({ queryKey: k })
  }
}

export function useSaveAppointment() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, data }: { id?: number; data: AppointmentInput }) =>
      (id ? apiClient.patch<{ id: number }>(`/appointments/${id}`, data) : apiClient.post<{ id: number }>('/appointments', data)).then(r => r.data),
    onSuccess: refresh
  })
}

export function useSetAppointmentStatus() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: AppointmentStatus }) => apiClient.patch(`/appointments/${id}`, { status }).then(r => r.data),
    onSuccess: refresh
  })
}

export function useDeleteAppointment() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: number) => apiClient.delete(`/appointments/${id}`),
    onSuccess: refresh
  })
}

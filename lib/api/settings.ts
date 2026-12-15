'use client'
// Settings (admin): clinic details, price list, areas, users, CSV backup. Plus "my account" (password).
// Read hooks for cities / procedures / clinic settings live in ./lookups.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type * as yup from 'yup'
import { apiClient, keys } from '.'
import type { City, ClinicSettings, Procedure, User } from '@/lib/types'
import type { citySchema, procedureSchema, userSchema } from '@/lib/validation'

export type ProcedureInput = yup.InferType<typeof procedureSchema>
export type CityInput = yup.InferType<typeof citySchema>
export type UserInput = yup.InferType<typeof userSchema>

export const EXPORT_TYPES = ['patients', 'treatments', 'payments', 'expenses', 'appointments'] as const
export type ExportType = (typeof EXPORT_TYPES)[number]

/* ── Clinic ─────────────────────────────────────────────────────────────────── */
export function useSaveClinicSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: ClinicSettings) => apiClient.put<ClinicSettings>('/settings', data).then(r => r.data),
    onSuccess: data => {
      qc.setQueryData(keys.settings, data)
      qc.invalidateQueries({ queryKey: keys.settings })
    }
  })
}

/* ── Price list ─────────────────────────────────────────────────────────────── */
export function useSaveProcedure() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id?: number; data: ProcedureInput }) =>
      (id ? apiClient.patch<Procedure>(`/procedures/${id}`, data) : apiClient.post<Procedure>('/procedures', data)).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.procedures })
  })
}

/** Deletes a procedure; if treatments use it, the API archives it instead (`archived: true`). */
export function useDeleteProcedure() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => apiClient.delete<{ archived: boolean; deleted: boolean; treatments: number }>(`/procedures/${id}`).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.procedures })
  })
}

/* ── Areas (cities) ─────────────────────────────────────────────────────────── */
const refreshAreas = (qc: ReturnType<typeof useQueryClient>) => {
  for (const k of [keys.cities, keys.patients, keys.analytics, keys.dashboard]) qc.invalidateQueries({ queryKey: k })
}

export function useRenameCity() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CityInput }) => apiClient.patch<City>(`/cities/${id}`, data).then(r => r.data),
    onSuccess: () => refreshAreas(qc)
  })
}

/** Deletes a place. With `moveTo`, its patients move there first (this is how two names are merged). */
export function useDeleteCity() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, moveTo }: { id: number; moveTo?: number }) =>
      apiClient.delete<{ ok: true; moved: number }>(`/cities/${id}`, { params: moveTo ? { moveTo } : undefined }).then(r => r.data),
    onSuccess: () => refreshAreas(qc)
  })
}

/* ── Users ──────────────────────────────────────────────────────────────────── */
export function useUsers() {
  return useQuery({
    queryKey: keys.users,
    queryFn: () => apiClient.get<{ items: User[] }>('/users').then(r => r.data.items)
  })
}

export function useSaveUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id?: number; data: UserInput }) =>
      (id ? apiClient.patch<User>(`/users/${id}`, data) : apiClient.post<User>('/users', data)).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.users })
  })
}

export function useDeleteUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => apiClient.delete(`/users/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.users })
  })
}

/* ── My account ─────────────────────────────────────────────────────────────── */
export function useChangePassword() {
  return useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) => apiClient.post('/auth/password', data)
  })
}

/* ── Backup ─────────────────────────────────────────────────────────────────── */
/** Downloads one CSV file (the browser saves it under the name the server gives). */
export async function downloadExport(type: ExportType) {
  const res = await apiClient.get<Blob>('/export', { params: { type }, responseType: 'blob' })
  const disposition = String(res.headers['content-disposition'] ?? '')
  const name = /filename="([^"]+)"/.exec(disposition)?.[1] ?? `clinic-${type}.csv`
  const url = URL.createObjectURL(res.data)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

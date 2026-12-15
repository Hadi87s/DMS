'use client'
// Lists used across the app: places, price list, clinic settings.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient, keys } from '.'
import type { City, ClinicSettings, Procedure } from '@/lib/types'

export function useCities() {
  return useQuery({
    queryKey: keys.cities,
    queryFn: () => apiClient.get<{ items: City[] }>('/cities').then(r => r.data.items),
    staleTime: 5 * 60_000
  })
}

export function useAddCity() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: { nameAr: string; nameEn?: string | null }) => apiClient.post<City>('/cities', data).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.cities })
  })
}

export function useProcedures() {
  return useQuery({
    queryKey: keys.procedures,
    queryFn: () => apiClient.get<{ items: Procedure[] }>('/procedures').then(r => r.data.items),
    staleTime: 5 * 60_000
  })
}

export function useClinicSettings() {
  return useQuery({
    queryKey: keys.settings,
    queryFn: () => apiClient.get<ClinicSettings>('/settings').then(r => r.data),
    staleTime: 10 * 60_000
  })
}

/** Currency code for money(): from clinic settings, ILS until loaded. */
export function useCurrency() {
  return useClinicSettings().data?.currency ?? 'ILS'
}

// Data hooks: TanStack Query over the template's apiClient. One file per feature in lib/api/.
// Query keys all start with the feature name, so invalidating ['patients'] refreshes every patient query.
import axios from 'axios'
import type { TFunction } from 'i18next'
import type { ApiError } from '@/lib/types'

export { default as apiClient } from '@/core/clients/apiClient'

/** Turns an API/network error into a translated message for a toast or form. */
export function errorMessage(err: unknown, t: TFunction): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as ApiError | undefined
    if (data?.errors?.length) return data.errors.map(e => t(e.message)).join(' · ')
    if (data?.message) return t(data.message)
    if (!err.response) return t('common.errors.network')
  }
  return t('common.errors.server')
}

/** Every query key family, so mutations can refresh what they affect. */
export const keys = {
  patients: ['patients'] as const,
  patient: (id: number) => ['patients', id] as const,
  treatments: ['treatments'] as const,
  payments: ['payments'] as const,
  expenses: ['expenses'] as const,
  appointments: ['appointments'] as const,
  xrays: ['xrays'] as const,
  cities: ['cities'] as const,
  procedures: ['procedures'] as const,
  settings: ['settings'] as const,
  users: ['users'] as const,
  dashboard: ['dashboard'] as const,
  analytics: ['analytics'] as const
}

/** Keys touched whenever money or visits change (totals show up in many places). */
export const moneyKeys = [keys.patients, keys.payments, keys.treatments, keys.dashboard, keys.analytics]

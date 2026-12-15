'use client'

import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toast } from '@/components/ui'
import { SettingsProvider } from '@/core/context/SettingsContext'
import I18nProvider from '@/providers/I18nProvider'
import HydrationGate from '@/components/wrappers/HydrationGate'
import Spinner from '@/components/loaders/Spinner'
import { AuthProvider } from '@/core/context/AuthContext'
import MuiChartsThemeProvider from '@/providers/MuiChartsThemeProvider'
import type { Locale } from '@/core/configs/i18n'

// HeroUI v3 requires no provider — components work after installing @heroui/styles.
export default function AppProviders({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false, retry: 1 } } })
  )

  return (
    <AuthProvider>
      <SettingsProvider>
        <MuiChartsThemeProvider>
          <QueryClientProvider client={client}>
            <I18nProvider lang={lang}>
              <HydrationGate fallback={<Spinner />}>{children}</HydrationGate>
              <Toast.Provider placement='bottom' />
            </I18nProvider>
          </QueryClientProvider>
        </MuiChartsThemeProvider>
      </SettingsProvider>
    </AuthProvider>
  )
}

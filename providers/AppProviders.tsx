'use client'

import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toast } from '@/components/ui'
import { SettingsProvider } from '@/core/context/SettingsContext'
import I18nProvider from '@/providers/I18nProvider'
import HydrationGate from '@/components/wrappers/HydrationGate'
import Spinner from '@/components/loaders/Spinner'
import { AuthProvider } from '@/core/context/AuthContext'
import MSWProvider from '@/providers/MSWProvider'
import MuiChartsThemeProvider from '@/providers/MuiChartsThemeProvider'

// HeroUI v3 requires no provider — components work after installing @heroui/styles.
export default function AppProviders({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient())

  return (
    <MSWProvider>
      <AuthProvider>
        <SettingsProvider>
          <MuiChartsThemeProvider>
            <QueryClientProvider client={client}>
              <I18nProvider>
                <HydrationGate fallback={<Spinner />}>{children}</HydrationGate>
              <Toast.Provider placement="bottom end" />
              </I18nProvider>
            </QueryClientProvider>
          </MuiChartsThemeProvider>
        </SettingsProvider>
      </AuthProvider>
    </MSWProvider>
  )
}

'use client'

/**
 * MuiChartsThemeProvider
 * -------------------------------------------------------------------------------------
 * The dashboard charts are built on `@mui/x-charts`, which reads an MUI theme for its
 * axis text, grid lines and default palette. The rest of the app is HeroUI (no MUI
 * theme), so this provider supplies a small, self-contained MUI theme — synced to the
 * app's light/dark mode from SettingsContext — scoped around the chart components.
 *
 * The palette mirrors `core/theme/tokens.ts` so charts match the HeroUI look.
 */
import { useMemo } from 'react'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import { useTheme } from 'next-themes'

export default function MuiChartsThemeProvider({ children }: { children: React.ReactNode }) {
  // Follow the real theme (next-themes toggles the .dark class), not a separate setting.
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: isDark ? 'dark' : 'light',
          primary: { main: '#0F6B5C' },
          secondary: { main: '#00d0ff' },
          success: { main: '#11c28b' },
          info: { main: '#55adff' },
          warning: { main: '#ffb703' },
          error: { main: '#ff4d4f' },
          divider: isDark ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.08)',
          background: {
            default: isDark ? '#14130f' : '#f7f6f2',
            paper: isDark ? '#1c1b17' : '#ffffff'
          },
          text: {
            primary: isDark ? 'rgba(230,235,255,0.92)' : '#0f1117',
            secondary: isDark ? 'rgba(180,190,220,0.65)' : 'rgba(15,17,23,0.55)'
          }
        },
        typography: {
          fontFamily: 'var(--font-body), system-ui, sans-serif'
        }
      }),
    [isDark]
  )

  return <ThemeProvider theme={theme}>{children}</ThemeProvider>
}

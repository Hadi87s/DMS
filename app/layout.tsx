import type { Metadata, Viewport } from 'next'
import { Fraunces, Geist, IBM_Plex_Sans_Arabic, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import AppProviders from '@/providers/AppProviders'
import { ThemeProvider } from 'next-themes'
import { serverLang } from '@/lib/serverLang'
import { createI18n } from '@/core/configs/i18n'

// Latin text uses Fraunces (headings) + Geist (body), like Launchfolio. Arabic glyphs fall through
// to IBM Plex Sans Arabic in both stacks (see --font-heading / --font-body in globals.css).
const fraunces = Fraunces({ subsets: ['latin'], weight: ['400', '500', '600', '700'], style: ['normal', 'italic'], variable: '--font-fraunces' })
const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ['arabic'], weight: ['400', '500', '600', '700'], variable: '--font-arabic' })
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' })

export async function generateMetadata(): Promise<Metadata> {
  const t = createI18n(await serverLang()).t
  return {
    title: { default: t('common.appName'), template: `%s · ${t('common.appName')}` },
    description: t('common.appTagline'),
    robots: { index: false, follow: false }
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F6F2' },
    { media: '(prefers-color-scheme: dark)', color: '#14130F' }
  ]
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = await serverLang()
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <body
        className={`${fraunces.variable} ${geist.variable} ${plexArabic.variable} ${mono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider attribute='class' defaultTheme='light' enableSystem={false}>
          <AppProviders lang={lang}>{children}</AppProviders>
        </ThemeProvider>
      </body>
    </html>
  )
}

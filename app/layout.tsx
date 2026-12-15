import type { Metadata } from 'next'
import { Sora, Geist, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import AppProviders from '@/providers/AppProviders'
import { ThemeProvider } from 'next-themes'

const sora = Sora({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-heading' })
const geist = Geist({ subsets: ['latin'], variable: '--font-body' })
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' })

export const metadata: Metadata = {
  title: 'Starship',
  description: 'Production-ready Next.js, cleared for launch.'
}

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang='en' dir='ltr' suppressHydrationWarning>
      <body className={`${sora.variable} ${geist.variable} ${jetbrainsMono.variable} antialiased bg-background text-foreground`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <AppProviders>{children}</AppProviders>
        </ThemeProvider>
      </body>
    </html>
  )
}

'use client'

import { useState } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { createI18n, type Locale } from '@/core/configs/i18n'

export default function I18nProvider({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  const [i18n] = useState(() => createI18n(lang, [initReactI18next]))
  if (i18n.language !== lang) i18n.changeLanguage(lang)
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}

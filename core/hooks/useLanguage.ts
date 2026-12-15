'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { LANG_COOKIE, normalizeLocale, type Locale } from '../configs/i18n'
import { useSettings } from './useSettings'

/** Current language + a switcher that also tells the server (cookie) so SSR matches. */
const useLanguage = () => {
  const { settings, saveSettings } = useSettings()
  const { i18n } = useTranslation()
  const router = useRouter()
  const [language, setLanguage] = useState<Locale>(normalizeLocale(i18n.language))

  useEffect(() => {
    const onChange = (lng: string) => setLanguage(normalizeLocale(lng))
    i18n.on('languageChanged', onChange)
    return () => i18n.off('languageChanged', onChange)
  }, [i18n])

  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = language
  }, [language])

  /** Switch language everywhere: t() texts, <html dir/lang>, the cookie (so the server matches) and settings. */
  const handleLanguageChange = (lng: Locale) => {
    const next = normalizeLocale(lng)
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`
    setLanguage(next)
    i18n.changeLanguage(next)
    saveSettings({ ...settings, direction: next === 'ar' ? 'rtl' : 'ltr', language: next })
    router.refresh() // re-render server parts (sidebar titles, <html dir>) in the new language
  }

  return { language, isRTL: language === 'ar', handleLanguageChange }
}

export default useLanguage

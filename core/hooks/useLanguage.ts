'use client'

import { useState, useEffect } from 'react'
import { useSettings } from './useSettings'
import { useTranslation } from 'react-i18next'
import { Locale } from '../configs/i18n'

const normalizeLang = (lng: string): Locale => (lng.startsWith('ar') ? 'ar' : 'en')

const useLanguage = () => {
  const { settings, saveSettings } = useSettings()
  const { i18n } = useTranslation()
  const [language, setLanguage] = useState<Locale>(normalizeLang(i18n.language) || 'en')

  useEffect(() => {
    const handleLanguageChanged = (lng: string) => {
      setLanguage(normalizeLang(lng))
    }

    i18n.on('languageChanged', handleLanguageChanged)

    setLanguage(normalizeLang(i18n.language))

    return () => {
      i18n.off('languageChanged', handleLanguageChanged)
    }
  }, [i18n])

  // Keep document direction and lang attribute in sync with the active language
  useEffect(() => {
    const dir = language === 'ar' ? 'rtl' : 'ltr'
    document.dir = dir
    document.documentElement.lang = language
  }, [language])

  const handleLanguageChange = (lng: Locale) => {
    const normalized = normalizeLang(lng)
    setLanguage(normalized)
    i18n.changeLanguage(normalized)
    saveSettings({ ...settings, direction: normalized === 'ar' ? 'rtl' : 'ltr', language: normalized })
  }

  return { language, handleLanguageChange }
}

export default useLanguage

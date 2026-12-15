'use client'

import { createContext, useState, ReactNode, useEffect } from 'react'
import { Mode, ThemeColor } from '../layouts/types'
import { Locale } from '../configs/i18n'

export type Settings = {
  mode: Mode
  direction: 'ltr' | 'rtl'
  themeColor: ThemeColor
  language: Locale
  toastPosition?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
  sidebarCollapsed?: boolean
}

export type PageSpecificSettings = {
  mode?: Mode
  direction?: 'ltr' | 'rtl'
  themeColor?: ThemeColor
  toastPosition?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
}

export type SettingsContextValue = {
  settings: Settings
  saveSettings: (updatedSettings: Settings) => void
}

interface SettingsProviderProps {
  children: ReactNode
  pageSettings?: PageSpecificSettings | void
}

const defaultSettings: Settings = {
  themeColor: 'primary',
  mode: 'light',
  direction: 'rtl',
  language: 'ar',
  toastPosition: 'bottom-center'
}

const restoreSettings = (): Settings => {
  try {
    if (typeof window !== 'undefined') {
      const stored = window.localStorage.getItem('settings')
      if (stored) return { ...defaultSettings, ...JSON.parse(stored), toastPosition: defaultSettings.toastPosition }
    }
  } catch {}
  return defaultSettings
}

const storeSettings = (settings: Settings) => {
  const toStore = { ...settings }
  delete toStore.toastPosition
  window.localStorage.setItem('settings', JSON.stringify(toStore))
}

export const SettingsContext = createContext<SettingsContextValue>({
  saveSettings: () => null,
  settings: defaultSettings
})

export const SettingsProvider = ({ children, pageSettings }: SettingsProviderProps) => {
  const [settings, setSettings] = useState<Settings>(() => restoreSettings())

  useEffect(() => {
    const restored = restoreSettings()
    setSettings(pageSettings ? { ...restored, ...pageSettings } : restored)
  }, [pageSettings])

  const saveSettings = (updatedSettings: Settings) => {
    storeSettings(updatedSettings)
    setSettings(updatedSettings)
  }

  return <SettingsContext.Provider value={{ settings, saveSettings }}>{children}</SettingsContext.Provider>
}

export const SettingsConsumer = SettingsContext.Consumer

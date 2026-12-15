// Arabic first. Translations are bundled (no network fetch), and the server decides the language
// (cookie `dms_lang`, default Arabic) so pages render in the right language and direction from the
// first paint. One file per feature lives in locales/{ar,en}/<feature>.json — add every key to both.
import { createInstance, type i18n as I18n } from 'i18next'

import arCommon from '@/locales/ar/common.json'
import arNav from '@/locales/ar/nav.json'
import arAuth from '@/locales/ar/auth.json'
import arDashboard from '@/locales/ar/dashboard.json'
import arPatients from '@/locales/ar/patients.json'
import arTreatments from '@/locales/ar/treatments.json'
import arPayments from '@/locales/ar/payments.json'
import arExpenses from '@/locales/ar/expenses.json'
import arAppointments from '@/locales/ar/appointments.json'
import arXrays from '@/locales/ar/xrays.json'
import arAnalytics from '@/locales/ar/analytics.json'
import arSettings from '@/locales/ar/settings.json'

import enCommon from '@/locales/en/common.json'
import enNav from '@/locales/en/nav.json'
import enAuth from '@/locales/en/auth.json'
import enDashboard from '@/locales/en/dashboard.json'
import enPatients from '@/locales/en/patients.json'
import enTreatments from '@/locales/en/treatments.json'
import enPayments from '@/locales/en/payments.json'
import enExpenses from '@/locales/en/expenses.json'
import enAppointments from '@/locales/en/appointments.json'
import enXrays from '@/locales/en/xrays.json'
import enAnalytics from '@/locales/en/analytics.json'
import enSettings from '@/locales/en/settings.json'

export type Locale = 'ar' | 'en'
export const LANG_COOKIE = 'dms_lang'
export const DEFAULT_LOCALE: Locale = 'ar'

const resources = {
  ar: {
    translation: {
      common: arCommon,
      nav: arNav,
      auth: arAuth,
      dashboard: arDashboard,
      patients: arPatients,
      treatments: arTreatments,
      payments: arPayments,
      expenses: arExpenses,
      appointments: arAppointments,
      xrays: arXrays,
      analytics: arAnalytics,
      settings: arSettings
    }
  },
  en: {
    translation: {
      common: enCommon,
      nav: enNav,
      auth: enAuth,
      dashboard: enDashboard,
      patients: enPatients,
      treatments: enTreatments,
      payments: enPayments,
      expenses: enExpenses,
      appointments: enAppointments,
      xrays: enXrays,
      analytics: enAnalytics,
      settings: enSettings
    }
  }
}

/** Plain instance (server-safe). Pass `plugins` (e.g. initReactI18next) on the client. */
export function createI18n(lng: Locale, plugins: Parameters<I18n['use']>[0][] = []): I18n {
  const instance = createInstance()
  plugins.forEach(p => instance.use(p))
  instance.init({
    resources,
    lng,
    fallbackLng: DEFAULT_LOCALE,
    supportedLngs: ['ar', 'en'],
    initAsync: false,
    react: { useSuspense: false },
    // Wrap inserted values (names, places) in Unicode isolates so an Arabic name inside an English
    // sentence (or the reverse) keeps its own direction. React escapes HTML itself.
    interpolation: { escapeValue: true, escape: (v: unknown) => `⁨${String(v)}⁩` }
  })
  return instance
}

export const normalizeLocale = (v?: string | null): Locale => (v?.startsWith('en') ? 'en' : 'ar')

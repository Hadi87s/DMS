import { cookies } from 'next/headers'
import { LANG_COOKIE, normalizeLocale, type Locale } from '@/core/configs/i18n'

/** Language for this request: the dms_lang cookie, else Arabic. */
export async function serverLang(): Promise<Locale> {
  return normalizeLocale((await cookies()).get(LANG_COOKIE)?.value ?? 'ar')
}

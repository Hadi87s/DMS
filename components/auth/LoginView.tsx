'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import { Button, Spinner } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import Logo from '@/components/brand/Logo'
import { TextInput } from '@/components/kit/fields'
import { useAuth } from '@/core/context/AuthContext'
import useLanguage from '@/core/hooks/useLanguage'
import { loginSchema } from '@/lib/validation'

export default function LoginView({ clinicName }: { clinicName?: string }) {
  const { t } = useTranslation()
  const { login } = useAuth()
  const { language, handleLanguageChange } = useLanguage()
  const [error, setError] = useState<string | null>(null)
  const [showPw, setShowPw] = useState(false)
  const [busy, setBusy] = useState(false)
  const { control, handleSubmit } = useForm({ resolver: yupResolver(loginSchema), defaultValues: { email: '', password: '' } })

  const onSubmit = handleSubmit(async values => {
    setError(null)
    setBusy(true)
    await login(values, msg => setError(typeof msg === 'string' ? msg : 'auth.errors.generic'))
    setBusy(false)
  })

  return (
    <div className='grid min-h-screen bg-background lg:grid-cols-[1.1fr_1fr]'>
      {/* Story side */}
      <div className='paper-dots relative hidden flex-col justify-between overflow-hidden border-e border-border p-12 lg:flex'>
        <div className='flex items-center gap-2.5'>
          <Logo size={34} />
          <span className='text-lg font-medium' style={{ fontFamily: 'var(--font-heading)' }}>
            {clinicName || t('common.appName')}
          </span>
        </div>
        <div className='max-w-xl'>
          <span className='mb-6 inline-flex items-center gap-2 rounded-full border border-amber/30 bg-amber-soft px-3 py-1 text-sm text-amber'>
            <Icon icon='lucide:sparkles' fontSize={14} />
            {t('auth.heroKicker')}
          </span>
          <h1 className='text-6xl leading-[1.05] font-medium text-foreground'>
            {t('auth.heroTitle1')}
            <br />
            <em className='text-accent'>{t('auth.heroTitle2')}</em>
          </h1>
          <p className='mt-6 max-w-md text-lg text-muted'>{t('auth.heroBody')}</p>
          <ul className='mt-10 flex flex-col gap-3'>
            {[
              ['lucide:scan-line', t('auth.feature1')],
              ['lucide:wallet', t('auth.feature2')],
              ['lucide:map-pin', t('auth.feature3')]
            ].map(([icon, text]) => (
              <li key={icon} className='flex items-center gap-3 text-foreground'>
                <span className='flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent'>
                  <Icon icon={icon} fontSize={18} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <div />
      </div>

      {/* Form side */}
      <div className='relative flex flex-col items-center justify-center px-6 py-16'>
        <button
          type='button'
          onClick={() => handleLanguageChange(language === 'ar' ? 'en' : 'ar')}
          className='absolute end-6 top-6 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-muted hover:text-foreground'
        >
          <Icon icon='lucide:languages' fontSize={15} />
          {language === 'ar' ? 'English' : 'العربية'}
        </button>

        <div className='w-full max-w-sm'>
          <div className='mb-8 lg:hidden'>
            <Logo size={44} />
          </div>
          <h2 className='text-4xl font-medium'>{t('auth.title')}</h2>
          <p className='mt-2 text-muted'>{t('auth.subtitle')}</p>

          <form onSubmit={onSubmit} noValidate className='mt-8 flex flex-col gap-4'>
            <TextInput control={control} name='email' type='email' label={t('auth.email')} dir='ltr' autoComplete='username' inputMode='email' autoFocus />
            <div className='relative'>
              <TextInput control={control} name='password' type={showPw ? 'text' : 'password'} label={t('auth.password')} dir='ltr' autoComplete='current-password' />
              <button
                type='button'
                onClick={() => setShowPw(v => !v)}
                aria-label={showPw ? t('auth.hidePassword') : t('auth.showPassword')}
                className='absolute end-2.5 top-[34px] rounded-md p-1 text-muted hover:text-foreground'
              >
                <Icon icon={showPw ? 'lucide:eye-off' : 'lucide:eye'} fontSize={17} />
              </button>
            </div>

            {error && (
              <div role='alert' className='flex items-center gap-2 rounded-xl border border-danger/30 bg-danger/8 px-3 py-2.5 text-sm text-danger'>
                <Icon icon='lucide:circle-alert' fontSize={16} />
                {t(error)}
              </div>
            )}

            <Button type='submit' variant='primary' size='lg' className='mt-2 w-full' isDisabled={busy}>
              {busy ? <Spinner size='sm' color='current' /> : t('auth.signIn')}
            </Button>
            <p className='text-center text-xs text-muted'>{t('auth.forgot')}</p>
          </form>
        </div>
      </div>
    </div>
  )
}

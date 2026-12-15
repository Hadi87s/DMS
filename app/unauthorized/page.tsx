'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import Icon from '@/components/icon/Icon'

export default function UnauthorizedPage() {
  const { t } = useTranslation()
  return (
    <div className='paper-dots flex min-h-screen items-center justify-center px-4'>
      <div className='w-full max-w-sm rounded-2xl border border-border bg-surface p-8 text-center'>
        <div className='mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10 text-danger'>
          <Icon icon='lucide:shield-x' fontSize={28} />
        </div>
        <h1 className='mb-2 text-2xl font-medium'>{t('common.unauthorized.title')}</h1>
        <p className='mb-6 text-sm text-muted'>{t('common.unauthorized.body')}</p>
        <Link href='/dashboard' className='inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-accent-foreground'>
          <Icon icon='lucide:layout-dashboard' fontSize={16} />
          {t('common.unauthorized.home')}
        </Link>
      </div>
    </div>
  )
}

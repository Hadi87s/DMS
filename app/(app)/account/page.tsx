'use client'

import { useTranslation } from 'react-i18next'
import { Avatar, Button, Card, ToggleButton, ToggleButtonGroup } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import PageHeader from '@/components/kit/PageHeader'
import ChangePasswordCard from '@/components/settings/ChangePasswordCard'
import { useAuth } from '@/core/context/AuthContext'
import useLanguage from '@/core/hooks/useLanguage'
import { useToggleMode } from '@/core/hooks/useToggleMode'
import { userInitials } from '@/components/settings/userInitials'
import type { Locale } from '@/core/configs/i18n'

export default function AccountPage() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const { language, handleLanguageChange } = useLanguage()
  const { mode, toggleMode } = useToggleMode()
  const role = user?.role === 'admin' ? 'admin' : 'staff'

  return (
    <div className='mx-auto max-w-4xl'>
      <PageHeader title={t('settings.account.title')} subtitle={t('settings.account.subtitle')} />

      <div className='grid items-start gap-4 md:grid-cols-5'>
        <div className='flex flex-col gap-4 md:col-span-2'>
          <Card className='items-center gap-3 p-6 text-center'>
            <Avatar size='lg' className={role === 'admin' ? 'bg-accent/10' : 'bg-amber-soft'}>
              <Avatar.Fallback className={`text-lg font-semibold ${role === 'admin' ? 'text-accent' : 'text-amber'}`}>{userInitials(user?.name ?? user?.email ?? '')}</Avatar.Fallback>
            </Avatar>
            <div className='min-w-0'>
              <div className='text-lg font-medium text-foreground'>
                <bdi>{user?.name}</bdi>
              </div>
              <div className='truncate text-sm text-muted'>
                <bdi dir='ltr'>{user?.email}</bdi>
              </div>
            </div>
            <span className='inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent'>
              <Icon icon={role === 'admin' ? 'lucide:stethoscope' : 'lucide:clipboard-list'} fontSize={13} />
              {t(`common.role.${role}`)}
            </span>
          </Card>

          <Card>
            <Card.Header>
              <Card.Title className='flex items-center gap-2 text-base'>
                <Icon icon='lucide:palette' fontSize={18} className='text-accent' />
                {t('settings.account.preferences')}
              </Card.Title>
            </Card.Header>
            <Card.Content className='flex flex-col gap-4'>
              <div className='flex flex-col gap-2'>
                <span className='flex items-center gap-1.5 text-sm font-medium'>
                  <Icon icon='lucide:languages' fontSize={15} className='text-muted' />
                  {t('common.language')}
                </span>
                <ToggleButtonGroup
                  selectionMode='single'
                  disallowEmptySelection
                  selectedKeys={new Set([language])}
                  onSelectionChange={k => {
                    const next = [...k][0] as Locale
                    if (next && next !== language) handleLanguageChange(next)
                  }}
                  className='w-full'
                >
                  <ToggleButton id='ar' className='min-h-10 flex-1'>
                    {t('settings.account.langAr')}
                  </ToggleButton>
                  <ToggleButton id='en' className='min-h-10 flex-1'>
                    {t('settings.account.langEn')}
                  </ToggleButton>
                </ToggleButtonGroup>
              </div>
              <div className='flex flex-col gap-2'>
                <span className='flex items-center gap-1.5 text-sm font-medium'>
                  <Icon icon={mode === 'dark' ? 'lucide:moon' : 'lucide:sun'} fontSize={15} className='text-muted' />
                  {t('settings.account.appearance')}
                </span>
                <ToggleButtonGroup
                  selectionMode='single'
                  disallowEmptySelection
                  selectedKeys={new Set([mode === 'dark' ? 'dark' : 'light'])}
                  onSelectionChange={k => {
                    const next = [...k][0]
                    if (next && next !== (mode === 'dark' ? 'dark' : 'light')) toggleMode()
                  }}
                  className='w-full'
                >
                  <ToggleButton id='light' className='min-h-10 flex-1 gap-1.5'>
                    <Icon icon='lucide:sun' fontSize={15} />
                    {t('common.lightMode')}
                  </ToggleButton>
                  <ToggleButton id='dark' className='min-h-10 flex-1 gap-1.5'>
                    <Icon icon='lucide:moon' fontSize={15} />
                    {t('common.darkMode')}
                  </ToggleButton>
                </ToggleButtonGroup>
              </div>
            </Card.Content>
          </Card>

          <Button variant='danger-soft' className='min-h-11 w-full gap-1.5' onPress={() => logout()}>
            <Icon icon='lucide:log-out' fontSize={17} />
            {t('settings.account.signOut')}
          </Button>
        </div>

        <div className='md:col-span-3'>
          <ChangePasswordCard />
        </div>
      </div>
    </div>
  )
}

'use client'

import { Suspense, useEffect, useRef } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { Tabs } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import PageHeader from '@/components/kit/PageHeader'
import ClinicTab from '@/components/settings/ClinicTab'
import PricesTab from '@/components/settings/PricesTab'
import AreasTab from '@/components/settings/AreasTab'
import UsersTab from '@/components/settings/UsersTab'

const TABS = [
  { id: 'clinic', icon: 'lucide:building-2' },
  { id: 'prices', icon: 'lucide:receipt-text' },
  { id: 'areas', icon: 'lucide:map-pin' },
  { id: 'users', icon: 'lucide:users-round' }
] as const
type Tab = (typeof TABS)[number]['id']

function SettingsPage() {
  const { t } = useTranslation()
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const raw = params.get('tab')
  const tab: Tab = TABS.some(x => x.id === raw) ? (raw as Tab) : 'clinic'
  const listRef = useRef<HTMLDivElement>(null)
  // On a phone the tab row scrolls: keep the chosen tab in view.
  useEffect(() => {
    listRef.current?.querySelector(`[data-key="${tab}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [tab])
  const setTab = (k: Tab) => router.replace(k === 'clinic' ? pathname : `${pathname}?tab=${k}`, { scroll: false })

  return (
    <div className='mx-auto max-w-6xl'>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <Tabs selectedKey={tab} onSelectionChange={k => setTab(k as Tab)}>
        <Tabs.ListContainer ref={listRef} className='overflow-x-auto'>
          <Tabs.List aria-label={t('settings.title')} className='w-max'>
            {TABS.map(x => (
              <Tabs.Tab key={x.id} id={x.id} className='gap-1.5 whitespace-nowrap px-3 sm:px-4'>
                <Icon icon={x.icon} fontSize={16} className='hidden sm:block' />
                {t(`settings.tabs.${x.id}`)}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel id='clinic' className='pt-5'>
          <ClinicTab />
        </Tabs.Panel>
        <Tabs.Panel id='prices' className='pt-5'>
          <PricesTab />
        </Tabs.Panel>
        <Tabs.Panel id='areas' className='pt-5'>
          <AreasTab />
        </Tabs.Panel>
        <Tabs.Panel id='users' className='pt-5'>
          <UsersTab />
        </Tabs.Panel>
      </Tabs>
    </div>
  )
}

export default function Page() {
  return (
    <Suspense>
      <SettingsPage />
    </Suspense>
  )
}

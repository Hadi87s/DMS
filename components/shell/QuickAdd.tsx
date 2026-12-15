'use client'

import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { Button, Dropdown, Label } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { useAbility } from '@/core/hooks/useAbility'

/**
 * "New" menu in the top bar. Each item opens the matching page with ?new=1, and that page opens
 * its create form when it sees the parameter (see useNewParam).
 */
export default function QuickAdd() {
  const { t } = useTranslation()
  const router = useRouter()
  const ability = useAbility()

  const items = [
    { id: '/patients?new=1', icon: 'lucide:user-round-plus', label: t('nav.new.patient'), show: ability.can('create', 'Patients') },
    { id: '/appointments?new=1', icon: 'lucide:calendar-plus', label: t('nav.new.appointment'), show: ability.can('create', 'Appointments') },
    { id: '/payments?new=1', icon: 'lucide:banknote-arrow-down', label: t('nav.new.payment'), show: ability.can('create', 'Payments') },
    { id: '/expenses?new=1', icon: 'lucide:receipt-text', label: t('nav.new.expense'), show: ability.can('create', 'Finance') }
  ].filter(i => i.show)

  if (!items.length) return null

  return (
    <Dropdown>
      <Button size='sm' variant='primary' className='gap-1.5 me-1'>
        <Icon icon='lucide:plus' fontSize={16} />
        {t('nav.new.label')}
      </Button>
      <Dropdown.Popover placement='bottom end'>
        <Dropdown.Menu aria-label={t('nav.new.label')} className='min-w-[200px]' onAction={key => router.push(String(key))}>
          {items.map(i => (
            <Dropdown.Item key={i.id} id={i.id} textValue={i.label} className='gap-2 py-2'>
              <Icon icon={i.icon} fontSize={17} className='text-accent' />
              <Label>{i.label}</Label>
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}

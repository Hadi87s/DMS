'use client'

import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { age, cityName, fmtDate } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import type { Patient } from '@/lib/types'

function Row({ icon, label, children, ltr }: { icon: string; label: string; children: ReactNode; ltr?: boolean }) {
  return (
    <div className='flex items-start gap-3 py-2.5'>
      <Icon icon={icon} fontSize={16} className='mt-0.5 shrink-0 text-muted' />
      <div className='min-w-0 flex-1'>
        <div className='text-xs text-muted'>{label}</div>
        <div className='text-sm text-foreground'>
          {children ? ltr ? <bdi dir='ltr' className='tabular'>{children}</bdi> : children : <span className='text-muted'>—</span>}
        </div>
      </div>
    </div>
  )
}

export default function OverviewTab({ patient: p }: { patient: Patient }) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const a = age(p.birthDate)

  return (
    <div className='grid gap-4 lg:grid-cols-2'>
      <Card>
        <Card.Header>
          <Card.Title className='text-base'>{t('patients.detail.info')}</Card.Title>
        </Card.Header>
        <Card.Content className='divide-y divide-border'>
          <Row icon='lucide:phone' label={t('patients.fields.phone')} ltr>
            {[p.phone, p.phone2].filter(Boolean).join('  ·  ')}
          </Row>
          <Row icon='lucide:map-pin' label={t('patients.fields.city')}>
            {[cityName(p.city, language), p.address].filter(Boolean).join(' — ')}
          </Row>
          <Row icon='lucide:cake' label={t('patients.fields.birthDate')}>
            {p.birthDate ? `${fmtDate(p.birthDate, language)}${a != null ? ` (${t('common.years', { count: a })})` : ''}` : null}
          </Row>
          <Row icon='lucide:id-card' label={t('patients.fields.nationalId')} ltr>
            {p.nationalId}
          </Row>
          <Row icon='lucide:briefcase' label={t('patients.fields.occupation')}>
            {p.occupation}
          </Row>
          <Row icon='lucide:megaphone' label={t('patients.fields.referralSource')}>
            {p.referralSource ? t(`patients.referral.${p.referralSource}`) : null}
          </Row>
          <Row icon='lucide:siren' label={t('patients.fields.emergencyName')}>
            {[p.emergencyName, p.emergencyPhone].filter(Boolean).join(' · ')}
          </Row>
        </Card.Content>
      </Card>

      <Card>
        <Card.Header>
          <Card.Title className='text-base'>{t('patients.sections.medical')}</Card.Title>
        </Card.Header>
        <Card.Content className='divide-y divide-border'>
          <Row icon='lucide:heart-pulse' label={t('patients.fields.conditions')}>
            {p.conditions.length ? (
              <div className='mt-1 flex flex-wrap gap-1.5'>
                {p.conditions.map(c => (
                  <span key={c} className='rounded-full bg-danger/10 px-2 py-0.5 text-xs font-medium text-danger'>
                    {t(`patients.conditions.${c}`)}
                  </span>
                ))}
              </div>
            ) : null}
          </Row>
          <Row icon='lucide:triangle-alert' label={t('patients.fields.allergies')}>
            {p.allergies}
          </Row>
          <Row icon='lucide:pill' label={t('patients.fields.medications')}>
            {p.medications}
          </Row>
          <Row icon='lucide:notebook-pen' label={t('patients.fields.notes')}>
            {p.notes && <span className='whitespace-pre-wrap'>{p.notes}</span>}
          </Row>
        </Card.Content>
      </Card>
    </div>
  )
}

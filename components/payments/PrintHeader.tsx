'use client'

import { useTranslation } from 'react-i18next'
import { TOOTH_PATH } from '@/components/brand/Logo'
import { useClinicSettings } from '@/lib/api/lookups'

/** Clinic name, doctor, phone and address at the top of a printed page. */
export function PrintHeader({ title }: { title: string }) {
  const { t } = useTranslation()
  const settings = useClinicSettings().data
  return (
    <div className='mb-5 flex items-start justify-between gap-4 border-b-2 border-[#1a1a1a] pb-3'>
      <div className='flex items-start gap-3'>
        <svg viewBox='8 9 32 35' width={30} height={32} aria-hidden>
          <path d={TOOTH_PATH} fill='none' stroke='#0F6B5C' strokeWidth={2.4} strokeLinejoin='round' />
        </svg>
        <div>
          <div className='text-[18px] font-bold leading-tight'>{settings?.clinicName || t('common.appName')}</div>
          {settings?.doctorName && <div className='text-[12px]'>{settings.doctorName}</div>}
          <div className='text-[11px] text-[#555]'>
            {[settings?.clinicAddress, settings?.clinicPhone].filter(Boolean).map((x, i) => (
              <span key={i}>
                {i > 0 && ' · '}
                <bdi dir={i === 1 || !settings?.clinicAddress ? 'ltr' : undefined}>{x}</bdi>
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className='text-[16px] font-semibold'>{title}</div>
    </div>
  )
}

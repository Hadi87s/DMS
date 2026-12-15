'use client'

import { useState } from 'react'
import { Controller, type Control } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Label } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import ToothChart from '@/components/kit/ToothChart'
import { TextAreaInput, TextInput } from '@/components/kit/fields'
import { XRAY_KINDS, type XrayKind } from '@/lib/constants'
import type { XrayMeta } from '@/lib/api/xrays'
import { cn } from '@/lib/utils'

export const KIND_ICON: Record<XrayKind, string> = {
  panoramic: 'lucide:rectangle-horizontal',
  periapical: 'lucide:rectangle-vertical',
  bitewing: 'lucide:columns-2',
  cephalometric: 'lucide:scan-face',
  cbct: 'lucide:box',
  photo: 'lucide:camera',
  other: 'lucide:file-image'
}

const LAST_KIND_KEY = 'dms.xrays.lastKind'

/** The kind used last on this device (most uploads in a row are the same kind). */
export function lastKind(): XrayKind {
  if (typeof window === 'undefined') return 'periapical'
  const v = window.localStorage.getItem(LAST_KIND_KEY) as XrayKind | null
  return v && (XRAY_KINDS as readonly string[]).includes(v) ? v : 'periapical'
}
export function rememberKind(k: XrayKind) {
  try {
    window.localStorage.setItem(LAST_KIND_KEY, k)
  } catch {
    /* private mode */
  }
}

/** Kind / date / teeth / note — used by the upload step and by "Edit details". */
export default function XrayDetailsFields({
  control,
  isDisabled
}: {
  control: Control<XrayMeta>
  isDisabled?: boolean
}) {
  const { t } = useTranslation()
  return (
    <>
      <Controller
        control={control}
        name='kind'
        render={({ field }) => (
          <div className='flex flex-col gap-2'>
            <Label id='xray-kind-label'>{t('xrays.fields.kind')}</Label>
            <div role='radiogroup' aria-labelledby='xray-kind-label' className='flex flex-wrap gap-2'>
              {XRAY_KINDS.map(k => {
                const on = field.value === k
                return (
                  <button
                    key={k}
                    type='button'
                    role='radio'
                    aria-checked={on}
                    disabled={isDisabled}
                    onClick={() => field.onChange(k)}
                    title={t(`xrays.kindHints.${k}`)}
                    className={cn(
                      'inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 py-2 text-start text-sm outline-none transition-colors',
                      'focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60',
                      on
                        ? 'border-accent bg-accent/10 font-medium text-accent'
                        : 'border-border bg-surface hover:bg-foreground/[0.03]'
                    )}
                  >
                    <Icon icon={KIND_ICON[k]} fontSize={16} className={on ? 'text-accent' : 'text-muted'} />
                    <span>{t(`xrays.kinds.${k}`)}</span>
                  </button>
                )
              })}
            </div>
            {field.value && <p className='text-xs text-muted'>{t(`xrays.kindHints.${field.value}`)}</p>}
          </div>
        )}
      />
      <TextInput
        control={control}
        name='takenAt'
        type='date'
        label={t('xrays.fields.takenAt')}
        isRequired
        isDisabled={isDisabled}
        className='sm:max-w-60'
      />
      <TeethField control={control} />
      <TextAreaInput
        control={control}
        name='note'
        label={t('xrays.fields.note')}
        placeholder={t('xrays.fields.notePlaceholder')}
        rows={2}
      />
    </>
  )
}

function TeethField({ control }: { control: Control<XrayMeta> }) {
  const { t } = useTranslation()
  return (
    <Controller
      control={control}
      name='teeth'
      render={({ field }) => (
        <TeethToggle value={field.value ?? []} onChange={field.onChange} label={t('xrays.fields.teeth')} />
      )}
    />
  )
}

function TeethToggle({ value, onChange, label }: { value: number[]; onChange: (v: number[]) => void; label: string }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(value.length > 0)
  if (!open)
    return (
      <button
        type='button'
        onClick={() => setOpen(true)}
        className='flex min-h-10 items-center gap-2 self-start rounded-xl px-1 text-sm font-medium text-accent hover:underline'
      >
        <Icon icon='lucide:plus' fontSize={16} />
        {t('xrays.fields.teethAdd')}
      </button>
    )
  return (
    <div className='flex flex-col gap-1'>
      <ToothChart value={value} onChange={onChange} label={label} size='sm' />
      {value.length === 0 && (
        <button
          type='button'
          onClick={() => setOpen(false)}
          className='self-start py-1 text-xs text-muted hover:underline'
        >
          {t('xrays.fields.teethHide')}
        </button>
      )}
    </div>
  )
}

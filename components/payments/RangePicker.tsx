'use client'

import { useTranslation } from 'react-i18next'
import { Input, Label, ListBox, Select, TextField } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { todayISO } from '@/lib/format'

export const RANGE_PRESETS = ['thisMonth', 'lastMonth', 'last3Months', 'thisYear', 'allTime', 'custom'] as const
export type RangePreset = (typeof RANGE_PRESETS)[number]
export interface DateRange {
  preset: RangePreset
  from?: string
  to?: string
}

/** Turns a preset into from/to dates ('YYYY-MM-DD', both inclusive). Custom keeps the given dates. */
export function resolveRange(r: DateRange, now = new Date()): { from?: string; to?: string } {
  const y = now.getFullYear()
  const m = now.getMonth()
  switch (r.preset) {
    case 'thisMonth':
      return { from: todayISO(new Date(y, m, 1)), to: todayISO(new Date(y, m + 1, 0)) }
    case 'lastMonth':
      return { from: todayISO(new Date(y, m - 1, 1)), to: todayISO(new Date(y, m, 0)) }
    case 'last3Months':
      return { from: todayISO(new Date(y, m - 2, 1)), to: todayISO(new Date(y, m + 1, 0)) }
    case 'thisYear':
      return { from: `${y}-01-01`, to: `${y}-12-31` }
    case 'allTime':
      return {}
    case 'custom':
      return { from: r.from || undefined, to: r.to || undefined }
  }
}

/** Period chooser: a preset list, plus from/to dates when "Custom range" is picked. */
export default function RangePicker({ value, onChange }: { value: DateRange; onChange: (r: DateRange) => void }) {
  const { t } = useTranslation()
  return (
    <div className='flex flex-wrap items-end gap-2'>
      <Select
        aria-label={t('payments.range')}
        className='w-full sm:w-48'
        selectedKey={value.preset}
        onSelectionChange={k => {
          const preset = String(k) as RangePreset
          // Start a custom range from what was showing, so the dates aren't empty.
          onChange(preset === 'custom' ? { preset, ...resolveRange(value) } : { preset })
        }}
      >
        <Select.Trigger className='min-h-10'>
          <Icon icon='lucide:calendar-range' fontSize={16} className='text-muted' />
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {RANGE_PRESETS.map(p => (
              <ListBox.Item key={p} id={p} textValue={t(`common.range.${p}`)}>
                {t(`common.range.${p}`)}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
      {value.preset === 'custom' && (
        <div className='flex w-full gap-2 sm:w-auto'>
          <TextField className='flex-1 sm:w-40' type='date' value={value.from ?? ''} onChange={v => onChange({ ...value, from: v })}>
            <Label className='sr-only'>{t('common.range.from')}</Label>
            <Input aria-label={t('common.range.from')} className='min-h-10' />
          </TextField>
          <TextField className='flex-1 sm:w-40' type='date' value={value.to ?? ''} onChange={v => onChange({ ...value, to: v })}>
            <Label className='sr-only'>{t('common.range.to')}</Label>
            <Input aria-label={t('common.range.to')} className='min-h-10' />
          </TextField>
        </div>
      )}
    </div>
  )
}

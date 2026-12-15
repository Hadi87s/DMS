'use client'

import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Input, Label, ListBox, Select, TextField } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { todayISO } from '@/lib/format'
import { presetRange, type DateRange, type RangePreset } from './range'

export interface RangeState {
  preset: RangePreset
  custom: DateRange
}

/** Range state for a page: the chosen preset plus the dates it stands for. */
export function useRange(initial: RangePreset) {
  const [state, setState] = useState<RangeState>(() => {
    const today = todayISO()
    return { preset: initial, custom: presetRange(initial === 'custom' || initial === 'allTime' ? 'thisMonth' : initial, today) }
  })
  const range = useMemo(() => {
    const r = presetRange(state.preset, todayISO(), state.custom)
    // An unfinished custom range (end before start) falls back to the start date alone.
    if (r.from && r.to && r.to < r.from) return { from: r.from, to: r.from }
    return r
  }, [state])
  return { state, setState, range }
}

/** Period chooser: presets as a list, "Custom range" reveals two date fields. */
export default function RangePicker({ value, onChange, presets }: { value: RangeState; onChange: (v: RangeState) => void; presets: RangePreset[] }) {
  const { t } = useTranslation()
  return (
    <div className='flex flex-wrap items-end gap-2'>
      <Select
        aria-label={t('analytics.range.label')}
        className='w-48'
        selectedKey={value.preset}
        onSelectionChange={k => {
          const preset = String(k) as RangePreset
          // Starting a custom range from the period on screen is friendlier than empty fields.
          const custom = preset === 'custom' && value.preset !== 'custom' ? presetRange(value.preset === 'allTime' ? 'thisMonth' : value.preset, todayISO()) : value.custom
          onChange({ preset, custom })
        }}
      >
        <Select.Trigger className='gap-2'>
          <Icon icon='lucide:calendar-range' fontSize={16} className='text-muted' />
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {presets.map(p => (
              <ListBox.Item key={p} id={p} textValue={t(`common.range.${p}`)}>
                {t(`common.range.${p}`)}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
      {value.preset === 'custom' && (
        <>
          <DateBox label={t('common.range.from')} value={value.custom.from} onChange={from => onChange({ ...value, custom: { ...value.custom, from } })} />
          <DateBox label={t('common.range.to')} value={value.custom.to} onChange={to => onChange({ ...value, custom: { ...value.custom, to } })} />
        </>
      )}
    </div>
  )
}

function DateBox({ label, value, onChange }: { label: string; value?: string; onChange: (v: string | undefined) => void }) {
  return (
    <TextField type='date' value={value ?? ''} onChange={v => onChange(v || undefined)} className='w-40'>
      <Label className='sr-only'>{label}</Label>
      <Input aria-label={label} />
    </TextField>
  )
}

'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ComboBox, FieldError, Input, Label, ListBox } from '@/components/ui'
import { usePatient, usePatientSearch } from '@/lib/api/patients'
import { fileNo } from '@/lib/format'
import type { PatientListItem } from '@/lib/types'

/**
 * Search-as-you-type patient chooser (name, phone or file number).
 * value = patient id. When `value` is preset (opened from a patient page) it shows that patient.
 */
export default function PatientPicker({
  value,
  onChange,
  label,
  error,
  isDisabled,
  autoFocus
}: {
  value: number | null | undefined
  onChange: (id: number | null, patient?: PatientListItem) => void
  label?: string
  error?: string
  isDisabled?: boolean
  autoFocus?: boolean
}) {
  const { t } = useTranslation()
  const preset = usePatient(value ?? null)
  const [input, setInput] = useState<string | null>(null)
  const shown = input ?? (preset.data ? preset.data.fullName : '')
  const search = usePatientSearch(input ?? '')
  const items = search.data ?? []

  return (
    <ComboBox
      className='w-full'
      isInvalid={!!error}
      isDisabled={isDisabled}
      inputValue={shown}
      onInputChange={v => setInput(v)}
      selectedKey={value ? String(value) : null}
      onSelectionChange={key => {
        if (key == null) return
        const p = items.find(i => String(i.id) === String(key))
        setInput(p?.fullName ?? null)
        onChange(Number(key), p)
      }}
      menuTrigger='input'
      allowsEmptyCollection
    >
      <Label>{label ?? t('common.patient')}</Label>
      <ComboBox.InputGroup>
        <Input placeholder={t('patients.searchPlaceholder')} autoFocus={autoFocus} />
        <ComboBox.Trigger />
      </ComboBox.InputGroup>
      <ComboBox.Popover>
        <ListBox
          renderEmptyState={() => (
            <div className='px-3 py-3 text-sm text-muted'>{(input ?? '').trim() ? t('common.noResults') : t('patients.typeToSearch')}</div>
          )}
        >
          {items.map(p => (
            <ListBox.Item key={p.id} id={String(p.id)} textValue={p.fullName}>
              <div className='flex min-w-0 flex-col'>
                <span className='truncate'>{p.fullName}</span>
                <span className='text-xs text-muted' dir='ltr'>
                  {fileNo(p.id)}
                  {p.phone ? ` · ${p.phone}` : ''}
                </span>
              </div>
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </ComboBox.Popover>
      <FieldError>{error ? t(error) : null}</FieldError>
    </ComboBox>
  )
}

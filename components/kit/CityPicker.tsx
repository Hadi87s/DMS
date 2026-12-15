'use client'

import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ComboBox, Description, Input, Label, ListBox, toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { useAddCity, useCities } from '@/lib/api/lookups'
import { errorMessage } from '@/lib/api'
import { cityName } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'

const ADD = '__add'

/**
 * Where the patient lives. Lists known places (most common first); typing a new name offers
 * "Add …" which saves it to the list right away. Feeds the "where patients come from" analytics.
 */
export default function CityPicker({ value, onChange, label }: { value: number | null | undefined; onChange: (id: number | null) => void; label?: string }) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const cities = useCities()
  const addCity = useAddCity()
  const [input, setInput] = useState<string | null>(null)

  const all = useMemo(() => cities.data ?? [], [cities.data])
  const selected = all.find(c => c.id === value)
  const shown = input ?? (selected ? cityName(selected, language) ?? '' : '')
  const term = (input ?? '').trim()
  const filtered = term ? all.filter(c => c.nameAr.includes(term) || (c.nameEn ?? '').toLowerCase().includes(term.toLowerCase())) : all
  const exact = all.some(c => c.nameAr === term || (c.nameEn ?? '').toLowerCase() === term.toLowerCase())

  return (
    <ComboBox
      className='w-full'
      inputValue={shown}
      onInputChange={v => setInput(v)}
      selectedKey={value ? String(value) : null}
      onSelectionChange={async key => {
        if (key == null) return
        if (key === ADD) {
          try {
            const c = await addCity.mutateAsync({ nameAr: term, nameEn: /[a-z]/i.test(term) ? term : null })
            setInput(null)
            onChange(c.id)
            toast.success(t('patients.cityAdded', { name: term }))
          } catch (err) {
            toast.danger(errorMessage(err, t))
          }
          return
        }
        setInput(null)
        onChange(Number(key))
      }}
      onBlur={() => setInput(null)}
      menuTrigger='focus'
      allowsEmptyCollection
    >
      <Label>{label ?? t('patients.fields.city')}</Label>
      <ComboBox.InputGroup>
        <Input placeholder={t('patients.cityPlaceholder')} />
        <ComboBox.Trigger />
      </ComboBox.InputGroup>
      <Description>{t('patients.cityHint')}</Description>
      <ComboBox.Popover>
        <ListBox renderEmptyState={() => <div className='px-3 py-3 text-sm text-muted'>{t('common.noResults')}</div>}>
          {[
            ...filtered.slice(0, 60).map(c => (
              <ListBox.Item key={c.id} id={String(c.id)} textValue={cityName(c, language) ?? c.nameAr}>
                <div className='flex w-full items-center justify-between gap-3'>
                  <span>{cityName(c, language)}</span>
                  {!!c.patientCount && <span className='text-xs text-muted tabular'>{c.patientCount}</span>}
                </div>
                <ListBox.ItemIndicator />
              </ListBox.Item>
            )),
            ...(term && !exact
              ? [
                  <ListBox.Item key={ADD} id={ADD} textValue={term}>
                    <span className='flex items-center gap-2 text-accent'>
                      <Icon icon='lucide:map-pin-plus' fontSize={16} />
                      {t('patients.addCity', { name: term })}
                    </span>
                  </ListBox.Item>
                ]
              : [])
          ]}
        </ListBox>
      </ComboBox.Popover>
    </ComboBox>
  )
}

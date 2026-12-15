'use client'

import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Label, ListBox, Select, toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import FormModal from '@/components/kit/FormModal'
import { useDeleteCity } from '@/lib/api/settings'
import { errorMessage } from '@/lib/api'
import { cityName } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import type { City } from '@/lib/types'

/**
 * Move every patient of `city` to another place, then delete `city`.
 * Used to merge two names for the same place, and to delete a place that still has patients.
 */
export default function MergeCityDialog({
  city,
  cities,
  onClose,
  mode
}: {
  city: City | null
  cities: City[]
  onClose: () => void
  mode: 'merge' | 'delete'
}) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const del = useDeleteCity()
  const [target, setTarget] = useState<string | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    setTarget(null)
    setError(false)
  }, [city])

  const others = cities.filter(c => c.id !== city?.id)
  const targetCity = others.find(c => String(c.id) === target)
  const name = city ? cityName(city, language) : ''
  const count = city?.patientCount ?? 0

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!city) return
    if (!targetCity) return setError(true)
    try {
      const res = await del.mutateAsync({ id: city.id, moveTo: targetCity.id })
      toast.success(t('settings.areas.merged', { count: res.moved, from: name, to: cityName(targetCity, language) }))
      onClose()
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  }

  return (
    <FormModal
      isOpen={!!city}
      onOpenChange={o => !o && onClose()}
      title={mode === 'merge' ? t('settings.areas.mergeTitle', { name }) : t('settings.areas.deleteInUseTitle', { name })}
      description={
        mode === 'merge' ? t('settings.areas.mergeBody') : t('settings.areas.deleteInUseBody', { count: count })
      }
      onSubmit={onSubmit}
      isSubmitting={del.isPending}
      submitLabel={mode === 'merge' ? t('settings.areas.mergeConfirm') : t('settings.areas.moveAndDelete')}
      size='sm'
    >
      <Select
        className='w-full'
        isRequired
        isInvalid={error}
        placeholder={t('common.choose')}
        selectedKey={target}
        onSelectionChange={k => {
          setTarget(k == null ? null : String(k))
          setError(false)
        }}
      >
        <Label>{t('settings.areas.moveTo')}</Label>
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {others.map(c => (
              <ListBox.Item key={c.id} id={String(c.id)} textValue={cityName(c, language) ?? c.nameAr}>
                <span className='flex w-full items-center justify-between gap-3'>
                  {cityName(c, language)}
                  <span className='tabular text-xs text-muted'>{c.patientCount ?? 0}</span>
                </span>
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
        {error && <span className='text-xs text-danger'>{t('common.validation.required')}</span>}
      </Select>

      {targetCity && (
        <div className='flex items-start gap-2 rounded-xl bg-amber-soft px-3 py-2.5 text-sm text-foreground'>
          <Icon icon='lucide:git-merge' fontSize={16} className='mt-0.5 shrink-0 text-amber' />
          <span>{t('settings.areas.mergePreview', { count: count, from: name, to: cityName(targetCity, language) })}</span>
        </div>
      )}
    </FormModal>
  )
}

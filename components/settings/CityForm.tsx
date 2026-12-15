'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import { toast } from '@/components/ui'
import FormModal from '@/components/kit/FormModal'
import { TextInput } from '@/components/kit/fields'
import { citySchema } from '@/lib/validation'
import { useAddCity } from '@/lib/api/lookups'
import { useRenameCity, type CityInput } from '@/lib/api/settings'
import { errorMessage } from '@/lib/api'
import type { City } from '@/lib/types'

/** Add a place, or rename one (Arabic + English). */
export default function CityForm({ isOpen, onOpenChange, city }: { isOpen: boolean; onOpenChange: (open: boolean) => void; city?: City | null }) {
  const { t } = useTranslation()
  const add = useAddCity()
  const rename = useRenameCity()
  const { control, handleSubmit, reset } = useForm<CityInput>({
    resolver: yupResolver(citySchema) as never,
    defaultValues: { nameAr: '', nameEn: null }
  })

  useEffect(() => {
    if (isOpen) reset(city ? { nameAr: city.nameAr, nameEn: city.nameEn } : { nameAr: '', nameEn: null })
  }, [isOpen, city, reset])

  const onSubmit = handleSubmit(async data => {
    try {
      if (city) await rename.mutateAsync({ id: city.id, data })
      else await add.mutateAsync(data)
      toast.success(city ? t('settings.areas.renamed') : t('settings.areas.added', { name: data.nameAr }))
      onOpenChange(false)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  })

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={city ? t('settings.areas.renameTitle') : t('settings.areas.addTitle')}
      onSubmit={onSubmit}
      isSubmitting={add.isPending || rename.isPending}
      size='sm'
    >
      <TextInput control={control} name='nameAr' label={t('settings.areas.nameAr')} isRequired autoFocus dir='rtl' />
      <TextInput control={control} name='nameEn' label={t('settings.areas.nameEn')} description={t('settings.areas.nameEnHint')} dir='ltr' />
    </FormModal>
  )
}

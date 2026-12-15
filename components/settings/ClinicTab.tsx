'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import { Button, Card, Skeleton, Spinner, toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { FieldRow, SelectInput, TextInput } from '@/components/kit/fields'
import BackupCard from './BackupCard'
import { clinicSettingsSchema } from '@/lib/validation'
import { useClinicSettings } from '@/lib/api/lookups'
import { useSaveClinicSettings } from '@/lib/api/settings'
import { errorMessage } from '@/lib/api'
import type { ClinicSettings } from '@/lib/types'

const CURRENCIES = ['ILS', 'JOD', 'USD'] as const

/** Clinic details (name, doctor, contact, currency, usual appointment length) + the backup card. */
export default function ClinicTab() {
  const { t } = useTranslation()
  const settings = useClinicSettings()
  const save = useSaveClinicSettings()
  const { control, handleSubmit, reset, formState } = useForm<ClinicSettings>({
    resolver: yupResolver(clinicSettingsSchema) as never
  })

  useEffect(() => {
    if (settings.data) reset(settings.data)
  }, [settings.data, reset])

  const onSubmit = handleSubmit(async data => {
    try {
      const saved = await save.mutateAsync(data)
      reset(saved)
      toast.success(t('settings.clinic.saved'))
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  })

  return (
    <div className='grid items-start gap-4 lg:grid-cols-3'>
      <Card className='lg:col-span-2'>
        <Card.Header>
          <Card.Title className='flex items-center gap-2 text-base'>
            <Icon icon='lucide:building-2' fontSize={18} className='text-accent' />
            {t('settings.clinic.title')}
          </Card.Title>
          <Card.Description>{t('settings.clinic.subtitle')}</Card.Description>
        </Card.Header>
        <Card.Content>
          {settings.isLoading ? (
            <div className='flex flex-col gap-4'>
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className='h-14 rounded-xl' />
              ))}
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className='flex flex-col gap-4'>
              <TextInput control={control} name='clinicName' label={t('settings.clinic.clinicName')} isRequired dir='auto' />
              <p className='-mt-2 flex items-start gap-1.5 text-xs text-muted'>
                <Icon icon='lucide:info' fontSize={13} className='mt-px shrink-0' />
                <span>
                  {t('settings.clinic.sidebarNote')} <bdi dir='ltr' className='font-mono'>CLINIC_NAME</bdi>
                </span>
              </p>
              <FieldRow>
                <TextInput control={control} name='doctorName' label={t('settings.clinic.doctorName')} dir='auto' />
                <TextInput control={control} name='clinicPhone' type='tel' label={t('settings.clinic.phone')} dir='ltr' inputMode='tel' />
              </FieldRow>
              <TextInput control={control} name='clinicAddress' label={t('settings.clinic.address')} dir='auto' />
              <FieldRow>
                <SelectInput
                  control={control}
                  name='currency'
                  label={t('settings.clinic.currency')}
                  isRequired
                  options={CURRENCIES.map(c => ({ id: c, label: t(`common.currency.${c}`) }))}
                />
                <TextInput
                  control={control}
                  name='appointmentMinutes'
                  type='number'
                  inputMode='numeric'
                  dir='ltr'
                  label={t('settings.clinic.appointmentMinutes')}
                  description={t('settings.clinic.appointmentMinutesHint')}
                  isRequired
                />
              </FieldRow>
              <div className='flex justify-end pt-1'>
                <Button type='submit' variant='primary' isDisabled={save.isPending || !formState.isDirty} className='min-w-32 gap-1.5'>
                  {save.isPending ? <Spinner size='sm' color='current' /> : <Icon icon='lucide:check' fontSize={16} />}
                  {t('common.saveChanges')}
                </Button>
              </div>
            </form>
          )}
        </Card.Content>
      </Card>

      <BackupCard />
    </div>
  )
}

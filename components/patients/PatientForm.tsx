'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import { Checkbox, CheckboxGroup, Label, Description, toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import FormModal from '@/components/kit/FormModal'
import CityPicker from '@/components/kit/CityPicker'
import { FieldRow, FormSection, SelectInput, TextAreaInput, TextInput } from '@/components/kit/fields'
import { patientSchema, type PatientInput } from '@/lib/validation'
import { CONDITIONS, GENDERS, REFERRAL_SOURCES } from '@/lib/constants'
import { useSavePatient } from '@/lib/api/patients'
import { errorMessage } from '@/lib/api'
import type { Patient } from '@/lib/types'

const EMPTY: PatientInput = {
  fullName: '',
  phone: null,
  phone2: null,
  gender: null,
  birthDate: null,
  nationalId: null,
  cityId: null,
  address: null,
  occupation: null,
  referralSource: null,
  conditions: [],
  allergies: null,
  medications: null,
  notes: null,
  emergencyName: null,
  emergencyPhone: null
}

function toInput(p: Patient): PatientInput {
  const out = { ...EMPTY }
  for (const k of Object.keys(EMPTY) as (keyof PatientInput)[]) (out as Record<string, unknown>)[k] = (p as unknown as Record<string, unknown>)[k] ?? EMPTY[k]
  return out
}

/** New / edit patient. After creating, opens the new patient's file. */
export default function PatientForm({
  isOpen,
  onOpenChange,
  patient
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  patient?: Patient | null
}) {
  const { t } = useTranslation()
  const router = useRouter()
  const save = useSavePatient()
  const { control, handleSubmit, reset } = useForm<PatientInput>({
    resolver: yupResolver(patientSchema) as never,
    defaultValues: EMPTY
  })

  useEffect(() => {
    if (isOpen) reset(patient ? toInput(patient) : EMPTY)
  }, [isOpen, patient, reset])

  const onSubmit = handleSubmit(async data => {
    try {
      const res = await save.mutateAsync({ id: patient?.id, data })
      toast.success(patient ? t('patients.updated') : t('patients.created'))
      onOpenChange(false)
      if (!patient) router.push(`/patients/${res.id}`)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  })

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={patient ? t('patients.editTitle') : t('patients.newTitle')}
      onSubmit={onSubmit}
      isSubmitting={save.isPending}
      size='lg'
    >
      <FormSection title={t('patients.sections.basic')} icon={<Icon icon='lucide:id-card' fontSize={14} />}>
        <TextInput control={control} name='fullName' label={t('patients.fields.fullName')} isRequired autoFocus />
        <FieldRow cols={3}>
          <SelectInput
            control={control}
            name='gender'
            label={t('patients.fields.gender')}
            nullable
            options={GENDERS.map(g => ({ id: g, label: t(`common.gender.${g}`) }))}
          />
          <TextInput control={control} name='birthDate' type='date' label={t('patients.fields.birthDate')} />
          <TextInput control={control} name='nationalId' label={t('patients.fields.nationalId')} dir='ltr' inputMode='numeric' />
        </FieldRow>
      </FormSection>

      <FormSection title={t('patients.sections.contact')} icon={<Icon icon='lucide:map-pin' fontSize={14} />}>
        <FieldRow>
          <TextInput control={control} name='phone' type='tel' label={t('patients.fields.phone')} dir='ltr' inputMode='tel' placeholder='059…' />
          <TextInput control={control} name='phone2' type='tel' label={t('patients.fields.phone2')} dir='ltr' inputMode='tel' />
        </FieldRow>
        <FieldRow>
          <Controller control={control} name='cityId' render={({ field }) => <CityPicker value={field.value} onChange={field.onChange} />} />
          <TextInput control={control} name='address' label={t('patients.fields.address')} placeholder={t('patients.fields.addressPlaceholder')} />
        </FieldRow>
      </FormSection>

      <FormSection title={t('patients.sections.medical')} icon={<Icon icon='lucide:heart-pulse' fontSize={14} />}>
        <Controller
          control={control}
          name='conditions'
          render={({ field }) => (
            <CheckboxGroup value={field.value ?? []} onChange={field.onChange} className='gap-2'>
              <Label>{t('patients.fields.conditions')}</Label>
              <Description>{t('patients.fields.conditionsHint')}</Description>
              <div className='mt-1 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3'>
                {CONDITIONS.map(c => (
                  <Checkbox key={c} value={c}>
                    <Checkbox.Content>
                      <Checkbox.Control>
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                      <span className='text-sm'>{t(`patients.conditions.${c}`)}</span>
                    </Checkbox.Content>
                  </Checkbox>
                ))}
              </div>
            </CheckboxGroup>
          )}
        />
        <FieldRow>
          <TextInput control={control} name='allergies' label={t('patients.fields.allergies')} placeholder={t('patients.fields.allergiesPlaceholder')} />
          <TextInput control={control} name='medications' label={t('patients.fields.medications')} />
        </FieldRow>
      </FormSection>

      <FormSection title={t('patients.sections.other')} icon={<Icon icon='lucide:notebook-pen' fontSize={14} />}>
        <FieldRow>
          <TextInput control={control} name='occupation' label={t('patients.fields.occupation')} />
          <SelectInput
            control={control}
            name='referralSource'
            label={t('patients.fields.referralSource')}
            nullable
            options={REFERRAL_SOURCES.map(r => ({ id: r, label: t(`patients.referral.${r}`) }))}
          />
        </FieldRow>
        <FieldRow>
          <TextInput control={control} name='emergencyName' label={t('patients.fields.emergencyName')} />
          <TextInput control={control} name='emergencyPhone' type='tel' label={t('patients.fields.emergencyPhone')} dir='ltr' inputMode='tel' />
        </FieldRow>
        <TextAreaInput control={control} name='notes' label={t('patients.fields.notes')} rows={3} />
      </FormSection>
    </FormModal>
  )
}

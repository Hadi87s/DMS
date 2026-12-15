'use client'

import { useEffect, useMemo } from 'react'
import Link from 'next/link'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useTranslation } from 'react-i18next'
import { toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import FormModal from '@/components/kit/FormModal'
import PatientPicker from '@/components/kit/PatientPicker'
import { FieldRow, SelectInput, TextAreaInput, TextInput } from '@/components/kit/fields'
import { APPOINTMENT_STATUSES, type AppointmentStatus } from '@/lib/constants'
import { useAppointments, useSaveAppointment, type AppointmentItem } from '@/lib/api/appointments'
import { useClinicSettings } from '@/lib/api/lookups'
import { errorMessage } from '@/lib/api'
import { fmtTime, todayISO } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import { cn } from '@/lib/utils'
import { DURATIONS, REASONS, dayRange, hhmm, nextFreeSlot, overlapsWith } from './utils'

const REQUIRED = 'common.validation.required'

const formSchema = yup.object({
  patientId: yup
    .number()
    .transform(v => (Number.isNaN(v) ? undefined : v))
    .required(REQUIRED),
  date: yup.string().required(REQUIRED).matches(/^\d{4}-\d{2}-\d{2}$/, 'common.validation.date'),
  time: yup.string().required(REQUIRED).matches(/^\d{2}:\d{2}/, 'appointments.errors.time'),
  durationMin: yup.number().integer().min(5).max(480).required(REQUIRED),
  reason: yup.string().max(200, 'common.validation.tooLong').nullable().default(null),
  status: yup.mixed<AppointmentStatus>().oneOf([...APPOINTMENT_STATUSES], 'common.validation.choice').required(REQUIRED),
  notes: yup.string().max(2000, 'common.validation.tooLong').nullable().default(null)
})
type FormValues = yup.InferType<typeof formSchema>

export type AppointmentDefaults = { patientId?: number | null; date?: string; time?: string }

/**
 * Book / edit an appointment. `defaults` presets the patient (from a patient file), the day being
 * viewed, or the time slot that was clicked. Warns — without blocking — when the time overlaps
 * another appointment.
 */
export default function AppointmentForm({
  isOpen,
  onOpenChange,
  appointment,
  defaults,
  onSaved
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  appointment?: AppointmentItem | null
  defaults?: AppointmentDefaults
  onSaved?: (date: string) => void
}) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const settings = useClinicSettings()
  const save = useSaveAppointment()
  const defaultMinutes = settings.data?.appointmentMinutes ?? 30

  const { control, handleSubmit, reset, setValue, getFieldState } = useForm<FormValues>({
    resolver: yupResolver(formSchema) as never,
    defaultValues: { patientId: undefined, date: todayISO(), time: '', durationMin: defaultMinutes, reason: null, status: 'scheduled', notes: null }
  })

  const [date, time, durationMin, reason, patientId] = useWatch({ control, name: ['date', 'time', 'durationMin', 'reason', 'patientId'] })
  const [from, to] = dayRange(/^\d{4}-\d{2}-\d{2}$/.test(date ?? '') ? date : todayISO())
  const day = useAppointments(from, to, isOpen)

  // Fill the form each time it opens.
  useEffect(() => {
    if (!isOpen) return
    if (appointment) {
      const s = new Date(appointment.startsAt)
      reset({
        patientId: appointment.patientId,
        date: todayISO(s),
        time: hhmm(s),
        durationMin: appointment.durationMin,
        reason: appointment.reason,
        status: appointment.status,
        notes: appointment.notes
      })
    } else {
      reset({
        patientId: defaults?.patientId ?? (undefined as unknown as number),
        date: defaults?.date ?? todayISO(),
        time: defaults?.time ?? '',
        durationMin: defaultMinutes,
        reason: null,
        status: 'scheduled',
        notes: null
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, appointment?.id])

  // New appointment without a chosen time: suggest the next free half hour once the day is loaded.
  useEffect(() => {
    if (!isOpen || appointment || defaults?.time || !day.data || day.isPlaceholderData) return
    if (getFieldState('time').isDirty && time) return
    setValue('time', nextFreeSlot(date, day.data, Number(durationMin) || defaultMinutes))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, day.data, day.isPlaceholderData, date])

  const conflicts = useMemo(() => {
    if (!day.data || !time || !/^\d{2}:\d{2}/.test(time)) return []
    return overlapsWith(day.data, new Date(`${date}T${time}`), Number(durationMin) || defaultMinutes, appointment?.id)
  }, [day.data, date, time, durationMin, defaultMinutes, appointment?.id])

  const durationOptions = [...new Set([...DURATIONS, defaultMinutes, Number(durationMin) || defaultMinutes])]
    .sort((a, b) => a - b)
    .map(m => ({ id: m, label: t('appointments.minutes', { count: m }) }))

  const onSubmit = handleSubmit(async v => {
    try {
      await save.mutateAsync({
        id: appointment?.id,
        data: {
          patientId: v.patientId,
          startsAt: new Date(`${v.date}T${v.time.slice(0, 5)}`).toISOString(),
          durationMin: v.durationMin,
          reason: v.reason?.trim() || null,
          status: v.status,
          notes: v.notes?.trim() || null
        }
      })
      toast.success(appointment ? t('appointments.updated') : t('appointments.created'))
      onOpenChange(false)
      onSaved?.(v.date)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  })

  const reasonLabels = REASONS.map(r => t(`appointments.reasons.${r}`))

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={appointment ? t('appointments.editTitle') : t('appointments.newTitle')}
      onSubmit={onSubmit}
      isSubmitting={save.isPending}
      submitLabel={appointment ? t('common.saveChanges') : t('appointments.book')}
    >
      <div className='flex flex-col gap-1.5'>
        <Controller
          control={control}
          name='patientId'
          render={({ field, fieldState }) => (
            <PatientPicker
              value={field.value ?? null}
              onChange={id => field.onChange(id ?? undefined)}
              error={fieldState.error?.message}
              autoFocus={!appointment && !defaults?.patientId}
            />
          )}
        />
        {!appointment && !patientId && (
          <Link href='/patients?new=1' className='inline-flex items-center gap-1 self-start text-xs font-medium text-accent hover:underline' onClick={() => onOpenChange(false)}>
            <Icon icon='lucide:user-round-plus' fontSize={13} />
            {t('appointments.newPatientLink')}
          </Link>
        )}
      </div>

      <FieldRow>
        <TextInput control={control} name='date' type='date' label={t('common.date')} isRequired />
        <TextInput control={control} name='time' type='time' label={t('appointments.fields.time')} isRequired dir='ltr' />
      </FieldRow>

      {conflicts.length > 0 && (
        <div role='status' className='flex items-start gap-2.5 rounded-xl border border-amber/30 bg-amber-soft px-3 py-2.5 text-sm'>
          <Icon icon='lucide:triangle-alert' fontSize={17} className='mt-0.5 shrink-0 text-amber' />
          <div className='min-w-0'>
            {conflicts.slice(0, 3).map(c => (
              <p key={c.id} className='text-foreground'>
                {t('appointments.overlap', { name: c.patientName, time: fmtTime(c.startsAt, language) })}
              </p>
            ))}
            <p className='text-xs text-muted'>{t('appointments.overlapHint')}</p>
          </div>
        </div>
      )}

      <FieldRow>
        <SelectInput control={control} name='durationMin' label={t('appointments.fields.duration')} numeric options={durationOptions} />
        <SelectInput
          control={control}
          name='status'
          label={t('appointments.fields.status')}
          options={APPOINTMENT_STATUSES.map(s => ({ id: s, label: t(`appointments.status.${s}`) }))}
        />
      </FieldRow>

      <div className='flex flex-col gap-2'>
        <TextInput control={control} name='reason' label={t('appointments.fields.reason')} placeholder={t('appointments.reasonPlaceholder')} />
        <div className='flex flex-wrap gap-1.5'>
          {reasonLabels.map(label => {
            const active = (reason ?? '').trim() === label
            return (
              <button
                key={label}
                type='button'
                onClick={() => setValue('reason', active ? null : label, { shouldDirty: true })}
                aria-pressed={active}
                className={cn(
                  'min-h-8 rounded-full border px-3 text-xs font-medium transition-colors',
                  active ? 'border-accent bg-accent text-accent-foreground' : 'border-border bg-surface text-muted hover:border-accent/40 hover:text-foreground'
                )}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>

      <TextAreaInput control={control} name='notes' label={t('common.notes')} rows={2} />
    </FormModal>
  )
}

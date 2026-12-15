'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from '@/components/ui'
import ConfirmDialog from '@/components/kit/ConfirmDialog'
import { useDeleteAppointment, type AppointmentItem } from '@/lib/api/appointments'
import { errorMessage } from '@/lib/api'
import AppointmentForm, { type AppointmentDefaults } from './AppointmentForm'
import AppointmentDetails from './AppointmentDetails'

/**
 * The booking form, details sheet and delete confirmation, wired together. Render `dialogs` once
 * and call openNew / openEdit / openDetails from anywhere on the page.
 */
export function useAppointmentDialogs({ onSaved }: { onSaved?: (date: string) => void } = {}) {
  const { t } = useTranslation()
  const del = useDeleteAppointment()
  const [form, setForm] = useState<{ open: boolean; appointment?: AppointmentItem | null; defaults?: AppointmentDefaults }>({ open: false })
  const [details, setDetails] = useState<AppointmentItem | null>(null)
  const [toDelete, setToDelete] = useState<AppointmentItem | null>(null)

  const openNew = (defaults?: AppointmentDefaults) => setForm({ open: true, appointment: null, defaults })
  const openEdit = (a: AppointmentItem) => {
    setDetails(null)
    setForm({ open: true, appointment: a })
  }

  const onDelete = async () => {
    if (!toDelete) return
    try {
      await del.mutateAsync(toDelete.id)
      toast.success(t('appointments.deleted'))
      setToDelete(null)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  }

  const dialogs = (
    <>
      <AppointmentForm
        isOpen={form.open}
        onOpenChange={open => setForm(f => ({ ...f, open }))}
        appointment={form.appointment}
        defaults={form.defaults}
        onSaved={onSaved}
      />
      <AppointmentDetails
        appointment={details}
        onClose={() => setDetails(null)}
        onEdit={openEdit}
        onDelete={a => {
          setDetails(null)
          setToDelete(a)
        }}
      />
      <ConfirmDialog
        isOpen={!!toDelete}
        onOpenChange={open => !open && setToDelete(null)}
        title={t('appointments.deleteTitle')}
        body={toDelete ? t('appointments.deleteBody', { name: toDelete.patientName }) : undefined}
        onConfirm={onDelete}
        isPending={del.isPending}
      />
    </>
  )

  return { openNew, openEdit, openDetails: setDetails, isFormOpen: form.open, setFormOpen: (open: boolean) => (open ? openNew() : setForm(f => ({ ...f, open }))), dialogs }
}

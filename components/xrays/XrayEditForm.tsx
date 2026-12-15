'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import { toast } from '@/components/ui'
import FormModal from '@/components/kit/FormModal'
import XrayDetailsFields, { rememberKind } from './XrayDetailsFields'
import { xrayMetaSchema } from '@/lib/validation'
import { useUpdateXray, type XrayMeta } from '@/lib/api/xrays'
import { errorMessage } from '@/lib/api'
import type { Xray } from '@/lib/types'

/** Edit kind / date / teeth / note of a saved image. */
export default function XrayEditForm({
  xray,
  isOpen,
  onOpenChange
}: {
  xray: Xray | null
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation()
  const update = useUpdateXray()
  const { control, handleSubmit, reset } = useForm<XrayMeta>({ resolver: yupResolver(xrayMetaSchema) as never })

  useEffect(() => {
    if (isOpen && xray) reset({ kind: xray.kind, takenAt: xray.takenAt, teeth: xray.teeth, note: xray.note })
  }, [isOpen, xray, reset])

  const onSubmit = handleSubmit(async data => {
    if (!xray) return
    try {
      await update.mutateAsync({ id: xray.id, data })
      rememberKind(data.kind)
      toast.success(t('xrays.edit.saved'))
      onOpenChange(false)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  })

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t('xrays.edit.title')}
      onSubmit={onSubmit}
      isSubmitting={update.isPending}
      size='lg'
    >
      <XrayDetailsFields control={control} />
    </FormModal>
  )
}

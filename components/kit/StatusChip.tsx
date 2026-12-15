'use client'

import { useTranslation } from 'react-i18next'
import { Chip } from '@/components/ui'

type Color = 'default' | 'accent' | 'success' | 'warning' | 'danger'

const COLORS: Record<string, Record<string, Color>> = {
  treatment: { planned: 'default', in_progress: 'warning', done: 'success' },
  appointment: { scheduled: 'default', confirmed: 'accent', done: 'success', cancelled: 'danger', no_show: 'warning' }
}
const LABELS: Record<string, string> = {
  treatment: 'treatments.status',
  appointment: 'appointments.status'
}

/** Coloured status pill for treatments and appointments. */
export default function StatusChip({ kind, value, size = 'sm' }: { kind: 'treatment' | 'appointment'; value: string; size?: 'sm' | 'md' | 'lg' }) {
  const { t } = useTranslation()
  return (
    <Chip size={size} variant='soft' color={COLORS[kind][value] ?? 'default'}>
      {t(`${LABELS[kind]}.${value}`)}
    </Chip>
  )
}

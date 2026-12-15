'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ToggleButton, ToggleButtonGroup } from '@/components/ui'
import { ADULT_TEETH, CHILD_TEETH } from '@/lib/constants'
import { TOOTH_PATH } from '@/components/brand/Logo'
import { cn } from '@/lib/utils'

export type ToothMark = 'done' | 'in_progress' | 'planned'

/**
 * Dental chart with FDI numbers, drawn from the dentist's view (patient's right on the left), so it
 * is always laid out left-to-right whatever the page language.
 *
 *  - Selectable: pass `value` + `onChange` (tap teeth to pick them for a treatment or X-ray).
 *  - Read-only overview: pass `marks` (colours teeth that have done / planned work) and `onToothClick`.
 */
export default function ToothChart({
  value = [],
  onChange,
  marks,
  onToothClick,
  size = 'md',
  label
}: {
  value?: number[]
  onChange?: (teeth: number[]) => void
  marks?: Record<number, ToothMark>
  onToothClick?: (tooth: number) => void
  size?: 'sm' | 'md'
  label?: string
}) {
  const { t } = useTranslation()
  const hasChild = [...value, ...Object.keys(marks ?? {}).map(Number)].some(n => n >= 51)
  const hasAdult = [...value, ...Object.keys(marks ?? {}).map(Number)].some(n => n < 51)
  const [dentition, setDentition] = useState<'adult' | 'child'>(hasChild && !hasAdult ? 'child' : 'adult')
  const map = dentition === 'adult' ? ADULT_TEETH : CHILD_TEETH
  const selectable = !!onChange

  const toggle = (n: number) => {
    onToothClick?.(n)
    if (!onChange) return
    onChange(value.includes(n) ? value.filter(x => x !== n) : [...value, n].sort((a, b) => a - b))
  }

  const tooth = (n: number, upper: boolean) => {
    const pos = n % 10
    const molar = dentition === 'adult' ? pos >= 6 : pos >= 4
    const premolar = dentition === 'adult' && (pos === 4 || pos === 5)
    const w = (size === 'sm' ? 0.8 : 1) * (molar ? 30 : premolar ? 25 : pos === 3 ? 23 : 21)
    const selected = value.includes(n)
    const mark = marks?.[n]
    const fill = selected
      ? 'var(--accent)'
      : mark === 'done'
        ? 'color-mix(in oklab, var(--accent) 28%, transparent)'
        : mark === 'planned'
          ? 'color-mix(in oklab, var(--brand-amber) 35%, transparent)'
          : mark === 'in_progress'
            ? 'color-mix(in oklab, var(--warning) 35%, transparent)'
            : 'transparent'
    const stroke = selected ? 'var(--accent)' : mark === 'planned' ? 'var(--brand-amber)' : mark ? 'var(--accent)' : 'color-mix(in oklab, var(--foreground) 35%, transparent)'
    const interactive = selectable || !!onToothClick
    const num = (
      <span className={cn('tabular text-[10px] leading-none', selected ? 'font-semibold text-accent' : 'text-muted')}>{n}</span>
    )
    return (
      <button
        key={n}
        type='button'
        disabled={!interactive}
        onClick={() => toggle(n)}
        aria-pressed={selectable ? selected : undefined}
        aria-label={t('treatments.toothN', { n })}
        className={cn(
          'flex flex-col items-center gap-1 rounded-lg px-[3px] py-1 outline-none transition-colors',
          interactive && 'cursor-pointer hover:bg-accent/8 focus-visible:ring-2 focus-visible:ring-accent'
        )}
      >
        {upper && num}
        <svg viewBox='8 9 32 35' width={w} height={(size === 'sm' ? 0.8 : 1) * 32} style={{ transform: upper ? 'scaleY(-1)' : undefined }}>
          <path d={TOOTH_PATH} fill={fill} stroke={stroke} strokeWidth={selected ? 2.4 : 1.6} strokeLinejoin='round' />
        </svg>
        {!upper && num}
      </button>
    )
  }

  return (
    <div className='flex flex-col gap-2'>
      <div className='flex items-center justify-between gap-2'>
        {label && <span className='text-sm font-medium'>{label}</span>}
        <ToggleButtonGroup
          size='sm'
          selectionMode='single'
          disallowEmptySelection
          selectedKeys={new Set([dentition])}
          onSelectionChange={keys => setDentition([...keys][0] as 'adult' | 'child')}
          className='ms-auto'
        >
          <ToggleButton id='adult'>{t('treatments.adult')}</ToggleButton>
          <ToggleButton id='child'>{t('treatments.child')}</ToggleButton>
        </ToggleButtonGroup>
      </div>
      <div dir='ltr' className='overflow-x-auto rounded-xl border border-border bg-surface-secondary/50 px-2 py-3'>
        <div className='mx-auto flex w-max flex-col items-center gap-1'>
          <div className='flex items-end'>
            <div className='flex'>{map.upperRight.map(n => tooth(n, true))}</div>
            <div className='mx-1 h-10 w-px self-center bg-border' />
            <div className='flex'>{map.upperLeft.map(n => tooth(n, true))}</div>
          </div>
          <div className='h-px w-full bg-border' />
          <div className='flex items-start'>
            <div className='flex'>{map.lowerRight.map(n => tooth(n, false))}</div>
            <div className='mx-1 h-10 w-px self-center bg-border' />
            <div className='flex'>{map.lowerLeft.map(n => tooth(n, false))}</div>
          </div>
        </div>
        <div className='mt-2 flex justify-between px-1 text-[10px] uppercase tracking-wider text-muted'>
          <span>{t('treatments.patientRight')}</span>
          <span>{t('treatments.patientLeft')}</span>
        </div>
      </div>
      {marks && (
        <div className='flex flex-wrap gap-3 text-xs text-muted'>
          <Legend color='color-mix(in oklab, var(--accent) 28%, transparent)' border='var(--accent)' label={t('treatments.status.done')} />
          <Legend color='color-mix(in oklab, var(--warning) 35%, transparent)' border='var(--accent)' label={t('treatments.status.in_progress')} />
          <Legend color='color-mix(in oklab, var(--brand-amber) 35%, transparent)' border='var(--brand-amber)' label={t('treatments.status.planned')} />
        </div>
      )}
      {selectable && value.length > 0 && (
        <p className='text-xs text-muted'>
          {t('treatments.selectedTeeth')}: <span className='tabular font-medium text-foreground' dir='ltr'>{value.join(', ')}</span>
        </p>
      )}
    </div>
  )
}

function Legend({ color, border, label }: { color: string; border: string; label: string }) {
  return (
    <span className='inline-flex items-center gap-1.5'>
      <span className='inline-block h-3 w-3 rounded-[4px]' style={{ background: color, border: `1.5px solid ${border}` }} />
      {label}
    </span>
  )
}

'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { KIND_ICON } from './XrayDetailsFields'
import { fmtDate } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import type { Xray } from '@/lib/types'
import type { XrayKind } from '@/lib/constants'
import { XRAY_KINDS } from '@/lib/constants'
import { cn } from '@/lib/utils'

/** Filter chips by kind (only kinds the patient has). */
export function KindFilter({
  items,
  value,
  onChange
}: {
  items: Xray[]
  value: XrayKind | 'all'
  onChange: (k: XrayKind | 'all') => void
}) {
  const { t } = useTranslation()
  const counts = new Map<XrayKind, number>()
  for (const x of items) counts.set(x.kind, (counts.get(x.kind) ?? 0) + 1)
  if (counts.size < 2) return null
  const chip = (k: XrayKind | 'all', label: string, n: number, icon?: string) => (
    <button
      key={k}
      type='button'
      aria-pressed={value === k}
      onClick={() => onChange(k)}
      className={cn(
        'inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent',
        value === k
          ? 'border-accent bg-accent text-accent-foreground'
          : 'border-border bg-surface text-foreground hover:bg-foreground/[0.03]'
      )}
    >
      {icon && <Icon icon={icon} fontSize={14} />}
      {label}
      <span className={cn('tabular text-xs', value === k ? 'opacity-80' : 'text-muted')}>{n}</span>
    </button>
  )
  return (
    <div className='flex flex-wrap gap-2'>
      {chip('all', t('xrays.gallery.all'), items.length)}
      {XRAY_KINDS.filter(k => counts.has(k)).map(k => chip(k, t(`xrays.kinds.${k}`), counts.get(k)!, KIND_ICON[k]))}
    </div>
  )
}

/** Thumbnails grouped by the date taken, newest first. `onOpen` gets the index in `items`. */
export default function XrayGallery({ items, onOpen }: { items: Xray[]; onOpen: (index: number) => void }) {
  const { language } = useLanguage()
  const groups: { date: string; list: { x: Xray; i: number }[] }[] = []
  items.forEach((x, i) => {
    const g = groups[groups.length - 1]
    if (g && g.date === x.takenAt) g.list.push({ x, i })
    else groups.push({ date: x.takenAt, list: [{ x, i }] })
  })

  return (
    <div className='flex flex-col gap-6'>
      {groups.map(g => (
        <section key={g.date}>
          <h3
            className='mb-2.5 flex items-center gap-2 text-sm font-medium text-muted'
            style={{ fontFamily: 'inherit' }}
          >
            <Icon icon='lucide:calendar' fontSize={14} />
            {fmtDate(g.date, language, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
          </h3>
          <div className='grid grid-cols-2 items-start gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'>
            {g.list.map(({ x, i }) => (
              <Tile key={x.id} x={x} onOpen={() => onOpen(i)} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function Tile({ x, onOpen }: { x: Xray; onOpen: () => void }) {
  const { t } = useTranslation()
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading')
  return (
    <button
      type='button'
      onClick={onOpen}
      aria-label={`${t('xrays.gallery.open')}: ${t(`xrays.kinds.${x.kind}`)}`}
      className='group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface text-start outline-none transition-[border-color,box-shadow] hover:border-accent/40 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-accent'
    >
      <div className='relative aspect-[4/3] w-full overflow-hidden bg-neutral-950'>
        {state === 'loading' && <Skeleton className='absolute inset-0 rounded-none opacity-30' />}
        {state === 'error' ? (
          <div className='absolute inset-0 flex items-center justify-center text-white/50'>
            <Icon icon='lucide:image-off' fontSize={24} />
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={x.thumbUrl}
            alt=''
            loading='lazy'
            decoding='async'
            onLoad={() => setState('ok')}
            onError={() => setState('error')}
            className={cn(
              'absolute inset-0 h-full w-full object-contain transition-[opacity,transform] duration-300 group-hover:scale-[1.03]',
              state === 'ok' ? 'opacity-100' : 'opacity-0'
            )}
          />
        )}
        <span className='absolute start-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm'>
          <Icon icon={KIND_ICON[x.kind]} fontSize={12} />
          {t(`xrays.kinds.${x.kind}`)}
        </span>
      </div>
      {(x.teeth.length > 0 || x.note) && (
        <div className='flex min-w-0 flex-col gap-0.5 px-3 py-2.5'>
          {x.teeth.length > 0 && (
            <span className='truncate text-xs text-muted'>
              {t('xrays.gallery.teeth')}:{' '}
              <bdi dir='ltr' className='tabular font-medium text-foreground'>
                {x.teeth.join(', ')}
              </bdi>
            </span>
          )}
          {x.note && (
            <span className='line-clamp-2 text-xs text-foreground/80' dir='auto'>
              {x.note}
            </span>
          )}
        </div>
      )}
    </button>
  )
}

export function GallerySkeleton() {
  return (
    <div className='flex flex-col gap-3'>
      <Skeleton className='h-4 w-40 rounded-lg' />
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'>
        {[0, 1, 2, 3, 4].map(i => (
          <Skeleton key={i} className='aspect-[4/3] rounded-2xl' />
        ))}
      </div>
    </div>
  )
}

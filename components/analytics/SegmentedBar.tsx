'use client'

import type { ReactNode } from 'react'
import { pct } from '@/components/analytics/bidi'

export interface Segment {
  key: string
  label: ReactNode
  labelText: string
  value: number
  color: string
  /** Text colour inside the block (white or near-black, by the fill's luminance). */
  ink?: string
}

/**
 * One whole split into a few parts (≤ 6): a 28px bar of blocks with each block's share printed
 * inside where it fits, and a legend with the names and counts underneath.
 */
export default function SegmentedBar({ segments, ariaLabel }: { segments: Segment[]; ariaLabel: string }) {
  const total = segments.reduce((s, x) => s + x.value, 0)
  const parts = segments.filter(s => s.value > 0)
  return (
    <div>
      <div
        role='img'
        aria-label={`${ariaLabel}: ${parts.map(s => `${s.labelText} ${s.value} (${pct(s.value / total)})`).join(', ')}`}
        className='flex h-7 w-full gap-0.5'
      >
        {parts.map(s => {
          const share = s.value / total
          return (
            <div
              key={s.key}
              title={`${s.labelText}: ${s.value} (${pct(share)})`}
              className='flex h-full min-w-0 items-center rounded-[4px] px-2'
              style={{ flexGrow: s.value, flexBasis: 0, background: s.color }}
            >
              {share >= 0.12 && (
                <span className='text-xs font-semibold tabular' style={{ color: s.ink ?? '#fff' }} dir='ltr'>
                  {pct(share)}
                </span>
              )}
            </div>
          )
        })}
      </div>
      <ul className='mt-3 flex flex-wrap gap-x-5 gap-y-2'>
        {parts.map(s => (
          <li key={s.key} className='flex items-center gap-2 text-sm'>
            <span className='h-2.5 w-2.5 shrink-0 rounded-[3px]' style={{ background: s.color }} aria-hidden />
            <span className='text-muted'>{s.label}</span>
            <span className='font-medium tabular text-foreground'>{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

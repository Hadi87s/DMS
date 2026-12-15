import type { ReactNode } from 'react'
import Icon from '@/components/icon/Icon'

/** A titled block of the analytics page (anchor target for the section links). */
export default function Section({ id, icon, title, subtitle, children }: { id: string; icon: string; title: ReactNode; subtitle?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className='scroll-mt-24'>
      <div className='mb-4 flex items-start gap-3'>
        <span className='mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent'>
          <Icon icon={icon} fontSize={18} />
        </span>
        <div className='min-w-0'>
          <h2 className='text-2xl font-medium leading-tight text-foreground'>{title}</h2>
          {subtitle && <p className='mt-1 text-sm text-muted'>{subtitle}</p>}
        </div>
      </div>
      <div className='flex flex-col gap-4'>{children}</div>
    </section>
  )
}

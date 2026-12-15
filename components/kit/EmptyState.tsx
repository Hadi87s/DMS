import type { ReactNode } from 'react'
import Icon from '@/components/icon/Icon'

export default function EmptyState({
  icon = 'lucide:inbox',
  title,
  description,
  action,
  compact
}: {
  icon?: string
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  compact?: boolean
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${compact ? 'py-8' : 'py-14'}`}>
      <div className='mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accent'>
        <Icon icon={icon} fontSize={22} />
      </div>
      <p className='font-medium text-foreground'>{title}</p>
      {description && <p className='mt-1 max-w-sm text-sm text-muted'>{description}</p>}
      {action && <div className='mt-4'>{action}</div>}
    </div>
  )
}

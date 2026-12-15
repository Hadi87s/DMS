'use client'

import { cn } from '@/lib/utils'

/**
 * Replacement for HeroUI v2's `<User>` (removed in v3): an avatar + name/description block.
 */
export interface UserCellProps {
  name: string
  description?: string
  avatarSrc?: string
  className?: string
}

export function UserCell({ name, description, avatarSrc, className }: UserCellProps) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {avatarSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarSrc} alt={name} className="h-9 w-9 shrink-0 rounded-full object-cover" />
      ) : (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-default text-xs font-semibold text-default-foreground">
          {initials}
        </span>
      )}
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium">{name}</span>
        {description && <span className="truncate text-xs text-muted">{description}</span>}
      </div>
    </div>
  )
}

export default UserCell

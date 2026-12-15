'use client'

/**
 * Timeline — a flexible vertical timeline built from free HeroUI v3 pieces + Tailwind.
 * Compound API: <Timeline> wraps <Timeline.Item> (and optional <Timeline.Group> headers).
 *
 * Variants (Timeline `variant` prop): 'start' (default rail), 'alternate' (centered,
 * sides alternate), 'split' (opposite content on the leading side). Markers can be a
 * colored ring (icon or dot), filled, active, or a custom `avatar` node. Any rich content
 * (cards, attachments) goes in the item's children.
 *
 * @example
 * <Timeline>
 *   <Timeline.Item icon={<Icon icon="lucide:flag" fontSize={14} />} color="accent"
 *     title="Feature flag created" chip={<Chip size="sm">Owner assigned</Chip>}
 *     description="Created checkout-redesign for the billing workspace." opposite="09:12" />
 * </Timeline>
 */
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  type ReactElement
} from 'react'
import { cn } from '@/lib/utils'
import type { TimelineColor, TimelineGroupProps, TimelineItemProps, TimelineProps } from './types'

type Variant = NonNullable<TimelineProps['variant']>

const TimelineCtx = createContext<{ variant: Variant; compact: boolean }>({ variant: 'start', compact: false })

interface Internal {
  __index?: number
  __last?: boolean
}

/* Marker color maps ---------------------------------------------------------- */
const RING: Record<TimelineColor, string> = {
  default: 'border-border text-muted',
  accent: 'border-accent text-accent',
  success: 'border-success text-success',
  warning: 'border-warning text-warning',
  danger: 'border-danger text-danger'
}
const FILL: Record<TimelineColor, string> = {
  default: 'bg-default text-foreground border-transparent',
  accent: 'bg-accent text-accent-foreground border-transparent',
  success: 'bg-success text-white border-transparent',
  warning: 'bg-warning text-white border-transparent',
  danger: 'bg-danger text-white border-transparent'
}
const ACTIVE_RING: Record<TimelineColor, string> = {
  default: 'ring-4 ring-border/40',
  accent: 'ring-4 ring-accent/20',
  success: 'ring-4 ring-success/20',
  warning: 'ring-4 ring-warning/20',
  danger: 'ring-4 ring-danger/20'
}

function Marker({
  icon,
  avatar,
  color = 'default',
  filled,
  active,
  compact
}: Pick<TimelineItemProps, 'icon' | 'avatar' | 'color' | 'filled' | 'active'> & { compact: boolean }) {
  const size = compact ? 'h-6 w-6' : 'h-7 w-7'

  if (avatar) {
    return (
      <span
        className={cn(
          'relative z-10 flex shrink-0 items-center justify-center overflow-hidden rounded-full',
          size,
          active && ACTIVE_RING[color]
        )}
      >
        {avatar}
      </span>
    )
  }

  return (
    <span
      className={cn(
        'relative z-10 flex shrink-0 items-center justify-center rounded-full border-2',
        size,
        filled ? FILL[color] : cn('bg-surface', RING[color]),
        active && ACTIVE_RING[color]
      )}
    >
      {icon ?? <span className={cn('rounded-full bg-current', compact ? 'h-1.5 w-1.5' : 'h-2 w-2')} />}
    </span>
  )
}

function TimelineItem(props: TimelineItemProps & Internal) {
  const { variant, compact } = useContext(TimelineCtx)
  const {
    icon,
    avatar,
    color = 'default',
    filled,
    active,
    overline,
    title,
    chip,
    description,
    opposite,
    children,
    className,
    __index = 0,
    __last = false
  } = props

  const marker = (
    <Marker icon={icon} avatar={avatar} color={color} filled={filled} active={active} compact={compact} />
  )

  const content = (endOnDesktop: boolean) => (
    <div className={cn('flex min-w-0 flex-col gap-0.5', endOnDesktop ? 'sm:items-end sm:text-right' : 'items-start')}>
      {overline != null && <div className="text-xs font-medium text-muted">{overline}</div>}
      {(title != null || chip != null) && (
        <div className="flex flex-wrap items-center gap-2">
          {title != null && <span className={cn('font-semibold', compact ? 'text-sm' : 'text-[15px]')}>{title}</span>}
          {chip}
        </div>
      )}
      {description != null && <p className="text-sm text-muted">{description}</p>}
      {children != null && <div className={cn('mt-2 w-full', endOnDesktop && 'sm:flex sm:flex-col sm:items-end')}>{children}</div>}
    </div>
  )

  const lineTop = compact ? 'top-6' : 'top-7'

  if (variant === 'start') {
    return (
      <li className={cn('relative flex gap-4', compact ? 'pb-5' : 'pb-7', __last && '!pb-0', className)}>
        {!__last && (
          <span
            aria-hidden
            className={cn('absolute bottom-0 w-px bg-separator', lineTop, compact ? 'left-[11.5px]' : 'left-[13.5px]')}
          />
        )}
        {marker}
        <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
          <div className="min-w-0">{content(false)}</div>
          {opposite != null && <div className="shrink-0 whitespace-nowrap text-sm text-muted">{opposite}</div>}
        </div>
      </li>
    )
  }

  // alternate / split
  const contentOnRight = variant === 'split' ? true : __index % 2 === 0

  return (
    <li
      className={cn(
        'relative grid grid-cols-[1.75rem_1fr] gap-x-4 pb-8 sm:grid-cols-[1fr_1.75rem_1fr]',
        className
      )}
    >
      {!__last && (
        <span
          aria-hidden
          className={cn('absolute bottom-0 w-px bg-separator', lineTop, 'left-[13.5px] sm:left-1/2 sm:-translate-x-1/2')}
        />
      )}

      <div className="col-start-1 row-start-1 flex justify-center sm:col-start-2">{marker}</div>

      <div className={cn('col-start-2 row-start-1 min-w-0', contentOnRight ? 'sm:col-start-3' : 'sm:col-start-1')}>
        {content(!contentOnRight)}
        {opposite != null && <div className="mt-1 text-sm text-muted sm:hidden">{opposite}</div>}
      </div>

      {opposite != null && (
        <div
          className={cn(
            'row-start-1 hidden text-sm text-muted sm:block',
            contentOnRight ? 'sm:col-start-1 sm:text-right' : 'sm:col-start-3'
          )}
        >
          {opposite}
        </div>
      )}
    </li>
  )
}

function TimelineGroup({ label, className }: TimelineGroupProps & Internal) {
  const { variant } = useContext(TimelineCtx)

  if (variant === 'alternate') {
    return (
      <li className={cn('mb-6 flex list-none justify-center', className)}>
        <span className="rounded-[var(--app-radius)] bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
          {label}
        </span>
      </li>
    )
  }

  return (
    <li className={cn('mb-4 flex list-none items-center gap-3', className)}>
      <span className="whitespace-nowrap text-sm font-semibold">{label}</span>
      <span className="h-px flex-1 bg-separator" />
    </li>
  )
}

function TimelineRoot({ children, variant = 'start', compact = false, className }: TimelineProps) {
  const items = Children.toArray(children).filter(isValidElement) as ReactElement[]
  const count = items.length

  return (
    <TimelineCtx.Provider value={{ variant, compact }}>
      <ol className={cn('relative m-0 list-none p-0', className)}>
        {items.map((child, i) =>
          cloneElement(child as ReactElement<Internal>, { __index: i, __last: i === count - 1, key: child.key ?? i })
        )}
      </ol>
    </TimelineCtx.Provider>
  )
}

export const Timeline = Object.assign(TimelineRoot, { Item: TimelineItem, Group: TimelineGroup })

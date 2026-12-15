import type { ReactNode } from 'react'

export type TimelineColor = 'default' | 'accent' | 'success' | 'warning' | 'danger'

export interface TimelineProps {
  /** `Timeline.Item` / `Timeline.Group` children. */
  children: ReactNode
  /**
   * - `'start'` (default): marker rail on the leading edge, content trailing.
   * - `'alternate'`: centered rail, content alternates left / right per item.
   * - `'split'`: centered rail, `opposite` content on the leading side, content trailing.
   *
   * `alternate` / `split` collapse to the `start` layout on mobile.
   */
  variant?: 'start' | 'alternate' | 'split'
  /** Tighter spacing + smaller markers (the "compact log" look). */
  compact?: boolean
  className?: string
}

export interface TimelineItemProps {
  /** Icon inside the ring marker. If omitted (and no `avatar`), a dot is shown. */
  icon?: ReactNode
  /** Custom marker node (e.g. an `Avatar` or gradient dot) rendered instead of the ring. */
  avatar?: ReactNode
  /** Marker color token. */
  color?: TimelineColor
  /** Solid marker instead of a hollow ring. */
  filled?: boolean
  /** Emphasize as the current entry (adds a soft focus ring around the marker). */
  active?: boolean
  /** Small kicker above the title. */
  overline?: ReactNode
  title?: ReactNode
  /** Status chip rendered beside the title. */
  chip?: ReactNode
  description?: ReactNode
  /** Opposite-rail content — usually a timestamp / date / author. */
  opposite?: ReactNode
  /** Rich content under the description (cards, attachments, nested rows). */
  children?: ReactNode
  className?: string
}

export interface TimelineGroupProps {
  /** Section heading — a centered chip in `alternate`, a labeled rule otherwise. */
  label: ReactNode
  className?: string
}

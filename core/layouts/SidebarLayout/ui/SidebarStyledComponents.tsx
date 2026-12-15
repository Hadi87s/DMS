'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

// ─── Tooltip anchor ───────────────────────────────────────────────────────────
export const NavTooltipAnchor = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => <span ref={ref} className={cn('block', className)} {...props} />
)
NavTooltipAnchor.displayName = 'NavTooltipAnchor'

// ─── Clickable nav item row ───────────────────────────────────────────────────
interface NavItemRowProps extends React.HTMLAttributes<HTMLDivElement> {
  isActive?: boolean
  isDisabled?: boolean
}

export const NavItemRow = React.forwardRef<HTMLDivElement, NavItemRowProps>(
  ({ className, isActive, isDisabled, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex flex-row items-center gap-[6px] mx-2 mb-1 py-[7px] rounded-[var(--app-radius)] transition-colors duration-150',
        // Active = brand tint; hover = theme-adaptive foreground overlay. Both derive from
        // the design tokens in app/globals.css (the single source of truth).
        isActive ? 'bg-primary/10 text-primary font-medium' : 'bg-transparent',
        isDisabled
          ? 'cursor-not-allowed opacity-50'
          : 'cursor-pointer hover:bg-foreground/[0.06]',
        className
      )}
      {...props}
    />
  )
)
NavItemRow.displayName = 'NavItemRow'

// ─── Icon wrapper ─────────────────────────────────────────────────────────────
export const NavIconWrapper = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex-shrink-0 flex items-center', className)} {...props} />
  )
)
NavIconWrapper.displayName = 'NavIconWrapper'

// ─── Smooth collapse/expand grid ─────────────────────────────────────────────
interface NavCollapseGridProps extends React.HTMLAttributes<HTMLDivElement> {
  isHidden: boolean
}

export const NavCollapseGrid = React.forwardRef<HTMLDivElement, NavCollapseGridProps>(
  ({ className, isHidden, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('grid overflow-hidden transition-all duration-[250ms] ease-[cubic-bezier(0.4,0,0.2,1)]', className)}
      style={{
        gridTemplateRows: isHidden ? '0fr' : '1fr',
        opacity: isHidden ? 0 : 1
      }}
      {...props}
    />
  )
)
NavCollapseGrid.displayName = 'NavCollapseGrid'

// ─── Section title header row ─────────────────────────────────────────────────
export const SectionHeaderRow = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-row items-center gap-[6px] px-4 pt-4 pb-1 cursor-pointer select-none', className)}
      {...props}
    />
  )
)
SectionHeaderRow.displayName = 'SectionHeaderRow'

// ─── Sidebar scroll area ──────────────────────────────────────────────────────
export const SidebarScrollArea = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex-grow overflow-y-auto overflow-x-hidden py-2',
        '[&::-webkit-scrollbar]:w-1',
        '[&::-webkit-scrollbar-track]:bg-transparent',
        '[&::-webkit-scrollbar-thumb]:rounded-sm [&::-webkit-scrollbar-thumb]:bg-border',
        className
      )}
      {...props}
    />
  )
)
SidebarScrollArea.displayName = 'SidebarScrollArea'

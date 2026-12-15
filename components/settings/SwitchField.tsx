'use client'

import type { ReactNode } from 'react'
import { Description, Label, Switch } from '@/components/ui'
import { cn } from '@/lib/utils'

/** On/off switch with a label (and optional hint). Controlled. */
export default function SwitchField({
  isSelected,
  onChange,
  label,
  description,
  isDisabled,
  className,
  'aria-label': ariaLabel
}: {
  isSelected: boolean
  onChange: (v: boolean) => void
  label?: ReactNode
  description?: ReactNode
  isDisabled?: boolean
  className?: string
  'aria-label'?: string
}) {
  return (
    <Switch isSelected={isSelected} onChange={onChange} isDisabled={isDisabled} aria-label={ariaLabel} className={cn('min-h-10 justify-center', className)}>
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        {label && <Label>{label}</Label>}
      </Switch.Content>
      {description && <Description>{description}</Description>}
    </Switch>
  )
}

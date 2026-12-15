'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface FormFieldWrapperProps {
  title: string
  children: ReactNode
  required?: boolean
  className?: string
}

/** Consistent label + control layout for forms. */
export default function FormFieldWrapper({ title, children, required, className }: FormFieldWrapperProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label className="text-sm font-medium text-foreground">
        {title}
        {required && <span className="text-danger ml-0.5"> *</span>}
      </label>
      {children}
    </div>
  )
}

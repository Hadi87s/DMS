import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Replacement for HeroUI v2's `<Code>` (removed in v3): an inline styled `<code>`. */
export function CodeBlock({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <code className={cn('rounded-sm bg-surface-secondary px-1.5 py-0.5 font-mono text-sm', className)}>
      {children}
    </code>
  )
}

export default CodeBlock

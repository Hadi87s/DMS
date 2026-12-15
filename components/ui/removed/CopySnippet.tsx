'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import Icon from '@/components/icon/Icon'

/** Replacement for HeroUI v2's `<Snippet>` (removed in v3): a copyable code line. */
export function CopySnippet({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 rounded-md border border-border bg-surface px-3 py-2 font-mono text-sm',
        className
      )}
    >
      <span className="truncate">{text}</span>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy to clipboard"
        className="shrink-0 text-muted transition-colors hover:text-foreground"
      >
        <Icon icon={copied ? 'lucide:check' : 'lucide:copy'} fontSize={16} />
      </button>
    </div>
  )
}

export default CopySnippet

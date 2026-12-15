'use client'

import Icon from '@/components/icon/Icon'

interface ErrorMessageProps {
  message?: string | null
}

/** Inline error alert (danger). Renders nothing when there is no message. */
export default function ErrorMessage({ message }: ErrorMessageProps) {
  if (!message) return null

  return (
    <div
      role="alert"
      className="flex items-center gap-2 rounded-md border border-danger/40 bg-danger-soft px-3 py-2 text-sm text-danger-soft-foreground"
    >
      <Icon icon="lucide:circle-alert" fontSize={16} />
      <span>{message}</span>
    </div>
  )
}

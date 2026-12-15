'use client'

export default function Spinner() {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted/40 border-t-accent" />
    </div>
  )
}

'use client'

type BadgeVariant = 'primary' | 'purple' | 'red' | 'yellow'

const VARIANT_STYLES: Record<BadgeVariant, React.CSSProperties> = {
  primary: {
    background: 'color-mix(in oklch, var(--accent) 12%, transparent)',
    color: 'var(--accent)',
    borderColor: 'color-mix(in oklch, var(--accent) 25%, transparent)'
  },
  purple: {
    background: 'rgba(139, 92, 246, 0.12)',
    color: '#8b5cf6',
    borderColor: 'rgba(139, 92, 246, 0.25)'
  },
  red: {
    background: 'rgba(239, 68, 68, 0.12)',
    color: '#ef4444',
    borderColor: 'rgba(239, 68, 68, 0.25)'
  },
  yellow: {
    background: 'rgba(245, 158, 11, 0.12)',
    color: '#f59e0b',
    borderColor: 'rgba(245, 158, 11, 0.25)'
  }
}

export default function Badge({ label, variant = 'primary' }: { label: string; variant?: BadgeVariant }) {
  return (
    <span
      style={{
        fontFamily: 'var(--font)',
        fontSize: '0.6rem',
        fontWeight: 500,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        padding: '4px 12px',
        borderRadius: '9999px',
        border: '1px solid',
        display: 'inline-block',
        ...VARIANT_STYLES[variant]
      }}
    >
      {label}
    </span>
  )
}

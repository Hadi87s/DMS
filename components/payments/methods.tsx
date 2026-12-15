'use client'

import { useTranslation } from 'react-i18next'
import Icon from '@/components/icon/Icon'
import { PAYMENT_METHODS, type PaymentMethod } from '@/lib/constants'
import { cn } from '@/lib/utils'

export const METHOD_ICON: Record<PaymentMethod, string> = {
  cash: 'lucide:banknote',
  card: 'lucide:credit-card',
  transfer: 'lucide:landmark',
  cheque: 'lucide:file-text'
}

/** Small "icon + label" tag for a payment method. */
export function MethodTag({ method, className }: { method: PaymentMethod; className?: string }) {
  const { t } = useTranslation()
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-sm text-foreground/80', className)}>
      <Icon icon={METHOD_ICON[method]} fontSize={15} className='shrink-0 text-muted' />
      {t(`payments.method.${method}`)}
    </span>
  )
}

/** Big tap-friendly choice of payment method (cash / card / transfer / cheque). */
export function MethodChoice({ value, onChange, label }: { value: PaymentMethod | undefined; onChange: (m: PaymentMethod) => void; label: string }) {
  const { t } = useTranslation()
  return (
    <div className='flex flex-col gap-1.5'>
      <span className='text-sm font-medium'>{label}</span>
      <div role='radiogroup' aria-label={label} className='grid grid-cols-2 gap-2 sm:grid-cols-4'>
        {PAYMENT_METHODS.map(m => {
          const on = value === m
          return (
            <button
              key={m}
              type='button'
              role='radio'
              aria-checked={on}
              onClick={() => onChange(m)}
              className={cn(
                'flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent',
                on ? 'border-accent bg-accent/10 font-medium text-accent' : 'border-border bg-surface text-foreground/80 hover:bg-foreground/[0.03]'
              )}
            >
              <Icon icon={METHOD_ICON[m]} fontSize={17} />
              {t(`payments.method.${m}`)}
            </button>
          )
        })}
      </div>
    </div>
  )
}

import type { ExpenseCategory, PaymentMethod } from '@/lib/constants'

/** A Lucide icon per expense category (labels: t(`expenses.categories.${c}`)). */
export const CATEGORY_ICON: Record<ExpenseCategory, string> = {
  supplies: 'lucide:syringe',
  equipment: 'lucide:armchair',
  lab: 'lucide:flask-conical',
  rent: 'lucide:building-2',
  utilities: 'lucide:zap',
  salaries: 'lucide:hand-coins',
  maintenance: 'lucide:wrench',
  marketing: 'lucide:megaphone',
  other: 'lucide:receipt'
}

export const METHOD_ICON: Record<PaymentMethod, string> = {
  cash: 'lucide:banknote',
  card: 'lucide:credit-card',
  transfer: 'lucide:landmark',
  cheque: 'lucide:scroll-text'
}

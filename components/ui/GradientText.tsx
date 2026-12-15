'use client'

import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

interface GradientTextProps {
  textKey: string
  className?: string
}

const GradientText = ({ textKey, className }: GradientTextProps) => {
  const { t } = useTranslation()

  return (
    <span
      className={cn(
        'font-extrabold bg-gradient-to-t from-muted to-foreground bg-clip-text text-transparent p-1',
        className
      )}
    >
      {t(textKey)}
    </span>
  )
}

export default GradientText

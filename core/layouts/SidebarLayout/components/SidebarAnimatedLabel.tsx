'use client'

import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import useLanguage from '@/core/hooks/useLanguage'
import { cn } from '@/lib/utils'

interface SidebarAnimatedLabelProps {
  children: ReactNode
  fontWeight?: number
  noWrap?: boolean
  className?: string
  grow?: boolean
}

export default function SidebarAnimatedLabel({
  children,
  fontWeight,
  noWrap = true,
  className,
  grow = false
}: SidebarAnimatedLabelProps) {
  const { language } = useLanguage()
  const xDir = language === 'ar' ? 8 : -8

  return (
    <motion.div
      initial={{ opacity: 0, x: xDir }}
      animate={{ opacity: 1, x: 0, transition: { duration: 0.18, ease: 'easeOut' } }}
      exit={{ opacity: 0, x: xDir, transition: { duration: 0.15, ease: 'easeIn' } }}
      style={grow ? { flex: 1, minWidth: 0, overflow: 'hidden' } : { flexShrink: 0, overflow: 'hidden' }}
    >
      <span
        className={cn('text-sm', noWrap && 'truncate block', className)}
        style={{ fontWeight: fontWeight ?? undefined }}
      >
        {children}
      </span>
    </motion.div>
  )
}

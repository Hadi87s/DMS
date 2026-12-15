'use client'

import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Button, Tooltip } from '@/components/ui'
import { useSidebar } from '../SidebarContext'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import useLanguage from '@/core/hooks/useLanguage'
import { useIsMobile } from '@/core/hooks/useIsMobile'

interface SidebarLogoProps {
  logo?: ReactNode
  appName?: string
}

export default function SidebarLogo({ appName = 'Starship' }: SidebarLogoProps) {
  const { isCollapsed, setIsMobileOpen } = useSidebar()
  const isMobile = useIsMobile()
  const router = useRouter()
  const { language } = useLanguage()
  const xDir = language === 'ar' ? 16 : -16

  const [cmdKey, setCmdKey] = useState<string | null>(null)
  useEffect(() => {
    setCmdKey(/Mac|iPhone|iPad|iPod/i.test(navigator.userAgent) ? '⌘K' : 'Ctrl+K')
  }, [])

  return (
    <div
      className="flex flex-row items-center overflow-hidden flex-shrink-0 h-[52px] gap-[6px] px-4 border-b border-border cursor-pointer"
      onClick={() => router.push('/')}
    >
      <Tooltip isDisabled={!isCollapsed}>
        <Tooltip.Trigger>
          <div className="flex items-center justify-center flex-shrink-0 w-9 h-9">
            <Image src="/starship-mark.svg" alt={appName} width={36} height={36} style={{ display: 'block' }} />
          </div>
        </Tooltip.Trigger>
        <Tooltip.Content placement="right">{appName}</Tooltip.Content>
      </Tooltip>

      <AnimatePresence initial={false}>
        {(!isCollapsed || isMobile) && (
          <motion.div
            key="app-name"
            initial={{ opacity: 0, x: xDir }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: xDir }}
            transition={{ duration: 0.18, ease: 'easeInOut' }}
            style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}
          >
            <p className="text-sm font-bold truncate">{appName}</p>
            {cmdKey && (
              <span className="text-xs text-muted truncate block">{cmdKey} to search</span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {isMobile && (
        <Button
          isIconOnly
          variant="tertiary"
          className="flex-shrink-0 ml-auto w-7 h-7 min-w-0"
          onClick={e => {
            e.stopPropagation()
            setIsMobileOpen(false)
          }}
        >
          <X size={18} />
        </Button>
      )}
    </div>
  )
}

'use client'

import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Drawer, Button, Tooltip, useOverlayState } from '@/components/ui'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useSidebar } from './SidebarContext'
import SidebarLogo from './components/SidebarLogo'
import NavItems from './components/NavItems'
import SidebarFooter from './components/SidebarFooter'
import FavoritesSection from './components/FavoritesSection'
import { SidebarScrollArea } from './ui/SidebarStyledComponents'
import type { SidebarNavItems } from '@/core/layouts/types'
import useLanguage from '@/core/hooks/useLanguage'
import { useIsMobile } from '@/core/hooks/useIsMobile'

export const SIDEBAR_WIDTH = 260
export const SIDEBAR_COLLAPSED_WIDTH = 72

const sidebarVariants = {
  expanded: {
    width: SIDEBAR_WIDTH,
    transition: { type: 'tween' as const, duration: 0.3, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }
  },
  collapsed: {
    width: SIDEBAR_COLLAPSED_WIDTH,
    transition: { type: 'tween' as const, duration: 0.3, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }
  }
}

interface SidebarProps {
  navItems: SidebarNavItems
  logo?: ReactNode
  appName?: string
  footer?: ReactNode
  isRtl?: boolean
}

function SidebarContent({ navItems, logo, appName, footer, isRtl }: SidebarProps) {
  return (
    <div className={`flex flex-col h-full overflow-hidden bg-surface border-border ${isRtl ? 'border-l' : 'border-r'}`}>
      <SidebarLogo logo={logo} appName={appName} />
      <SidebarScrollArea>
        <FavoritesSection />
        <NavItems items={navItems} />
      </SidebarScrollArea>
      <SidebarFooter footer={footer} />
    </div>
  )
}

export function Sidebar({ navItems, logo, appName, footer }: SidebarProps) {
  const { t } = useTranslation()
  const { isCollapsed, isMobileOpen, setIsMobileOpen, toggleCollapsed } = useSidebar()
  const isMobile = useIsMobile()
  const { language } = useLanguage()
  const isRtl = language === 'ar'

  // v3 overlays are controlled through an overlay-state object (replaces v2's isOpen/onOpenChange).
  const drawerState = useOverlayState({ isOpen: isMobileOpen, onOpenChange: setIsMobileOpen })

  if (isMobile) {
    return (
      <Drawer state={drawerState}>
        <Drawer.Backdrop>
          <Drawer.Content placement={isRtl ? 'right' : 'left'}>
            <Drawer.Dialog className="p-0 w-[260px]">
              <SidebarContent navItems={navItems} logo={logo} appName={appName} footer={footer} isRtl={isRtl} />
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      </Drawer>
    )
  }

  return (
    <motion.div
      initial={isCollapsed ? 'collapsed' : 'expanded'}
      animate={isCollapsed ? 'collapsed' : 'expanded'}
      variants={sidebarVariants}
      style={{
        position: 'fixed',
        top: 0,
        bottom: 0,
        [isRtl ? 'right' : 'left']: 0,
        // Below HeroUI's overlay layer (z-50) so drawers/modals cover the sidebar,
        // but above page content. Navbar sits one step lower (z-30).
        zIndex: 40,
        overflow: 'visible',
        flexShrink: 0
      }}
    >
      <SidebarContent navItems={navItems} logo={logo} appName={appName} footer={footer} isRtl={isRtl} />

      <Tooltip>
        <Tooltip.Trigger>
          <Button
            isIconOnly
            variant="outline"
            size="sm"
            onPress={toggleCollapsed}
            className={`absolute top-[30px] ${isRtl ? '-left-3' : '-right-3'} z-10 flex h-6 w-6 min-h-0 min-w-0 items-center justify-center rounded-full border border-border bg-surface p-0 shadow-sm hover:bg-surface-secondary`}
          >
            {isCollapsed ? (
              isRtl ? <ChevronLeft size={14} /> : <ChevronRight size={14} />
            ) : isRtl ? (
              <ChevronRight size={14} />
            ) : (
              <ChevronLeft size={14} />
            )}
          </Button>
        </Tooltip.Trigger>
        <Tooltip.Content placement={isRtl ? 'left' : 'right'}>
          {isCollapsed ? t('nav.expand') : t('nav.collapse')}
        </Tooltip.Content>
      </Tooltip>
    </motion.div>
  )
}

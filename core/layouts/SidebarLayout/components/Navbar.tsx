'use client'

import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Languages, Menu as MenuIcon } from 'lucide-react'
import { Button, Dropdown, Tooltip, Label } from '@/components/ui'
import ThemeToggle from '@/components/common/ThemeToggle'
import useLanguage from '@/core/hooks/useLanguage'
import type { Locale } from '@/core/configs/i18n'
import { useSidebar } from '../SidebarContext'
import { SIDEBAR_WIDTH, SIDEBAR_COLLAPSED_WIDTH } from '../Sidebar'
import { useIsMobile } from '@/core/hooks/useIsMobile'
import { cn } from '@/lib/utils'

export const NAVBAR_HEIGHT = 52

interface NavbarProps {
  appBarRight?: React.ReactNode
}

export default function Navbar({ appBarRight }: NavbarProps) {
  const { t } = useTranslation()
  const { isCollapsed, toggleMobileOpen } = useSidebar()
  const isMobile = useIsMobile()
  const { language, handleLanguageChange } = useLanguage()
  const isRtl = language === 'ar'
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const sidebarOffset = isMobile ? 0 : isCollapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH

  return (
    <header
      className={cn(
        'fixed top-0 z-30 flex items-center justify-between direction-ltr px-4',
        'transition-[background-color,border-color] duration-300',
        scrolled
          ? 'bg-surface/75 backdrop-blur-md border-b border-border'
          : 'bg-transparent border-b border-transparent'
      )}
      style={{
        left: isRtl ? 0 : sidebarOffset,
        right: isRtl ? sidebarOffset : 0,
        height: NAVBAR_HEIGHT,
        transition: [
          'left 0.3s cubic-bezier(0.4,0,0.2,1)',
          'right 0.3s cubic-bezier(0.4,0,0.2,1)',
          'background-color 0.25s ease',
          'border-color 0.25s ease'
        ].join(', ')
      }}
    >
      {isMobile ? (
        <Button isIconOnly variant="tertiary" onPress={toggleMobileOpen} className="text-muted">
          <MenuIcon size={18} />
        </Button>
      ) : (
        <div />
      )}

      <div className="flex items-center gap-1">
        {appBarRight}
        <ThemeToggle />

        <Dropdown>
          <Tooltip>
            <Tooltip.Trigger>
              <Button isIconOnly variant="tertiary" aria-label={t('common.language')} className="text-muted hover:text-foreground">
                <Languages size={18} />
              </Button>
            </Tooltip.Trigger>
            <Tooltip.Content>{t('common.language')}</Tooltip.Content>
          </Tooltip>
          <Dropdown.Popover placement="bottom end">
            <Dropdown.Menu
              aria-label={t('common.language')}
              className="min-w-[130px]"
              selectionMode="single"
              selectedKeys={new Set([language])}
              onAction={key => handleLanguageChange(key as Locale)}
            >
              <Dropdown.Item id="en" textValue="English">
                <Dropdown.ItemIndicator />
                <Label>English</Label>
              </Dropdown.Item>
              <Dropdown.Item id="ar" textValue="العربية">
                <Dropdown.ItemIndicator />
                <Label>العربية</Label>
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>
    </header>
  )
}

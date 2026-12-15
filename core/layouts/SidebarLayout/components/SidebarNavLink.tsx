'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Chip, Tooltip } from '@/components/ui'
import { AnimatePresence, motion } from 'framer-motion'
import { useSidebar } from '../SidebarContext'
import SidebarAnimatedLabel from './SidebarAnimatedLabel'
import NavItemContextMenu from './NavItemContextMenu'
import { NavTooltipAnchor, NavItemRow, NavIconWrapper } from '../ui/SidebarStyledComponents'
import type { SidebarNavLink } from '@/core/layouts/types'
import Icon from '@/components/icon/Icon'
import useLanguage from '@/core/hooks/useLanguage'
import { useActiveRoute } from '../ActiveRouteContext'

interface Props {
  item: SidebarNavLink
  depth?: number
}

export default function SidebarNavLinkItem({ item, depth = 0 }: Props) {
  const router = useRouter()
  const { isCollapsed, setIsMobileOpen } = useSidebar()
  const { language } = useLanguage()
  const isRtl = language === 'ar'
  const [contextMenu, setContextMenu] = useState<{ top: number; left: number } | null>(null)

  const activePath = useActiveRoute()
  const isActive = item.path ? item.path === activePath : false

  const indentPx = 8 + depth * 16

  const handleClick = () => {
    if (item.disabled || !item.path) return
    setIsMobileOpen(false)
    if (item.externalLink) {
      window.open(item.path, item.openInNewTab ? '_blank' : '_self')
    } else {
      router.push(item.path)
    }
  }

  return (
    <>
      <Tooltip isDisabled={!isCollapsed}>
        <Tooltip.Trigger>
        <NavTooltipAnchor>
              <NavItemRow
                isActive={isActive}
                isDisabled={item.disabled}
                onClick={handleClick}
                onContextMenu={e => {
                  e.preventDefault()
                  setContextMenu({ top: e.clientY, left: e.clientX })
                }}
                role="button"
                tabIndex={item.disabled ? -1 : 0}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ' || e.code === 'Space') {
                    e.preventDefault()
                    handleClick()
                  }
                }}
                aria-current={isActive ? 'page' : undefined}
                aria-disabled={item.disabled}
                style={{
                  paddingLeft: isCollapsed ? '18px' : indentPx,
                  paddingRight: isCollapsed ? '18px' : 8
                }}
              >
                {item.icon && (
                  <NavIconWrapper>
                    {isCollapsed && item.badgeContent ? (
                      <div className="relative">
                        <Icon icon={item.icon} width={20} height={20} />
                        <span className="absolute -top-1 -right-1 min-w-[16px] h-4 rounded-full bg-accent text-accent-foreground text-[10px] font-bold flex items-center justify-center px-[3px]">
                          {item.badgeContent}
                        </span>
                      </div>
                    ) : (
                      <Icon icon={item.icon} width={20} height={20} />
                    )}
                  </NavIconWrapper>
                )}

                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <SidebarAnimatedLabel
                      key="label"
                      fontWeight={isActive ? 600 : 400}
                      className={isActive ? 'text-foreground' : 'text-muted'}
                    >
                      {item.title}
                    </SidebarAnimatedLabel>
                  )}
                </AnimatePresence>

                <AnimatePresence initial={false}>
                  {!isCollapsed && item.badgeContent && (
                    <motion.div
                      key="badge"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0, transition: { duration: 0.18 } }}
                      exit={{ opacity: 0, x: -8, transition: { duration: 0.15 } }}
                      style={{ flexShrink: 0 }}
                    >
                      <Chip color="accent" size="sm" className="text-[10px] h-4 px-1.5 min-w-[16px]">
                        {item.badgeContent}
                      </Chip>
                    </motion.div>
                  )}
                </AnimatePresence>
              </NavItemRow>
        </NavTooltipAnchor>
        </Tooltip.Trigger>
        <Tooltip.Content placement={isRtl ? 'left' : 'right'}>{item.title}</Tooltip.Content>
      </Tooltip>

      <NavItemContextMenu
        anchorPosition={contextMenu}
        onClose={() => setContextMenu(null)}
        item={{ path: item.path, title: item.title, icon: item.icon }}
      />
    </>
  )
}

'use client'

import type { SidebarNavItems } from '@/core/layouts/types'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { Button, Separator, Tooltip } from '@/components/ui'
import { useSidebar } from '../SidebarContext'
import NavItems from './NavItems'
import { SectionHeaderRow, NavCollapseGrid } from '../ui/SidebarStyledComponents'
import type { SidebarSection } from '@/core/layouts/types'
import useLanguage from '@/core/hooks/useLanguage'
import Icon from '@/components/icon/Icon'

interface Props {
  item: SidebarSection
}

export default function SidebarSectionItem({ item }: Props) {
  const { isCollapsed } = useSidebar()
  const router = useRouter()
  const { language } = useLanguage()
  const isRtl = language === 'ar'
  const [sectionOpen, setSectionOpen] = useState(!(item.defaultCollapsed ?? false))
  const [hovered, setHovered] = useState(false)

  const handleActionClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (item.path) router.push(item.path)
  }

  const itemsHidden = !isCollapsed && !sectionOpen

  return (
    <div>
      {/* Fixed-height relative wrapper: header/divider crossfade via absolute overlay so both
          can briefly coexist during the transition without adding to layout height (no "gap"). */}
      <div className="relative h-9">
        <AnimatePresence initial={false}>
          {isCollapsed && (
            <motion.div
              key="section-divider"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.2, delay: 0.15 } }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              className="absolute inset-0 flex items-center px-4"
            >
              <Separator className="w-full" />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {!isCollapsed && (
            <motion.div
              key="section-header"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.18 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              className="absolute inset-0"
              style={{ overflow: 'hidden' }}
            >
              <SectionHeaderRow
                className="h-9"
                onClick={() => setSectionOpen(v => !v)}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                role="button"
                tabIndex={0}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ' || e.code === 'Space') {
                    e.preventDefault()
                    setSectionOpen(v => !v)
                  }
                }}
              >
                <span className="flex-1 text-xs font-semibold uppercase tracking-[0.8px] text-muted truncate">
                  {item.sectionTitle}
                </span>

                <motion.div
                  animate={{ opacity: hovered || !sectionOpen ? 1 : 0, rotate: sectionOpen ? 0 : -90 }}
                  transition={{ duration: 0.15 }}
                  style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}
                >
                  <ChevronDown size={12} />
                </motion.div>

                {item.icon && item.path && (
                  <Tooltip isDisabled={!item.tooltip}>
                    <Tooltip.Trigger>
                      <Button
                        isIconOnly
                        variant="outline"
                        size="sm"
                        className="w-6 h-6 min-w-0 border-accent text-accent hover:bg-accent hover:text-accent-foreground p-0"
                        onClick={handleActionClick}
                      >
                        <Icon icon={item.icon} width={14} height={14} />
                      </Button>
                    </Tooltip.Trigger>
                    <Tooltip.Content placement={isRtl ? 'left' : 'right'}>{item.tooltip ?? ''}</Tooltip.Content>
                  </Tooltip>
                )}
              </SectionHeaderRow>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <NavCollapseGrid isHidden={itemsHidden}>
        {/* flex-col guarantees items always stack vertically, regardless of ancestor layout */}
        <div className="flex flex-col" style={{ overflow: 'hidden' }}>
          <NavItems items={item.items as SidebarNavItems} depth={0} stagger={false} />
        </div>
      </NavCollapseGrid>
    </div>
  )
}

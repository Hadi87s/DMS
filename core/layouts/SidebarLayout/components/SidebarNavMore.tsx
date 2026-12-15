'use client'

import { useRouter } from 'next/navigation'
import { AnimatePresence } from 'framer-motion'
import { MoreHorizontal } from 'lucide-react'
import Icon from '@/components/icon/Icon'
import { Tooltip } from '@/components/ui'
import { useSidebar } from '../SidebarContext'
import SidebarAnimatedLabel from './SidebarAnimatedLabel'
import { NavTooltipAnchor, NavItemRow, NavIconWrapper } from '../ui/SidebarStyledComponents'
import type { SidebarNavMore } from '@/core/layouts/types'
import useLanguage from '@/core/hooks/useLanguage'

interface Props {
  item: SidebarNavMore
}

export default function SidebarNavMoreItem({ item }: Props) {
  const { isCollapsed } = useSidebar()
  const router = useRouter()
  const { language } = useLanguage()
  const isRtl = language === 'ar'

  const handleClick = () => {
    if (item.path) router.push(item.path)
  }

  const tooltipTitle = isCollapsed ? (item.tooltip ?? item.title) : (item.tooltip ?? '')

  return (
    <Tooltip isDisabled={!tooltipTitle}>
      <Tooltip.Trigger>
      <NavTooltipAnchor>
            <NavItemRow
              onClick={handleClick}
              role="button"
              tabIndex={0}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ' || e.code === 'Space') {
                  e.preventDefault()
                  handleClick()
                }
              }}
              style={{
                paddingLeft: isCollapsed ? '18px' : 8,
                paddingRight: isCollapsed ? '18px' : 8
              }}
              className="text-muted"
            >
              <NavIconWrapper>
                {item.icon ? <Icon icon={item.icon} width={20} height={20} /> : <MoreHorizontal size={20} />}
              </NavIconWrapper>

              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <SidebarAnimatedLabel key="label">{item.title}</SidebarAnimatedLabel>
                )}
              </AnimatePresence>
            </NavItemRow>
      </NavTooltipAnchor>
      </Tooltip.Trigger>
      <Tooltip.Content placement={isRtl ? 'left' : 'right'}>{tooltipTitle}</Tooltip.Content>
    </Tooltip>
  )
}

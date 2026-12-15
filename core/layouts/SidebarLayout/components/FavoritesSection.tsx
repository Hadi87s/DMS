'use client'

import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Button, Separator } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { useFavorites } from '../FavoritesContext'
import { useSidebar } from '../SidebarContext'
import { NavIconWrapper, NavItemRow } from '../ui/SidebarStyledComponents'
import SidebarAnimatedLabel from './SidebarAnimatedLabel'

export default function FavoritesSection() {
  const { t } = useTranslation()
  const router = useRouter()
  const { pinnedItems, unpinItem } = useFavorites()
  const { isCollapsed } = useSidebar()

  if (pinnedItems.length === 0) return null

  return (
    <>
      <div className="px-3 pt-3 pb-1">
        {!isCollapsed && (
          <span className="text-xs uppercase font-semibold tracking-[0.08em] text-muted">
            {t('nav.pinned')}
          </span>
        )}
      </div>

      <AnimatePresence initial={false}>
        {pinnedItems.map(item => (
          <motion.div
            key={item.path}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
          >
            <NavItemRow
              onClick={() => router.push(item.path)}
              role="button"
              tabIndex={0}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ' || e.code === 'Space') {
                  e.preventDefault()
                  router.push(item.path)
                }
              }}
              style={{
                paddingLeft: isCollapsed ? '18px' : 8,
                paddingRight: isCollapsed ? '18px' : 8
              }}
              className="group relative"
            >
              {item.icon && (
                <NavIconWrapper>
                  <Icon icon={item.icon} width={20} height={20} />
                </NavIconWrapper>
              )}

              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <SidebarAnimatedLabel key="label" grow>
                    {item.title}
                  </SidebarAnimatedLabel>
                )}
              </AnimatePresence>

              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <motion.div
                    key="unpin"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{ flexShrink: 0 }}
                  >
                    <Button
                      isIconOnly
                      variant="tertiary"
                      className="opacity-0 group-hover:opacity-100 transition-opacity w-5 h-5 min-w-0 p-0"
                      onClick={e => {
                        e.stopPropagation()
                        unpinItem(item.path)
                      }}
                      aria-label={`Unpin ${item.title}`}
                    >
                      <X size={14} />
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </NavItemRow>
          </motion.div>
        ))}
      </AnimatePresence>

      <Separator className="my-1 mx-3 w-auto" />
    </>
  )
}

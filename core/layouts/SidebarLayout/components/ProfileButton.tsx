'use client'

import { Avatar, Tooltip, Dropdown, Label, Header } from '@/components/ui'
import { LogOut, MoreVertical, KeyRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/core/context/AuthContext'
import { useSidebar } from '../SidebarContext'
import { initials as toInitials } from '@/lib/format'
import { cn } from '@/lib/utils'

const SIDEBAR_TRANSITION = '0.3s cubic-bezier(0.4,0,0.2,1)'

export default function ProfileButton() {
  const { logout, user } = useAuth()
  const { isCollapsed } = useSidebar()
  const router = useRouter()

  const { t } = useTranslation()
  const name = user?.name ?? ''
  const email = user?.email ?? ''
  const roleLabel = user?.role ? t(`common.role.${user.role}`) : ''
  const initials = toInitials(name)

  const handleProfile = () => router.push('/account')
  const handleLogout = async () => { await logout() }

  const handleAction = (key: React.Key) => {
    if (key === 'profile') handleProfile()
    else if (key === 'logout') handleLogout()
  }

  return (
    <div className="p-3">
      <Dropdown>
        <Tooltip isDisabled={!isCollapsed}>
          <Tooltip.Trigger className="w-full">
            <Dropdown.Trigger
              className={cn(
                'flex items-center overflow-hidden py-2 h-auto w-full justify-start cursor-pointer rounded-[var(--app-radius)] border border-border',
                'bg-accent/5 transition-shadow duration-200',
                'hover:shadow-md hover:border-accent',
                isCollapsed ? 'px-2 gap-0' : 'px-3 gap-3'
              )}
              style={{ transition: `gap ${SIDEBAR_TRANSITION}, padding ${SIDEBAR_TRANSITION}, box-shadow 0.2s, border-color 0.2s` }}
            >
              <Avatar className="w-[34px] h-[34px] flex-shrink-0 bg-accent">
                <Avatar.Fallback className="text-accent-foreground text-xs font-bold">{initials}</Avatar.Fallback>
              </Avatar>

              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <motion.div
                    key="profile-text"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.15, delay: 0.14 } }}
                    exit={{ opacity: 0, transition: { duration: 0.1 } }}
                    style={{ overflow: 'hidden', minWidth: 0, flex: 1 }}
                  >
                    <p className="text-sm font-semibold truncate text-start"><bdi>{name}</bdi></p>
                    <p className="text-xs text-muted truncate text-start">{roleLabel}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <motion.div
                    key="profile-icon"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.4, transition: { duration: 0.15, delay: 0.12 } }}
                    exit={{ opacity: 0, transition: { duration: 0.08 } }}
                    style={{ flexShrink: 0, display: 'flex' }}
                  >
                    <MoreVertical size={14} />
                  </motion.div>
                )}
              </AnimatePresence>
            </Dropdown.Trigger>
          </Tooltip.Trigger>
          <Tooltip.Content placement="right">{`${name} — ${email}`}</Tooltip.Content>
        </Tooltip>

        <Dropdown.Popover placement="top end">
          <Dropdown.Menu aria-label={t('nav.profileMenu')} className="min-w-[210px]" onAction={handleAction}>
            <Dropdown.Section>
              <Header className="px-2 pt-1 pb-2">
                <p className="text-sm font-semibold truncate"><bdi>{name}</bdi></p>
                <p className="text-xs text-muted truncate">{email}</p>
              </Header>
              <Dropdown.Item id="profile" className="py-2 gap-2">
                <KeyRound size={16} />
                <Label className="text-sm">{t('nav.account')}</Label>
              </Dropdown.Item>
              <Dropdown.Item id="logout" variant="danger" className="py-2 gap-2">
                <LogOut size={16} />
                <Label className="text-sm">{t('nav.logout')}</Label>
              </Dropdown.Item>
            </Dropdown.Section>
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
    </div>
  )
}

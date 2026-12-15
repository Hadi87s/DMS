'use client'

import { Dropdown, Label, Separator } from '@/components/ui'
import { useTranslation } from 'react-i18next'
import { ExternalLink, Link, Pin, PinOff } from 'lucide-react'
import { useFavorites } from '../FavoritesContext'

interface NavItemContextMenuProps {
  anchorPosition: { top: number; left: number } | null
  onClose: () => void
  item: { path?: string; title: string; icon?: string }
}

export default function NavItemContextMenu({ anchorPosition, onClose, item }: NavItemContextMenuProps) {
  const { t } = useTranslation()
  const { pinItem, unpinItem, isPinned } = useFavorites()
  const pinned = item.path ? isPinned(item.path) : false
  const hasPath = Boolean(item.path)

  const handleOpenNewTab = () => {
    window.open(item.path, '_blank')
    onClose()
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.origin + item.path)
    onClose()
  }

  const handlePinToggle = () => {
    if (!item.path) return
    if (pinned) {
      unpinItem(item.path)
    } else {
      pinItem({ path: item.path, title: item.title, icon: item.icon })
    }
    onClose()
  }

  const handleAction = (key: React.Key) => {
    if (key === 'openNewTab') handleOpenNewTab()
    else if (key === 'copyLink') handleCopyLink()
    else if (key === 'pinToggle') handlePinToggle()
  }

  if (!anchorPosition) return null

  return (
    <Dropdown isOpen={anchorPosition !== null} onOpenChange={open => !open && onClose()}>
      <Dropdown.Trigger
        aria-hidden
        style={{
          position: 'fixed',
          top: anchorPosition.top,
          left: anchorPosition.left,
          width: 0,
          height: 0,
          minWidth: 0,
          padding: 0
        }}
      />
      <Dropdown.Popover placement="bottom start">
        <Dropdown.Menu
          aria-label={t('nav.itemActions')}
          onAction={handleAction}
          disabledKeys={hasPath ? [] : ['pinToggle']}
        >
          {hasPath ? (
            <Dropdown.Item id="openNewTab" textValue={t('nav.openNewTab')}>
              <ExternalLink size={16} />
              <Label>{t('nav.openNewTab')}</Label>
            </Dropdown.Item>
          ) : null}
          {hasPath ? (
            <Dropdown.Item id="copyLink" textValue={t('nav.copyLink')}>
              <Link size={16} />
              <Label>{t('nav.copyLink')}</Label>
            </Dropdown.Item>
          ) : null}
          {hasPath ? <Separator /> : null}
          <Dropdown.Item id="pinToggle" textValue={pinned ? t('nav.unpin') : t('nav.pin')}>
            {pinned ? <PinOff size={16} /> : <Pin size={16} />}
            <Label>{pinned ? t('nav.unpin') : t('nav.pin')}</Label>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}

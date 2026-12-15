'use client'

import { Dropdown, Label, Separator } from '@/components/ui'
import { ExternalLink, Link, Pin, PinOff } from 'lucide-react'
import { useFavorites } from '../FavoritesContext'

interface NavItemContextMenuProps {
  anchorPosition: { top: number; left: number } | null
  onClose: () => void
  item: { path?: string; title: string; icon?: string }
}

export default function NavItemContextMenu({ anchorPosition, onClose, item }: NavItemContextMenuProps) {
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
          aria-label="Navigation item actions"
          onAction={handleAction}
          disabledKeys={hasPath ? [] : ['pinToggle']}
        >
          {hasPath ? (
            <Dropdown.Item id="openNewTab" textValue="Open in new tab">
              <ExternalLink size={16} />
              <Label>Open in new tab</Label>
            </Dropdown.Item>
          ) : null}
          {hasPath ? (
            <Dropdown.Item id="copyLink" textValue="Copy link">
              <Link size={16} />
              <Label>Copy link</Label>
            </Dropdown.Item>
          ) : null}
          {hasPath ? <Separator /> : null}
          <Dropdown.Item id="pinToggle" textValue={pinned ? 'Unpin' : 'Pin to sidebar'}>
            {pinned ? <PinOff size={16} /> : <Pin size={16} />}
            <Label>{pinned ? 'Unpin' : 'Pin to sidebar'}</Label>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}

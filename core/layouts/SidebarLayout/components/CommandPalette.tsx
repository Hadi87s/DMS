'use client'

import { useState, useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Icon from '@/components/icon/Icon'
import { useTranslation } from 'react-i18next'
import { Modal, InputGroup, ListBox, Label, useOverlayState } from '@/components/ui'
import { SidebarUtils } from '../utils/SidebarUtils'
import type { SidebarNavItems } from '@/core/layouts/types'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  navItems: SidebarNavItems
}

export default function CommandPalette({ open, onClose, navItems }: CommandPaletteProps) {
  const { t } = useTranslation()
  const router = useRouter()
  const [query, setQuery] = useState('')

  // v3 overlays are driven by an overlay-state object (replaces v2's isOpen/onOpenChange).
  const state = useOverlayState({ isOpen: open, onOpenChange: isOpen => !isOpen && onClose() })

  const items = useMemo(() => SidebarUtils.flattenNavItems(navItems), [navItems])

  useEffect(() => {
    if (open) setQuery('')
  }, [open])

  const filtered = useMemo(
    () => (query.trim() === '' ? items : items.filter(i => i.title.toLowerCase().includes(query.toLowerCase()))),
    [items, query]
  )

  const handleSelect = (path: string) => {
    router.push(path)
    onClose()
  }

  return (
    <Modal state={state}>
      <Modal.Backdrop>
        <Modal.Container placement="top" scroll="inside">
          <Modal.Dialog>
            <Modal.Body className="p-0">
              <InputGroup className="w-full">
                <InputGroup.Prefix>
                  <Icon icon="lucide:search" width={18} height={18} className="text-muted" />
                </InputGroup.Prefix>
                <InputGroup.Input
                  autoFocus
                  placeholder={t('nav.searchPlaceholder')}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </InputGroup>

              {filtered.length === 0 ? (
                <div className="px-3 py-6 text-center text-sm text-muted">{t('common.noResults')}</div>
              ) : (
                <ListBox
                  aria-label={t('nav.navigation')}
                  onAction={key => handleSelect(String(key))}
                  className="max-h-[320px] overflow-y-auto"
                >
                  {filtered.map(item => (
                    <ListBox.Item key={item.path} id={item.path} textValue={item.title}>
                      {item.icon ? (
                        <span className="flex-shrink-0 flex items-center">
                          <Icon icon={item.icon} width={18} height={18} />
                        </span>
                      ) : null}
                      <Label className="flex-1 min-w-0 truncate text-sm">{item.title}</Label>
                      <span className="flex-shrink-0 text-xs text-muted truncate max-w-[160px]">{item.path}</span>
                    </ListBox.Item>
                  ))}
                </ListBox>
              )}
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}

'use client'

import { Sun, Moon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button, Tooltip } from '@/components/ui'
import { useToggleMode } from '@/core/hooks/useToggleMode'

export default function ThemeToggle() {
  const { t } = useTranslation()
  const { mode, toggleMode } = useToggleMode()
  const isDark = mode === 'dark'
  const label = isDark ? t('common.lightMode') : t('common.darkMode')

  return (
    <Tooltip>
      <Tooltip.Trigger>
        <Button
          isIconOnly
          variant="ghost"
          size="sm"
          aria-label={label}
          onPress={toggleMode}
          className="text-muted-foreground hover:text-foreground"
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </Button>
      </Tooltip.Trigger>
      <Tooltip.Content placement="bottom">{label}</Tooltip.Content>
    </Tooltip>
  )
}

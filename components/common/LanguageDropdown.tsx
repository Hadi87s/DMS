'use client'

import { useTranslation } from 'react-i18next'
import { Languages } from 'lucide-react'
import { Button, Dropdown, Label } from '@/components/ui'
import { Locale } from '../../core/configs/i18n'
import useLanguage from '../../core/hooks/useLanguage'

export default function LanguageDropdown() {
  const { t } = useTranslation()
  const { language, handleLanguageChange } = useLanguage()

  return (
    <Dropdown>
      <Button variant="ghost" className="gap-2 text-foreground">
        <Languages size={18} className="text-muted-foreground" />
        {language === 'ar' ? t('common.arabic') : t('common.english')}
      </Button>
      <Dropdown.Popover>
        <Dropdown.Menu
          aria-label="Language"
          selectionMode="single"
          selectedKeys={[language]}
          onAction={key => handleLanguageChange(String(key) as Locale)}
        >
          <Dropdown.Item id="en" textValue="English">
            <Dropdown.ItemIndicator />
            <span className="font-bold text-xs text-accent">EN</span>
            <Label>{t('common.english')}</Label>
          </Dropdown.Item>
          <Dropdown.Item id="ar" textValue="Arabic">
            <Dropdown.ItemIndicator />
            <span className="font-bold text-xs text-accent">AR</span>
            <Label>{t('common.arabic')}</Label>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}

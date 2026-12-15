'use client'

import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ComboBox, Description, FieldError, Input, Label, ListBox } from '@/components/ui'
import Money from '@/components/kit/Money'
import { useProcedures } from '@/lib/api/lookups'
import { PROCEDURE_CATEGORIES } from '@/lib/constants'
import useLanguage from '@/core/hooks/useLanguage'
import type { Procedure } from '@/lib/types'

/**
 * Treatment name: pick from the clinic price list (ordered by category, searchable in Arabic and
 * English) or type any name. Picking calls onPick with the procedure; typing calls onType.
 */
export default function ProcedureCombo({
  name,
  procedureId,
  onPick,
  onType,
  error,
  autoFocus
}: {
  name: string
  procedureId: number | null
  onPick: (p: Procedure) => void
  onType: (name: string) => void
  error?: string
  autoFocus?: boolean
}) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const procedures = useProcedures()
  const [typing, setTyping] = useState(false)
  const label = (p: Procedure) => (language === 'en' ? p.nameEn || p.nameAr : p.nameAr)

  const active = useMemo(() => (procedures.data ?? []).filter(p => p.active || p.id === procedureId), [procedures.data, procedureId])
  const term = typing ? name.trim().toLowerCase() : ''
  const filtered = term ? active.filter(p => p.nameAr.toLowerCase().includes(term) || p.nameEn.toLowerCase().includes(term)) : active
  const groups = PROCEDURE_CATEGORIES.map(c => ({ c, items: filtered.filter(p => p.category === c) })).filter(g => g.items.length)

  return (
    <ComboBox
      className='w-full'
      isInvalid={!!error}
      isRequired
      allowsCustomValue
      allowsEmptyCollection
      menuTrigger='focus'
      inputValue={name}
      onInputChange={v => {
        // Picking an item also sets the input to its name: treat an exact name as that item.
        const match = active.find(p => label(p) === v)
        if (match) {
          setTyping(false)
          if (match.id !== procedureId) onPick(match)
          return
        }
        setTyping(true)
        onType(v)
      }}
      selectedKey={procedureId ? String(procedureId) : null}
      onSelectionChange={key => {
        if (key == null) return
        const p = active.find(x => String(x.id) === String(key))
        if (p && p.id !== procedureId) {
          setTyping(false)
          onPick(p)
        }
      }}
      onOpenChange={open => !open && setTyping(false)}
    >
      <Label>{t('treatments.fields.procedure')}</Label>
      <ComboBox.InputGroup>
        <Input placeholder={t('treatments.fields.procedurePlaceholder')} autoFocus={autoFocus} />
        <ComboBox.Trigger />
      </ComboBox.InputGroup>
      {!error && <Description>{t('treatments.fields.procedureHint')}</Description>}
      <ComboBox.Popover className='max-h-80'>
        <ListBox
          renderEmptyState={() => <div className='px-3 py-3 text-sm text-muted'>{name.trim() ? t('treatments.fields.customName', { name: name.trim() }) : t('common.noResults')}</div>}
        >
          {groups.flatMap(g =>
            g.items.map((p, i) => (
              <ListBox.Item key={p.id} id={String(p.id)} textValue={label(p)} className={i === 0 ? 'mt-1' : undefined}>
                <div className='flex w-full items-center justify-between gap-3'>
                  <div className='flex min-w-0 flex-col'>
                    <span className='truncate'>{label(p)}</span>
                    <span className='text-[11px] text-muted'>{t(`treatments.category.${g.c}`)}</span>
                  </div>
                  <Money value={p.defaultPrice} className='text-xs text-muted' />
                </div>
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))
          )}
        </ListBox>
      </ComboBox.Popover>
      <FieldError>{error ? t(error) : null}</FieldError>
    </ComboBox>
  )
}

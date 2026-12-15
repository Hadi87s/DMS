'use client'

import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Chip, DataTable, ListBox, Select, toast, type DataTableColumn } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import Money from '@/components/kit/Money'
import ConfirmDialog from '@/components/kit/ConfirmDialog'
import ProcedureForm from './ProcedureForm'
import SwitchField from './SwitchField'
import { PROCEDURE_CATEGORIES } from '@/lib/constants'
import { useProcedures } from '@/lib/api/lookups'
import { useDeleteProcedure, useSaveProcedure } from '@/lib/api/settings'
import { errorMessage } from '@/lib/api'
import useLanguage from '@/core/hooks/useLanguage'
import { useIsMobile } from '@/core/hooks/useIsMobile'
import type { Procedure } from '@/lib/types'

/** The price list: procedures with their usual price. Treatments start from these prices. */
export default function PricesTab() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const nameOf = (p: Procedure) => (language === 'en' ? p.nameEn : p.nameAr)
  const isMobile = useIsMobile(640)
  const procedures = useProcedures()
  const save = useSaveProcedure()
  const del = useDeleteProcedure()
  const [category, setCategory] = useState('all')
  const [editing, setEditing] = useState<Procedure | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<Procedure | null>(null)

  const rows = useMemo(() => {
    const all = procedures.data ?? []
    return category === 'all' ? all : all.filter(p => p.category === category)
  }, [procedures.data, category])

  const openForm = (p: Procedure | null) => {
    setEditing(p)
    setFormOpen(true)
  }

  const toggleActive = async (p: Procedure, active: boolean) => {
    try {
      await save.mutateAsync({ id: p.id, data: { nameAr: p.nameAr, nameEn: p.nameEn, category: p.category, defaultPrice: p.defaultPrice, active } })
      toast.success(active ? t('settings.prices.activated', { name: nameOf(p) }) : t('settings.prices.archivedOne', { name: nameOf(p) }))
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  }

  const onDelete = async () => {
    if (!deleting) return
    try {
      const res = await del.mutateAsync(deleting.id)
      if (res.archived) toast.warning(t('settings.prices.archivedInstead', { count: res.treatments }))
      else toast.success(t('settings.prices.deleted'))
      setDeleting(null)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  }

  const nameCol: DataTableColumn<Procedure> = {
    key: 'name',
    label: t('settings.prices.name'),
    sortable: true,
    hideable: false,
    getValue: p => `${nameOf(p)} ${p.nameAr} ${p.nameEn}`,
    render: p => (
      <div className='flex min-w-0 flex-col gap-0.5'>
        <span className={p.active ? 'font-medium text-foreground' : 'text-muted line-through decoration-muted/50'}>{nameOf(p)}</span>
        <span className='text-xs text-muted'>
          <bdi dir={language === 'en' ? 'rtl' : 'ltr'}>{language === 'en' ? p.nameAr : p.nameEn}</bdi> · {t(`settings.categories.${p.category}`)}
        </span>
      </div>
    )
  }

  const allColumns: DataTableColumn<Procedure>[] = [
    {
      key: 'nameAr',
      label: t('settings.prices.nameAr'),
      sortable: true,
      hideable: false,
      getValue: p => `${p.nameAr} ${p.nameEn}`,
      render: p => <span className={p.active ? 'font-medium text-foreground' : 'text-muted line-through decoration-muted/50'}>{p.nameAr}</span>
    },
    {
      key: 'nameEn',
      label: t('settings.prices.nameEn'),
      sortable: true,
      render: p => (
        <bdi dir='ltr' className={p.active ? 'text-foreground' : 'text-muted'}>
          {p.nameEn}
        </bdi>
      )
    },
    {
      key: 'category',
      label: t('settings.prices.category'),
      sortable: true,
      getValue: p => PROCEDURE_CATEGORIES.indexOf(p.category) * 1e7 + p.sort * 1e3 + p.id,
      render: p => (
        <Chip size='sm' variant='soft'>
          {t(`settings.categories.${p.category}`)}
        </Chip>
      )
    },
    {
      key: 'defaultPrice',
      label: t('settings.prices.defaultPrice'),
      sortable: true,
      align: 'end',
      render: p => <Money value={p.defaultPrice} className='font-medium' />
    },
    {
      key: 'active',
      label: t('settings.prices.active'),
      sortable: true,
      getValue: p => (p.active ? 1 : 0),
      render: p => (
        <SwitchField
          isSelected={p.active}
          onChange={v => toggleActive(p, v)}
          isDisabled={save.isPending}
          aria-label={t('settings.prices.activeLabel')}
        />
      )
    },
    {
      key: 'actions',
      label: t('common.actions'),
      align: 'end',
      hideable: false,
      pinned: 'end',
      render: p => (
        <div className='flex justify-end gap-1'>
          <Button isIconOnly size='sm' variant='ghost' aria-label={t('common.edit')} onPress={() => openForm(p)}>
            <Icon icon='lucide:pencil' fontSize={16} />
          </Button>
          <Button isIconOnly size='sm' variant='ghost' aria-label={t('common.delete')} onPress={() => setDeleting(p)} className='text-danger'>
            <Icon icon='lucide:trash-2' fontSize={16} />
          </Button>
        </div>
      )
    }
  ]
  // Phones: one name column (both names + category); edit and delete from the form.
  const columns = isMobile ? [nameCol, ...allColumns.filter(c => c.key === 'defaultPrice' || c.key === 'active')] : allColumns

  return (
    <div className='flex flex-col gap-3'>
      <p className='text-sm text-muted'>{t('settings.prices.intro')}</p>
      <DataTable
        aria-label={t('settings.tabs.prices')}
        rows={rows}
        getRowKey={p => p.id}
        columns={columns}
        pageSize={20}
        isLoading={procedures.isLoading}
        searchPlaceholder={t('settings.prices.search')}
        columnToggle={false}
        defaultSort={isMobile ? undefined : { column: 'category', direction: 'ascending' }}
        onRowAction={p => openForm(p)}
        emptyContent={<span className='text-sm text-muted'>{t('settings.prices.empty')}</span>}
        toolbarStart={
          <Select aria-label={t('settings.prices.category')} className='w-48' selectedKey={category} onSelectionChange={k => setCategory(String(k ?? 'all'))}>
            <Select.Trigger className='h-8 min-h-8'>
              <Icon icon='lucide:list-checks' fontSize={14} className='text-muted' />
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {['all', ...PROCEDURE_CATEGORIES].map(c => (
                  <ListBox.Item key={c} id={c} textValue={c === 'all' ? t('settings.prices.allCategories') : t(`settings.categories.${c}`)}>
                    {c === 'all' ? t('settings.prices.allCategories') : t(`settings.categories.${c}`)}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>
        }
        toolbarEnd={
          <Button variant='primary' size='sm' className='gap-1.5' onPress={() => openForm(null)}>
            <Icon icon='lucide:plus' fontSize={16} />
            {t('settings.prices.add')}
          </Button>
        }
      />

      <ProcedureForm
        isOpen={formOpen}
        onOpenChange={setFormOpen}
        procedure={editing}
        onDelete={p => {
          setFormOpen(false)
          setDeleting(p)
        }}
      />
      <ConfirmDialog
        isOpen={!!deleting}
        onOpenChange={o => !o && setDeleting(null)}
        title={t('settings.prices.deleteTitle', { name: deleting ? nameOf(deleting) : '' })}
        body={t('settings.prices.deleteBody')}
        onConfirm={onDelete}
        isPending={del.isPending}
      />
    </div>
  )
}

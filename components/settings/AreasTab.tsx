'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, DataTable, Dropdown, Label, toast, type DataTableColumn } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import ConfirmDialog from '@/components/kit/ConfirmDialog'
import CityForm from './CityForm'
import MergeCityDialog from './MergeCityDialog'
import { useCities } from '@/lib/api/lookups'
import { useDeleteCity } from '@/lib/api/settings'
import { errorMessage } from '@/lib/api'
import { cityName } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import { useIsMobile } from '@/core/hooks/useIsMobile'
import type { City } from '@/lib/types'

/** Places patients live in. Clean names here = a true picture in "where do patients come from". */
export default function AreasTab() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const isMobile = useIsMobile(640)
  const cities = useCities()
  const del = useDeleteCity()
  const all = cities.data ?? []
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<City | null>(null)
  const [merging, setMerging] = useState<{ city: City; mode: 'merge' | 'delete' } | null>(null)
  const [deleting, setDeleting] = useState<City | null>(null)

  const openForm = (c: City | null) => {
    setEditing(c)
    setFormOpen(true)
  }

  const askDelete = (c: City) => {
    if ((c.patientCount ?? 0) > 0) setMerging({ city: c, mode: 'delete' })
    else setDeleting(c)
  }

  const onDelete = async () => {
    if (!deleting) return
    try {
      await del.mutateAsync({ id: deleting.id })
      toast.success(t('settings.areas.deleted'))
      setDeleting(null)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  }

  const onAction = (c: City, key: string) => {
    if (key === 'rename') openForm(c)
    if (key === 'merge') setMerging({ city: c, mode: 'merge' })
    if (key === 'delete') askDelete(c)
  }

  const nameCol: DataTableColumn<City> = {
    key: 'name',
    label: t('settings.areas.name'),
    sortable: true,
    hideable: false,
    getValue: c => `${c.nameAr} ${c.nameEn ?? ''}`,
    render: c => (
      <div className='flex min-w-0 flex-col gap-0.5'>
        <span className='font-medium text-foreground'>{c.nameAr}</span>
        {c.nameEn ? (
          <bdi dir='ltr' className='text-xs text-muted'>
            {c.nameEn}
          </bdi>
        ) : (
          <span className='text-xs text-muted'>—</span>
        )}
      </div>
    )
  }

  const allColumns: DataTableColumn<City>[] = [
    {
      key: 'nameAr',
      label: t('settings.areas.nameAr'),
      sortable: true,
      hideable: false,
      getValue: c => `${c.nameAr} ${c.nameEn ?? ''}`,
      render: c => (
        <span className='inline-flex items-center gap-2 font-medium text-foreground'>
          <Icon icon='lucide:map-pin' fontSize={14} className='shrink-0 text-muted' />
          {c.nameAr}
        </span>
      )
    },
    {
      key: 'nameEn',
      label: t('settings.areas.nameEn'),
      sortable: true,
      getValue: c => c.nameEn ?? '',
      render: c =>
        c.nameEn ? (
          <bdi dir='ltr'>{c.nameEn}</bdi>
        ) : (
          <button type='button' className='text-xs text-accent hover:underline' onClick={() => openForm(c)}>
            {t('settings.areas.addEnglish')}
          </button>
        )
    },
    {
      key: 'patientCount',
      label: t('settings.areas.patients'),
      sortable: true,
      align: 'end',
      getValue: c => c.patientCount ?? 0,
      render: c => (c.patientCount ? <span className='tabular font-medium'>{c.patientCount}</span> : <span className='text-muted'>0</span>)
    },
    {
      key: 'actions',
      label: t('common.actions'),
      align: 'end',
      hideable: false,
      pinned: 'end',
      render: c => (
        <div className='flex justify-end'>
          <Dropdown>
            <Button isIconOnly size='sm' variant='ghost' aria-label={t('common.more')}>
              <Icon icon='lucide:ellipsis-vertical' fontSize={17} />
            </Button>
            <Dropdown.Popover placement='bottom end'>
              <Dropdown.Menu aria-label={t('common.actions')} onAction={k => onAction(c, String(k))}>
                <Dropdown.Item id='rename' textValue={t('settings.areas.rename')} className='gap-2'>
                  <Icon icon='lucide:pencil' fontSize={16} />
                  <Label>{t('settings.areas.rename')}</Label>
                </Dropdown.Item>
                <Dropdown.Item id='merge' textValue={t('settings.areas.merge')} className='gap-2'>
                  <Icon icon='lucide:git-merge' fontSize={16} />
                  <Label>{t('settings.areas.merge')}</Label>
                </Dropdown.Item>
                <Dropdown.Item id='delete' textValue={t('common.delete')} variant='danger' className='gap-2'>
                  <Icon icon='lucide:trash-2' fontSize={16} />
                  <Label>{t('common.delete')}</Label>
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
        </div>
      )
    }
  ]
  const columns = isMobile ? [nameCol, ...allColumns.filter(c => c.key === 'patientCount' || c.key === 'actions')] : allColumns

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex items-start gap-2.5 rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-muted'>
        <Icon icon='lucide:chart-pie' fontSize={17} className='mt-0.5 shrink-0 text-accent' />
        <span>{t('settings.areas.intro')}</span>
      </div>
      <DataTable
        aria-label={t('settings.tabs.areas')}
        rows={all}
        getRowKey={c => c.id}
        columns={columns}
        pageSize={20}
        isLoading={cities.isLoading}
        searchPlaceholder={t('settings.areas.search')}
        columnToggle={false}
        defaultSort={{ column: 'patientCount', direction: 'descending' }}
        emptyContent={<span className='text-sm text-muted'>{t('settings.areas.empty')}</span>}
        toolbarEnd={
          <Button variant='primary' size='sm' className='gap-1.5' onPress={() => openForm(null)}>
            <Icon icon='lucide:map-pin-plus' fontSize={16} />
            {t('settings.areas.add')}
          </Button>
        }
      />

      <CityForm isOpen={formOpen} onOpenChange={setFormOpen} city={editing} />
      <MergeCityDialog city={merging?.city ?? null} mode={merging?.mode ?? 'merge'} cities={all} onClose={() => setMerging(null)} />
      <ConfirmDialog
        isOpen={!!deleting}
        onOpenChange={o => !o && setDeleting(null)}
        title={t('settings.areas.deleteTitle', { name: deleting ? cityName(deleting, language) : '' })}
        body={t('settings.areas.deleteBody')}
        onConfirm={onDelete}
        isPending={del.isPending}
      />
    </div>
  )
}

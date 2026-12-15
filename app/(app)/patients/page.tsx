'use client'

import { Suspense, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { Avatar, Button, ListBox, Select, ToggleButton, ToggleButtonGroup, type DataTableColumn, DataTable } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import PageHeader from '@/components/kit/PageHeader'
import EmptyState from '@/components/kit/EmptyState'
import Money from '@/components/kit/Money'
import PatientForm from '@/components/patients/PatientForm'
import { useNewParam } from '@/components/kit/useNewParam'
import { usePatients } from '@/lib/api/patients'
import { useCities } from '@/lib/api/lookups'
import { age, cityName, fileNo, fmtDate, initials, num } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import type { PatientListItem } from '@/lib/types'

type Filter = 'all' | 'owing' | 'alerts'

function PatientsPage() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const router = useRouter()
  const patients = usePatients()
  const cities = useCities()
  const [formOpen, setFormOpen] = useNewParam()
  const [filter, setFilter] = useState<Filter>('all')
  const [cityId, setCityId] = useState<string>('all')

  const rows = useMemo(() => {
    let r = patients.data ?? []
    if (filter === 'owing') r = r.filter(p => p.balance > 0)
    if (filter === 'alerts') r = r.filter(p => p.conditions.length > 0)
    if (cityId !== 'all') r = r.filter(p => String(p.cityId) === cityId)
    return r
  }, [patients.data, filter, cityId])

  const owingCount = (patients.data ?? []).filter(p => p.balance > 0).length

  const columns: DataTableColumn<PatientListItem>[] = [
    {
      key: 'fullName',
      label: t('patients.columns.patient'),
      sortable: true,
      hideable: false,
      getValue: p => `${p.fullName} ${p.id} ${p.phone ?? ''}`,
      render: p => (
        <div className='flex items-center gap-3'>
          <Avatar size='sm' className={p.gender === 'female' ? 'bg-amber-soft' : 'bg-accent/10'}>
            <Avatar.Fallback className={p.gender === 'female' ? 'text-amber text-xs font-semibold' : 'text-accent text-xs font-semibold'}>
              {initials(p.fullName)}
            </Avatar.Fallback>
          </Avatar>
          <div className='min-w-0'>
            <div className='flex items-center gap-1.5 font-medium text-foreground'>
              <span className='truncate'>{p.fullName}</span>
              {p.conditions.length > 0 && <Icon icon='lucide:heart-pulse' fontSize={14} className='shrink-0 text-danger' />}
            </div>
            <div className='tabular text-xs text-muted' dir='ltr'>
              {fileNo(p.id)}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'phone',
      label: t('patients.columns.phone'),
      render: p =>
        p.phone ? (
          <span dir='ltr' className='tabular'>
            {p.phone}
          </span>
        ) : (
          <span className='text-muted'>—</span>
        )
    },
    { key: 'cityName', label: t('patients.columns.city'), sortable: true, getValue: p => p.cityName ?? '', render: p => p.cityName ?? <span className='text-muted'>—</span> },
    { key: 'age', label: t('patients.columns.age'), sortable: true, getValue: p => age(p.birthDate) ?? -1, render: p => age(p.birthDate) ?? <span className='text-muted'>—</span> },
    {
      key: 'lastVisit',
      label: t('patients.columns.lastVisit'),
      sortable: true,
      getValue: p => p.lastVisit ?? '',
      render: p => (p.lastVisit ? fmtDate(p.lastVisit, language) : <span className='text-muted'>—</span>)
    },
    {
      key: 'nextAppointment',
      label: t('patients.columns.next'),
      sortable: true,
      getValue: p => p.nextAppointment ?? '9999',
      render: p =>
        p.nextAppointment ? (
          <span className='inline-flex items-center gap-1.5 text-accent'>
            <Icon icon='lucide:calendar-clock' fontSize={14} />
            {fmtDate(p.nextAppointment, language, { day: 'numeric', month: 'short' })}
          </span>
        ) : (
          <span className='text-muted'>—</span>
        )
    },
    {
      key: 'balance',
      label: t('patients.columns.balance'),
      sortable: true,
      align: 'end',
      getValue: p => p.balance,
      render: p => (p.balance === 0 ? <span className='text-muted'>—</span> : <Money value={p.balance} tone='balance' className='font-medium' />)
    }
  ]

  const isEmpty = !patients.isLoading && (patients.data ?? []).length === 0

  return (
    <div className='mx-auto max-w-7xl'>
      <PageHeader
        title={t('patients.title')}
        subtitle={patients.data ? t('patients.subtitle', { count: num(patients.data.length) as unknown as number }) : undefined}
        actions={
          <Button variant='primary' onPress={() => setFormOpen(true)} className='gap-1.5'>
            <Icon icon='lucide:user-round-plus' fontSize={17} />
            {t('patients.new')}
          </Button>
        }
      />

      {isEmpty ? (
        <div className='rounded-2xl border border-dashed border-border bg-surface'>
          <EmptyState
            icon='lucide:users-round'
            title={t('patients.empty')}
            description={t('patients.emptyBody')}
            action={
              <Button variant='primary' onPress={() => setFormOpen(true)}>
                {t('patients.new')}
              </Button>
            }
          />
        </div>
      ) : (
        <DataTable
          aria-label={t('patients.title')}
          rows={rows}
          getRowKey={p => p.id}
          columns={columns}
          pageSize={15}
          isLoading={patients.isLoading}
          searchPlaceholder={t('patients.searchPlaceholder')}
          onRowAction={p => router.push(`/patients/${p.id}`)}
          defaultSort={{ column: 'fullName', direction: 'ascending' }}
          columnToggle={false}
          toolbarStart={
            <>
              <ToggleButtonGroup
                size='sm'
                selectionMode='single'
                disallowEmptySelection
                selectedKeys={new Set([filter])}
                onSelectionChange={k => setFilter([...k][0] as Filter)}
              >
                <ToggleButton id='all'>{t('patients.filters.all')}</ToggleButton>
                <ToggleButton id='owing'>
                  {t('patients.filters.owing')}
                  {owingCount > 0 && <span className='ms-1 rounded-full bg-danger/10 px-1.5 text-[11px] text-danger tabular'>{owingCount}</span>}
                </ToggleButton>
                <ToggleButton id='alerts'>{t('patients.filters.alerts')}</ToggleButton>
              </ToggleButtonGroup>
              <Select
                aria-label={t('patients.filters.city')}
                className='w-44'
                selectedKey={cityId}
                onSelectionChange={k => setCityId(String(k ?? 'all'))}
              >
                <Select.Trigger className='h-8 min-h-8'>
                  <Icon icon='lucide:map-pin' fontSize={14} className='text-muted' />
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {[
                      <ListBox.Item key='all' id='all' textValue={t('patients.filters.allCities')}>
                        {t('patients.filters.allCities')}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>,
                      ...(cities.data ?? [])
                        .filter(c => (c.patientCount ?? 0) > 0)
                        .map(c => (
                          <ListBox.Item key={c.id} id={String(c.id)} textValue={cityName(c, language) ?? ''}>
                            <span className='flex w-full justify-between gap-2'>
                              {cityName(c, language)}
                              <span className='tabular text-xs text-muted'>{c.patientCount}</span>
                            </span>
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))
                    ]}
                  </ListBox>
                </Select.Popover>
              </Select>
            </>
          }
        />
      )}

      <PatientForm isOpen={formOpen} onOpenChange={setFormOpen} />
    </div>
  )
}

export default function Page() {
  return (
    <Suspense>
      <PatientsPage />
    </Suspense>
  )
}

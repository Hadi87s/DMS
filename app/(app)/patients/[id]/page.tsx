'use client'

import { Suspense, useState } from 'react'
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { Avatar, Button, Card, Chip, Dropdown, Label, Skeleton, Tabs, toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import Money from '@/components/kit/Money'
import ConfirmDialog from '@/components/kit/ConfirmDialog'
import PageHeader from '@/components/kit/PageHeader'
import EmptyState from '@/components/kit/EmptyState'
import PatientForm from '@/components/patients/PatientForm'
import OverviewTab from '@/components/patients/tabs/OverviewTab'
import TreatmentsTab from '@/components/patients/tabs/TreatmentsTab'
import PaymentsTab from '@/components/patients/tabs/PaymentsTab'
import XraysTab from '@/components/patients/tabs/XraysTab'
import AppointmentsTab from '@/components/patients/tabs/AppointmentsTab'
import { useDeletePatient, usePatient } from '@/lib/api/patients'
import { errorMessage } from '@/lib/api'
import { age, cityName, fileNo, fmtDate, fmtDateTime, initials, whatsappUrl } from '@/lib/format'
import { useCan } from '@/core/hooks/useAbility'
import useLanguage from '@/core/hooks/useLanguage'
import type { Patient } from '@/lib/types'

const TABS = ['overview', 'treatments', 'payments', 'xrays', 'appointments'] as const
type Tab = (typeof TABS)[number]

function PatientFile() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const patient = usePatient(Number(id))
  const del = useDeletePatient()
  const canDelete = useCan('manage', 'Settings') // doctor only (the API also checks)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const tab = (TABS.includes(params.get('tab') as Tab) ? params.get('tab') : 'overview') as Tab
  const setTab = (k: Tab) => router.replace(k === 'overview' ? pathname : `${pathname}?tab=${k}`, { scroll: false })

  if (patient.isLoading) return <FileSkeleton />
  if (patient.isError || !patient.data)
    return (
      <EmptyState
        icon='lucide:user-round-x'
        title={t('common.errors.notFound')}
        action={
          <Button variant='secondary' onPress={() => router.push('/patients')}>
            {t('patients.back')}
          </Button>
        }
      />
    )

  const p = patient.data
  const a = age(p.birthDate)
  const hasAlerts = p.conditions.length > 0 || !!p.allergies

  const onDelete = async () => {
    try {
      await del.mutateAsync(p.id)
      toast.success(t('patients.deleted'))
      router.push('/patients')
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  }

  return (
    <div className='mx-auto max-w-7xl'>
      <PageHeader
        backHref='/patients'
        backLabel={t('patients.back')}
        title={
          <span className='flex items-center gap-3'>
            <Avatar className={p.gender === 'female' ? 'h-12 w-12 bg-amber-soft' : 'h-12 w-12 bg-accent/10'}>
              <Avatar.Fallback className={p.gender === 'female' ? 'font-semibold text-amber' : 'font-semibold text-accent'}>{initials(p.fullName)}</Avatar.Fallback>
            </Avatar>
            <span className='min-w-0'>
              <span className='block truncate'>{p.fullName}</span>
            </span>
          </span>
        }
        subtitle={
          <span className='flex flex-wrap items-center gap-x-3 gap-y-1'>
            <span className='tabular font-medium text-foreground' dir='ltr'>
              {fileNo(p.id)}
            </span>
            {p.gender && <span>{t(`common.gender.${p.gender}`)}</span>}
            {a != null && <span>{t('common.years', { count: a })}</span>}
            {p.city && (
              <span className='inline-flex items-center gap-1'>
                <Icon icon='lucide:map-pin' fontSize={13} />
                {cityName(p.city, language)}
              </span>
            )}
            <span>{t('patients.detail.registered', { date: fmtDate(p.createdAt, language) })}</span>
          </span>
        }
        actions={
          <>
            {p.phone && (
              <>
                <a href={`tel:${p.phone}`} className='button button--secondary button--md gap-1.5'>
                  <Icon icon='lucide:phone' fontSize={16} />
                  {t('patients.detail.call')}
                </a>
                <a href={whatsappUrl(p.phone)} target='_blank' rel='noreferrer' className='button button--secondary button--md gap-1.5'>
                  <Icon icon='lucide:message-circle' fontSize={16} />
                  {t('patients.detail.whatsapp')}
                </a>
              </>
            )}
            <Button variant='secondary' onPress={() => setEditOpen(true)} className='gap-1.5'>
              <Icon icon='lucide:pencil' fontSize={16} />
              {t('common.edit')}
            </Button>
            {canDelete && (
              <Dropdown>
                <Button isIconOnly variant='tertiary' aria-label={t('common.more')}>
                  <Icon icon='lucide:ellipsis-vertical' fontSize={18} />
                </Button>
                <Dropdown.Popover placement='bottom end'>
                  <Dropdown.Menu aria-label={t('common.more')} onAction={() => setDeleteOpen(true)}>
                    <Dropdown.Item id='delete' variant='danger' className='gap-2'>
                      <Icon icon='lucide:trash-2' fontSize={16} />
                      <Label>{t('common.delete')}</Label>
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown>
            )}
          </>
        }
      />

      {hasAlerts && (
        <div role='alert' className='mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-danger/25 bg-danger/6 px-4 py-3'>
          <span className='me-1 inline-flex items-center gap-1.5 text-sm font-semibold text-danger'>
            <Icon icon='lucide:heart-pulse' fontSize={17} />
            {t('patients.detail.alerts')}
          </span>
          {p.conditions.map(c => (
            <Chip key={c} size='sm' color='danger' variant='soft'>
              {t(`patients.conditions.${c}`)}
            </Chip>
          ))}
          {p.allergies && (
            <Chip size='sm' color='danger' variant='soft'>
              {t('patients.fields.allergies')}: {p.allergies}
            </Chip>
          )}
        </div>
      )}

      <SummaryStrip p={p} onTab={setTab} />

      <Tabs selectedKey={tab} onSelectionChange={k => setTab(k as Tab)} className='mt-6'>
        <Tabs.ListContainer className='overflow-x-auto'>
          <Tabs.List aria-label={p.fullName} className='w-max'>
            {TABS.map(k => (
              <Tabs.Tab key={k} id={k} className='gap-1.5 px-4'>
                {t(`patients.detail.tabs.${k}`)}
                {k !== 'overview' && p.counts[k as keyof Patient['counts']] > 0 && (
                  <span className='tabular rounded-full bg-foreground/8 px-1.5 text-[11px] text-muted'>{p.counts[k as keyof Patient['counts']]}</span>
                )}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel id='overview' className='pt-5'>
          <OverviewTab patient={p} />
        </Tabs.Panel>
        <Tabs.Panel id='treatments' className='pt-5'>
          <TreatmentsTab patient={p} />
        </Tabs.Panel>
        <Tabs.Panel id='payments' className='pt-5'>
          <PaymentsTab patient={p} />
        </Tabs.Panel>
        <Tabs.Panel id='xrays' className='pt-5'>
          <XraysTab patient={p} />
        </Tabs.Panel>
        <Tabs.Panel id='appointments' className='pt-5'>
          <AppointmentsTab patient={p} />
        </Tabs.Panel>
      </Tabs>

      <PatientForm isOpen={editOpen} onOpenChange={setEditOpen} patient={p} />
      <ConfirmDialog
        isOpen={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t('patients.deleteTitle')}
        body={t('patients.deleteBody')}
        onConfirm={onDelete}
        isPending={del.isPending}
      />
    </div>
  )
}

/** Money + visits at a glance. */
function SummaryStrip({ p, onTab }: { p: Patient; onTab: (k: Tab) => void }) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const b = p.balance
  return (
    <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
      <Card className='gap-1 p-4'>
        <span className='text-xs text-muted'>{t('patients.detail.charged')}</span>
        <Money value={b.charged} className='text-2xl font-medium' />
        {b.planned > 0 && (
          <span className='text-xs text-amber'>
            + <Money value={b.planned} /> {t('patients.detail.planned')}
          </span>
        )}
      </Card>
      <Card className='gap-1 p-4'>
        <span className='text-xs text-muted'>{t('patients.detail.paid')}</span>
        <Money value={b.paid} className='text-2xl font-medium' />
      </Card>
      <Card className={`gap-1 p-4 ${b.balance > 0 ? 'border-danger/30 bg-danger/[0.03]' : ''}`}>
        <span className='text-xs text-muted'>{b.balance < 0 ? t('patients.detail.credit') : t('patients.detail.balance')}</span>
        {b.balance === 0 ? (
          <span className='flex items-center gap-1.5 text-lg font-medium text-success'>
            <Icon icon='lucide:circle-check' fontSize={20} />
            {t('patients.detail.settled')}
          </span>
        ) : (
          <Money value={Math.abs(b.balance)} tone={b.balance > 0 ? 'out' : 'in'} className='text-2xl font-semibold' />
        )}
        {b.balance > 0 && (
          <button type='button' onClick={() => onTab('payments')} className='mt-0.5 self-start text-xs font-medium text-accent hover:underline'>
            {t('nav.new.payment')}
          </button>
        )}
      </Card>
      <Card className='gap-1 p-4'>
        <span className='text-xs text-muted'>{t('patients.detail.nextAppointment')}</span>
        {p.nextAppointment ? (
          <button type='button' onClick={() => onTab('appointments')} className='text-start text-base font-medium text-accent hover:underline'>
            {fmtDateTime(p.nextAppointment.startsAt, language)}
          </button>
        ) : (
          <span className='text-sm text-muted'>{t('patients.detail.noAppointment')}</span>
        )}
        <span className='text-xs text-muted'>
          {t('patients.detail.lastVisit')}: {p.lastVisit ? fmtDate(p.lastVisit, language) : t('patients.detail.noVisits')}
        </span>
      </Card>
    </div>
  )
}

function FileSkeleton() {
  return (
    <div className='mx-auto flex max-w-7xl flex-col gap-4'>
      <Skeleton className='h-14 w-72 rounded-xl' />
      <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
        {[0, 1, 2, 3].map(i => (
          <Skeleton key={i} className='h-24 rounded-2xl' />
        ))}
      </div>
      <Skeleton className='h-80 rounded-2xl' />
    </div>
  )
}

export default function Page() {
  return (
    <Suspense>
      <PatientFile />
    </Suspense>
  )
}

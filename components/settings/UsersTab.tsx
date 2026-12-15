'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar, Button, Card, Chip, Dropdown, Label, Skeleton, toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import ConfirmDialog from '@/components/kit/ConfirmDialog'
import UserForm, { type UserFormMode } from './UserForm'
import { useDeleteUser, useSaveUser, useUsers } from '@/lib/api/settings'
import { errorMessage } from '@/lib/api'
import { userInitials } from '@/components/settings/userInitials'
import { useAuth } from '@/core/context/AuthContext'
import type { User } from '@/lib/types'

/** Who can sign in, with what role. Plus a short guide to what each role may do. */
export default function UsersTab() {
  const { t } = useTranslation()
  const { user: me } = useAuth()
  const users = useUsers()
  const save = useSaveUser()
  const del = useDeleteUser()
  const [form, setForm] = useState<{ mode: UserFormMode; user: User | null } | null>(null)
  const [confirm, setConfirm] = useState<{ kind: 'deactivate' | 'delete'; user: User } | null>(null)

  const isSelf = (u: User) => String(u.id) === String(me?.id)

  const setActive = async (u: User, active: boolean) => {
    try {
      await save.mutateAsync({ id: u.id, data: { name: u.name, email: u.email, role: u.role, active } })
      toast.success(active ? t('settings.users.activated', { name: u.name }) : t('settings.users.deactivated', { name: u.name }))
      setConfirm(null)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  }

  const onConfirm = async () => {
    if (!confirm) return
    if (confirm.kind === 'deactivate') return setActive(confirm.user, false)
    try {
      await del.mutateAsync(confirm.user.id)
      toast.success(t('settings.users.deleted'))
      setConfirm(null)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  }

  const onAction = (u: User, key: string) => {
    if (key === 'edit') setForm({ mode: 'edit', user: u })
    if (key === 'password') setForm({ mode: 'password', user: u })
    if (key === 'deactivate') setConfirm({ kind: 'deactivate', user: u })
    if (key === 'activate') setActive(u, true)
    if (key === 'delete') setConfirm({ kind: 'delete', user: u })
  }

  return (
    <div className='grid items-start gap-4 lg:grid-cols-3'>
      <div className='flex flex-col gap-3 lg:col-span-2'>
        <div className='flex items-center justify-between gap-3'>
          <p className='text-sm text-muted'>{t('settings.users.intro')}</p>
          <Button variant='primary' size='sm' className='shrink-0 gap-1.5' onPress={() => setForm({ mode: 'create', user: null })}>
            <Icon icon='lucide:user-round-plus' fontSize={16} />
            {t('settings.users.add')}
          </Button>
        </div>

        {users.isLoading
          ? Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className='h-20 rounded-2xl' />)
          : (users.data ?? []).map(u => (
              <Card key={u.id} className={`flex-row items-center gap-3 p-4 ${u.active === false ? 'opacity-70' : ''}`}>
                <Avatar size='md' className={u.role === 'admin' ? 'bg-accent/10' : 'bg-amber-soft'}>
                  <Avatar.Fallback className={`text-sm font-semibold ${u.role === 'admin' ? 'text-accent' : 'text-amber'}`}>{userInitials(u.name)}</Avatar.Fallback>
                </Avatar>
                <div className='min-w-0 flex-1'>
                  <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
                    <bdi className='truncate font-medium text-foreground'>{u.name}</bdi>
                    {isSelf(u) && (
                      <Chip size='sm' variant='soft' color='accent'>
                        {t('settings.users.you')}
                      </Chip>
                    )}
                    {u.active === false && (
                      <Chip size='sm' variant='soft' color='warning'>
                        {t('settings.users.inactive')}
                      </Chip>
                    )}
                  </div>
                  <div className='truncate text-sm text-muted'>
                    <bdi dir='ltr'>{u.email}</bdi>
                  </div>
                  <div className='mt-1 inline-flex items-center gap-1 text-xs text-muted'>
                    <Icon icon={u.role === 'admin' ? 'lucide:stethoscope' : 'lucide:clipboard-list'} fontSize={13} />
                    {t(`common.role.${u.role}`)}
                  </div>
                </div>
                <Button size='sm' variant='tertiary' className='hidden gap-1 sm:inline-flex' onPress={() => setForm({ mode: 'edit', user: u })}>
                  <Icon icon='lucide:pencil' fontSize={14} />
                  {t('common.edit')}
                </Button>
                <Dropdown>
                  <Button isIconOnly variant='ghost' aria-label={t('common.more')}>
                    <Icon icon='lucide:ellipsis-vertical' fontSize={18} />
                  </Button>
                  <Dropdown.Popover placement='bottom end'>
                    <Dropdown.Menu
                      aria-label={t('common.actions')}
                      onAction={k => onAction(u, String(k))}
                      disabledKeys={isSelf(u) ? ['deactivate', 'delete'] : []}
                    >
                      <Dropdown.Item id='edit' textValue={t('common.edit')} className='gap-2'>
                        <Icon icon='lucide:pencil' fontSize={16} />
                        <Label>{t('common.edit')}</Label>
                      </Dropdown.Item>
                      <Dropdown.Item id='password' textValue={t('settings.users.resetPassword')} className='gap-2'>
                        <Icon icon='lucide:key-round' fontSize={16} />
                        <Label>{t('settings.users.resetPassword')}</Label>
                      </Dropdown.Item>
                      {u.active === false ? (
                        <Dropdown.Item id='activate' textValue={t('settings.users.activate')} className='gap-2'>
                          <Icon icon='lucide:user-check' fontSize={16} />
                          <Label>{t('settings.users.activate')}</Label>
                        </Dropdown.Item>
                      ) : (
                        <Dropdown.Item id='deactivate' textValue={t('settings.users.deactivate')} className='gap-2'>
                          <Icon icon='lucide:user-x' fontSize={16} />
                          <Label>{t('settings.users.deactivate')}</Label>
                        </Dropdown.Item>
                      )}
                      <Dropdown.Item id='delete' textValue={t('common.delete')} variant='danger' className='gap-2'>
                        <Icon icon='lucide:trash-2' fontSize={16} />
                        <Label>{t('common.delete')}</Label>
                      </Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown.Popover>
                </Dropdown>
              </Card>
            ))}
      </div>

      <RoleGuide />

      <UserForm
        mode={form?.mode ?? null}
        user={form?.user}
        isSelf={form?.user ? isSelf(form.user) : false}
        onClose={() => setForm(null)}
      />
      <ConfirmDialog
        isOpen={!!confirm}
        onOpenChange={o => !o && setConfirm(null)}
        title={
          confirm?.kind === 'deactivate'
            ? t('settings.users.deactivateTitle', { name: confirm.user.name })
            : t('settings.users.deleteTitle', { name: confirm?.user.name ?? '' })
        }
        body={confirm?.kind === 'deactivate' ? t('settings.users.deactivateBody') : t('settings.users.deleteBody')}
        confirmLabel={confirm?.kind === 'deactivate' ? t('settings.users.deactivate') : undefined}
        onConfirm={onConfirm}
        isPending={save.isPending || del.isPending}
      />
    </div>
  )
}

function RoleGuide() {
  const { t } = useTranslation()
  const block = (role: 'admin' | 'staff', icon: string, tone: string) => (
    <div className='flex flex-col gap-2'>
      <div className='flex items-center gap-2'>
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}>
          <Icon icon={icon} fontSize={16} />
        </span>
        <span className='font-medium text-foreground'>{t(`common.role.${role}`)}</span>
      </div>
      <ul className='flex flex-col gap-1.5 ps-1 text-sm text-muted'>
        {(t(`settings.users.can.${role}`, { returnObjects: true }) as string[]).map(line => (
          <li key={line} className='flex items-start gap-2'>
            <Icon icon='lucide:check' fontSize={14} className='mt-1 shrink-0 text-accent' />
            <span>{line}</span>
          </li>
        ))}
      </ul>
    </div>
  )
  return (
    <Card>
      <Card.Header>
        <Card.Title className='flex items-center gap-2 text-base'>
          <Icon icon='lucide:shield-check' fontSize={18} className='text-accent' />
          {t('settings.users.rolesTitle')}
        </Card.Title>
      </Card.Header>
      <Card.Content className='flex flex-col gap-5'>
        {block('staff', 'lucide:clipboard-list', 'bg-amber-soft text-amber')}
        <div className='h-px bg-border' />
        {block('admin', 'lucide:stethoscope', 'bg-accent/10 text-accent')}
      </Card.Content>
    </Card>
  )
}

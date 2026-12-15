'use client'

import { useEffect, useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useTranslation } from 'react-i18next'
import { toast } from '@/components/ui'
import FormModal from '@/components/kit/FormModal'
import { SelectInput, TextInput } from '@/components/kit/fields'
import SwitchField from './SwitchField'
import { userSchema } from '@/lib/validation'
import { ROLES } from '@/lib/constants'
import { useSaveUser, type UserInput } from '@/lib/api/settings'
import { errorMessage } from '@/lib/api'
import type { User } from '@/lib/types'

export type UserFormMode = 'create' | 'edit' | 'password'

const withPassword = userSchema.shape({
  password: yup.string().required('common.validation.required').min(8, 'common.validation.passwordMin')
})

const EMPTY: UserInput = { name: '', email: '', role: 'staff', password: '', active: true }

/** Add a user, edit one, or set a new password for one (mode). */
export default function UserForm({
  mode,
  user,
  isSelf,
  onClose
}: {
  mode: UserFormMode | null
  user?: User | null
  isSelf?: boolean
  onClose: () => void
}) {
  const { t } = useTranslation()
  const save = useSaveUser()
  const schema = useMemo(() => (mode === 'edit' ? userSchema : withPassword), [mode])
  const { control, handleSubmit, reset } = useForm<UserInput>({
    resolver: yupResolver(schema) as never,
    defaultValues: EMPTY
  })

  useEffect(() => {
    if (mode) reset(user ? { name: user.name, email: user.email, role: user.role, active: user.active ?? true, password: '' } : EMPTY)
  }, [mode, user, reset])

  const onSubmit = handleSubmit(async data => {
    try {
      await save.mutateAsync({ id: user?.id, data })
      toast.success(mode === 'create' ? t('settings.users.created') : mode === 'password' ? t('settings.users.passwordSet') : t('settings.users.updated'))
      onClose()
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  })

  const title = mode === 'create' ? t('settings.users.newTitle') : mode === 'password' ? t('settings.users.passwordTitle', { name: user?.name ?? '' }) : t('settings.users.editTitle')

  return (
    <FormModal
      isOpen={!!mode}
      onOpenChange={o => !o && onClose()}
      title={title}
      description={mode === 'password' ? t('settings.users.passwordHint') : undefined}
      onSubmit={onSubmit}
      isSubmitting={save.isPending}
      size={mode === 'password' ? 'sm' : 'md'}
    >
      {mode !== 'password' && (
        <>
          <TextInput control={control} name='name' label={t('settings.users.name')} isRequired autoFocus dir='auto' />
          <TextInput control={control} name='email' type='email' label={t('settings.users.email')} isRequired dir='ltr' inputMode='email' autoComplete='off' />
          <SelectInput
            control={control}
            name='role'
            label={t('settings.users.role')}
            isRequired
            isDisabled={isSelf}
            description={isSelf ? t('settings.users.selfRoleHint') : undefined}
            options={ROLES.map(r => ({ id: r, label: t(`common.role.${r}`), textValue: t(`common.role.${r}`), description: t(`settings.users.roleShort.${r}`) }))}
          />
        </>
      )}
      {mode !== 'edit' && (
        <TextInput
            control={control}
            name='password'
            type='password'
            label={mode === 'create' ? t('settings.users.initialPassword') : t('settings.users.newPassword')}
            description={t('settings.users.passwordRule')}
            isRequired
            dir='ltr'
            autoComplete='new-password'
            autoFocus={mode === 'password'}
          />
      )}
      {mode === 'edit' && !isSelf && (
        <Controller
          control={control}
          name='active'
          render={({ field }) => (
            <SwitchField
              isSelected={!!field.value}
              onChange={field.onChange}
              label={t('settings.users.activeLabel')}
              description={t('settings.users.activeHint')}
              className='items-start'
            />
          )}
        />
      )}
    </FormModal>
  )
}

'use client'

import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useTranslation } from 'react-i18next'
import { Button, Card, Spinner, toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { TextInput } from '@/components/kit/fields'
import { changePasswordSchema } from '@/lib/validation'
import { useChangePassword } from '@/lib/api/settings'
import { errorMessage } from '@/lib/api'

const schema = changePasswordSchema.shape({
  confirmPassword: yup
    .string()
    .required('common.validation.required')
    .oneOf([yup.ref('newPassword')], 'settings.password.mismatch')
})
type Input = yup.InferType<typeof schema>
const EMPTY: Input = { currentPassword: '', newPassword: '', confirmPassword: '' }

/** Change my own password (current + new + confirm). */
export default function ChangePasswordCard() {
  const { t } = useTranslation()
  const change = useChangePassword()
  const { control, handleSubmit, reset, setError } = useForm<Input>({ resolver: yupResolver(schema), defaultValues: EMPTY })

  const onSubmit = handleSubmit(async ({ currentPassword, newPassword }) => {
    try {
      await change.mutateAsync({ currentPassword, newPassword })
      reset(EMPTY)
      toast.success(t('settings.password.changed'))
    } catch (err) {
      const msg = errorMessage(err, t)
      if (msg === t('settings.password.wrongCurrent')) setError('currentPassword', { message: 'settings.password.wrongCurrent' })
      else toast.danger(msg)
    }
  })

  return (
    <Card>
      <Card.Header>
        <Card.Title className='flex items-center gap-2 text-base'>
          <Icon icon='lucide:lock-keyhole' fontSize={18} className='text-accent' />
          {t('settings.password.title')}
        </Card.Title>
        <Card.Description>{t('settings.password.subtitle')}</Card.Description>
      </Card.Header>
      <Card.Content>
        <form onSubmit={onSubmit} noValidate className='flex flex-col gap-4'>
          {/* lets password managers tie the change to this account */}
          <input type='text' name='username' autoComplete='username' hidden readOnly />
          <TextInput control={control} name='currentPassword' type='password' label={t('settings.password.current')} isRequired dir='ltr' autoComplete='current-password' />
          <TextInput
            control={control}
            name='newPassword'
            type='password'
            label={t('settings.password.new')}
            description={t('settings.users.passwordRule')}
            isRequired
            dir='ltr'
            autoComplete='new-password'
          />
          <TextInput control={control} name='confirmPassword' type='password' label={t('settings.password.confirm')} isRequired dir='ltr' autoComplete='new-password' />
          <div className='flex justify-end'>
            <Button type='submit' variant='primary' isDisabled={change.isPending} className='min-w-32 gap-1.5'>
              {change.isPending ? <Spinner size='sm' color='current' /> : <Icon icon='lucide:key-round' fontSize={16} />}
              {t('settings.password.submit')}
            </Button>
          </div>
        </form>
      </Card.Content>
    </Card>
  )
}

'use client'

import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertDialog, Button, Spinner } from '@/components/ui'

/** "Are you sure?" dialog. Controlled with isOpen + onOpenChange. */
export default function ConfirmDialog({
  isOpen,
  onOpenChange,
  title,
  body,
  confirmLabel,
  onConfirm,
  isPending,
  danger = true
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  body?: ReactNode
  confirmLabel?: ReactNode
  onConfirm: () => void
  isPending?: boolean
  danger?: boolean
}) {
  const { t } = useTranslation()
  return (
    <AlertDialog isOpen={isOpen} onOpenChange={onOpenChange}>
      <AlertDialog.Backdrop>
        <AlertDialog.Container placement='center' size='sm'>
          <AlertDialog.Dialog>
            <AlertDialog.Header>
              <AlertDialog.Icon status={danger ? 'danger' : 'accent'} />
              <AlertDialog.Heading>{title}</AlertDialog.Heading>
            </AlertDialog.Header>
            {body && (
              <AlertDialog.Body>
                <p className='text-sm text-muted'>{body}</p>
              </AlertDialog.Body>
            )}
            <AlertDialog.Footer>
              <Button variant='tertiary' onPress={() => onOpenChange(false)} isDisabled={isPending}>
                {t('common.cancel')}
              </Button>
              <Button variant={danger ? 'danger' : 'primary'} onPress={onConfirm} isDisabled={isPending}>
                {isPending ? <Spinner size='sm' color='current' /> : (confirmLabel ?? t('common.delete'))}
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  )
}

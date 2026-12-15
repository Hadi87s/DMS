'use client'

import type { FormEvent, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Modal, Spinner } from '@/components/ui'

/**
 * A modal holding a form: title, scrollable body, Cancel / Save footer.
 * Controlled with isOpen + onOpenChange. `onSubmit` receives the native submit event
 * (pass react-hook-form's handleSubmit(fn)).
 */
export default function FormModal({
  isOpen,
  onOpenChange,
  title,
  description,
  onSubmit,
  isSubmitting,
  submitLabel,
  size = 'md',
  children,
  footerStart
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  onSubmit: (e: FormEvent<HTMLFormElement>) => void
  isSubmitting?: boolean
  submitLabel?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
  footerStart?: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
      <Modal.Backdrop isDismissable={!isSubmitting}>
        <Modal.Container placement='center' size={size} scroll='inside'>
          <Modal.Dialog>
            <form onSubmit={onSubmit} noValidate className='contents'>
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading className='pe-8 text-xl font-medium' style={{ fontFamily: 'var(--font-heading)' }}>
                  {title}
                </Modal.Heading>
                {description && <p className='text-sm text-muted'>{description}</p>}
              </Modal.Header>
              <Modal.Body className='flex flex-col gap-4 py-1'>{children}</Modal.Body>
              <Modal.Footer className='items-center'>
                {footerStart && <div className='me-auto'>{footerStart}</div>}
                <Button type='button' variant='tertiary' onPress={() => onOpenChange(false)} isDisabled={isSubmitting}>
                  {t('common.cancel')}
                </Button>
                <Button type='submit' variant='primary' isDisabled={isSubmitting} className='min-w-24'>
                  {isSubmitting ? <Spinner size='sm' color='current' /> : (submitLabel ?? t('common.save'))}
                </Button>
              </Modal.Footer>
            </form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}

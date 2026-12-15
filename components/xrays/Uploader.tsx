'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import { Button, Spinner } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import FormModal from '@/components/kit/FormModal'
import XrayDetailsFields, { lastKind, rememberKind } from './XrayDetailsFields'
import { fmtBytes } from './resize'
import type { QueueItem, UploadQueue } from './useUploadQueue'
import { xrayMetaSchema } from '@/lib/validation'
import type { XrayMeta } from '@/lib/api/xrays'
import { todayISO } from '@/lib/format'
import { cn } from '@/lib/utils'

/* ── File pickers ─────────────────────────────────────────────────────────────
 * "Choose files" (computer) / "Choose from gallery" (phone) and "Take a photo" (phone camera). */
export function usePickers(onFiles: (files: File[]) => void) {
  const chooseRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = '' // so the same file can be picked again
    if (files.length) onFiles(files)
  }
  const inputs = (
    <>
      <input
        ref={chooseRef}
        type='file'
        accept='image/*'
        multiple
        className='sr-only'
        tabIndex={-1}
        aria-hidden
        onChange={onChange}
      />
      <input
        ref={cameraRef}
        type='file'
        accept='image/*'
        capture='environment'
        className='sr-only'
        tabIndex={-1}
        aria-hidden
        onChange={onChange}
      />
    </>
  )
  return { inputs, choose: () => chooseRef.current?.click(), camera: () => cameraRef.current?.click() }
}

/** Buttons: on a phone "Take a photo" + "Choose from gallery"; on a computer "Choose files". */
export function PickButtons({
  onFiles,
  isDisabled,
  size = 'md',
  className
}: {
  onFiles: (files: File[]) => void
  isDisabled?: boolean
  size?: 'sm' | 'md'
  className?: string
}) {
  const { t } = useTranslation()
  const p = usePickers(onFiles)
  return (
    <div className={cn('flex flex-wrap items-center justify-center gap-2', className)}>
      {p.inputs}
      <Button
        size={size}
        variant='primary'
        onPress={p.camera}
        isDisabled={isDisabled}
        className='hidden gap-1.5 pointer-coarse:inline-flex'
      >
        <Icon icon='lucide:camera' fontSize={17} />
        {t('xrays.drop.camera')}
      </Button>
      <Button
        size={size}
        variant='secondary'
        onPress={p.choose}
        isDisabled={isDisabled}
        className='hidden gap-1.5 pointer-coarse:inline-flex'
      >
        <Icon icon='lucide:images' fontSize={17} />
        {t('xrays.drop.gallery')}
      </Button>
      <Button
        size={size}
        variant='primary'
        onPress={p.choose}
        isDisabled={isDisabled}
        className='gap-1.5 pointer-coarse:hidden'
      >
        <Icon icon='lucide:image-up' fontSize={17} />
        {t('xrays.drop.choose')}
      </Button>
    </div>
  )
}

/* ── Drop zone ──────────────────────────────────────────────────────────────── */
export function DropZone({
  onFiles,
  large,
  isDragging,
  title,
  body
}: {
  onFiles: (files: File[]) => void
  large?: boolean
  isDragging?: boolean
  title?: ReactNode
  body?: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <div
      className={cn(
        'rounded-2xl border-2 border-dashed transition-colors',
        isDragging ? 'border-accent bg-accent/[0.06]' : 'border-border bg-surface/60',
        large ? 'px-5 py-10 sm:py-14' : 'px-4 py-4'
      )}
    >
      {large ? (
        <div className='flex flex-col items-center text-center'>
          <div className='mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent'>
            <Icon icon='lucide:image-up' fontSize={26} />
          </div>
          <p className='text-lg font-medium text-foreground' style={{ fontFamily: 'var(--font-heading)' }}>
            {title ?? t('xrays.drop.title')}
          </p>
          {body && <p className='mt-1.5 max-w-lg text-sm text-muted'>{body}</p>}
          {title && <p className='mt-1 text-sm text-muted pointer-coarse:hidden'>{t('xrays.drop.title')}</p>}
          <PickButtons onFiles={onFiles} className='mt-5' />
          <p className='mt-4 text-xs text-muted'>{t('xrays.drop.hint')}</p>
          <p className='mt-1 inline-flex items-center gap-1.5 text-xs text-muted pointer-coarse:hidden'>
            <Icon icon='lucide:clipboard-paste' fontSize={13} />
            {t('xrays.drop.paste')}
          </p>
        </div>
      ) : (
        <div className='flex flex-col items-center gap-3 sm:flex-row'>
          <div className='flex min-w-0 flex-1 items-center gap-3'>
            <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent'>
              <Icon icon='lucide:image-up' fontSize={19} />
            </div>
            <div className='min-w-0'>
              <p className='text-sm font-medium text-foreground pointer-coarse:hidden'>{t('xrays.drop.title')}</p>
              <p className='hidden text-sm font-medium text-foreground pointer-coarse:block'>{t('xrays.upload')}</p>
              <p className='text-xs text-muted'>
                {t('xrays.drop.hint')}
                <span className='pointer-coarse:hidden'> {t('xrays.drop.paste')}</span>
              </p>
            </div>
          </div>
          <PickButtons onFiles={onFiles} size='sm' className='w-full sm:w-auto' />
        </div>
      )}
    </div>
  )
}

/* ── Details + progress dialog ──────────────────────────────────────────────── */
export function UploadDialog({ queue }: { queue: UploadQueue }) {
  const { t } = useTranslation()
  const isOpen = queue.items.length > 0
  const { control, handleSubmit, reset } = useForm<XrayMeta>({ resolver: yupResolver(xrayMetaSchema) as never })
  const wasOpen = useRef(false)
  const pickers = usePickers(queue.add)

  useEffect(() => {
    if (isOpen && !wasOpen.current) reset({ kind: lastKind(), takenAt: todayISO(), teeth: [], note: null })
    wasOpen.current = isOpen
  }, [isOpen, reset])

  const onSubmit = handleSubmit(async data => {
    rememberKind(data.kind)
    await queue.uploadAll(data)
  })

  const many = queue.items.length > 1
  const retry = queue.items.some(i => i.status === 'error' && !i.fatal)

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={open => !open && !queue.isUploading && queue.clear()}
      title={many ? t('xrays.uploader.title') : t('xrays.uploader.titleOne')}
      description={many ? t('xrays.uploader.sameDetails') : undefined}
      onSubmit={onSubmit}
      isSubmitting={queue.isUploading}
      submitLabel={
        retry ? (
          <span className='inline-flex items-center gap-1.5'>
            <Icon icon='lucide:refresh-cw' fontSize={15} />
            {t('xrays.uploader.retry')}
          </span>
        ) : (
          <span className='inline-flex items-center gap-1.5'>
            <Icon icon='lucide:upload' fontSize={15} />
            {t('xrays.uploader.save')}
          </span>
        )
      }
      size='lg'
      footerStart={
        <>
          {pickers.inputs}
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onPress={pickers.choose}
            isDisabled={queue.isUploading}
            className='gap-1.5'
          >
            <Icon icon='lucide:image-plus' fontSize={16} />
            <span className='hidden sm:inline'>{t('xrays.uploader.addMore')}</span>
          </Button>
        </>
      }
    >
      <ul className='flex max-h-64 flex-col gap-2 overflow-y-auto'>
        {queue.items.map(i => (
          <FileRow
            key={i.key}
            item={i}
            onRemove={() => queue.remove(i.key)}
            canRemove={!queue.isUploading && i.status !== 'done'}
          />
        ))}
      </ul>
      <XrayDetailsFields control={control} isDisabled={queue.isUploading} />
    </FormModal>
  )
}

function FileRow({ item: i, onRemove, canRemove }: { item: QueueItem; onRemove: () => void; canRemove: boolean }) {
  const { t } = useTranslation()
  const p = i.prepared
  return (
    <li
      className={cn(
        'flex items-center gap-3 rounded-xl border p-2 pe-1',
        i.status === 'error'
          ? 'border-danger/30 bg-danger/[0.04]'
          : i.status === 'done'
            ? 'border-success/30 bg-success/[0.04]'
            : 'border-border bg-surface'
      )}
    >
      <div className='flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-900'>
        {p ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.previewUrl} alt='' className='h-full w-full object-contain' />
        ) : i.status === 'error' ? (
          <Icon icon='lucide:image-off' fontSize={18} className='text-white/60' />
        ) : (
          <Spinner size='sm' color='current' className='text-white/70' />
        )}
      </div>
      <div className='min-w-0 flex-1'>
        <p className='truncate text-sm font-medium text-foreground' dir='auto'>
          {i.name}
        </p>
        {i.status === 'uploading' ? (
          <div className='mt-1.5 flex items-center gap-2'>
            <div
              className='h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/10'
              role='progressbar'
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(i.progress * 100)}
              aria-label={t('xrays.uploader.uploading')}
            >
              <div
                className='h-full rounded-full bg-accent transition-[width] duration-200'
                style={{ width: `${Math.max(3, i.progress * 100)}%` }}
              />
            </div>
            <span className='tabular w-9 text-end text-xs text-muted' dir='ltr'>
              {Math.round(i.progress * 100)}%
            </span>
          </div>
        ) : (
          <p
            className={cn(
              'mt-0.5 flex flex-wrap items-center gap-x-2 text-xs',
              i.status === 'error' ? 'text-danger' : i.status === 'done' ? 'text-success' : 'text-muted'
            )}
          >
            <StatusIcon status={i.status} />
            <span>
              {i.status === 'error'
                ? (i.error ?? t('xrays.uploader.failed'))
                : t(
                    `xrays.uploader.${i.status === 'preparing' ? 'preparing' : i.status === 'done' ? 'done' : 'ready'}`
                  )}
            </span>
            {p && i.status !== 'error' && (
              <bdi dir='ltr' className='tabular text-muted'>
                {p.originalSize > p.file.size
                  ? `${fmtBytes(p.originalSize)} → ${fmtBytes(p.file.size)}`
                  : fmtBytes(p.file.size)}{' '}
                · {p.width}×{p.height}
              </bdi>
            )}
          </p>
        )}
      </div>
      {canRemove && (
        <Button
          type='button'
          isIconOnly
          size='sm'
          variant='ghost'
          aria-label={t('xrays.uploader.remove')}
          onPress={onRemove}
        >
          <Icon icon='lucide:x' fontSize={16} />
        </Button>
      )}
    </li>
  )
}

function StatusIcon({ status }: { status: QueueItem['status'] }) {
  if (status === 'done') return <Icon icon='lucide:circle-check' fontSize={13} />
  if (status === 'error') return <Icon icon='lucide:triangle-alert' fontSize={13} />
  if (status === 'preparing') return <Icon icon='lucide:loader-circle' fontSize={13} className='animate-spin' />
  return <Icon icon='lucide:check' fontSize={13} />
}

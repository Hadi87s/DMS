'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, toast } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import ConfirmDialog from '@/components/kit/ConfirmDialog'
import EmptyState from '@/components/kit/EmptyState'
import { DropZone, UploadDialog } from '@/components/xrays/Uploader'
import XrayGallery, { GallerySkeleton, KindFilter } from '@/components/xrays/XrayGallery'
import XrayViewer from '@/components/xrays/XrayViewer'
import XrayEditForm from '@/components/xrays/XrayEditForm'
import { useUploadQueue } from '@/components/xrays/useUploadQueue'
import { imagesFromClipboard } from '@/components/xrays/resize'
import { useDeleteXray, useXrays } from '@/lib/api/xrays'
import { errorMessage } from '@/lib/api'
import type { Patient, Xray } from '@/lib/types'
import type { XrayKind } from '@/lib/constants'
import { cn } from '@/lib/utils'

/** X-rays and clinical photos: upload (drop, pick, camera, paste), gallery, full-screen viewer. */
export default function XraysTab({ patient }: { patient: Patient }) {
  const { t } = useTranslation()
  const xrays = useXrays(patient.id)
  const queue = useUploadQueue(patient.id)
  const del = useDeleteXray()
  const [kind, setKind] = useState<XrayKind | 'all'>('all')
  const [viewIndex, setViewIndex] = useState<number | null>(null)
  const [editing, setEditing] = useState<Xray | null>(null)
  const [deleting, setDeleting] = useState<Xray | null>(null)
  const [dragging, setDragging] = useState(false)
  const dragDepth = useRef(0)

  const all = useMemo(() => xrays.data ?? [], [xrays.data])
  const kindShown = kind !== 'all' && !all.some(x => x.kind === kind) ? 'all' : kind
  const list = useMemo(() => (kindShown === 'all' ? all : all.filter(x => x.kind === kindShown)), [all, kindShown])

  // Keep the viewer on a valid image after a delete / edit; close it when nothing is left.
  useEffect(() => {
    if (viewIndex == null) return
    if (!list.length) setViewIndex(null)
    else if (viewIndex >= list.length) setViewIndex(list.length - 1)
  }, [list.length, viewIndex])

  // Paste an image (Ctrl+V) anywhere on the tab — many X-ray programs copy the picture.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = imagesFromClipboard(e)
      if (!files.length) return
      e.preventDefault()
      queue.add(files)
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [queue.add]) // eslint-disable-line react-hooks/exhaustive-deps

  const hasFiles = (e: React.DragEvent) => Array.from(e.dataTransfer.types).includes('Files')
  const drop = {
    onDragEnter: (e: React.DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      dragDepth.current++
      setDragging(true)
    },
    onDragOver: (e: React.DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
    },
    onDragLeave: (e: React.DragEvent) => {
      if (!hasFiles(e)) return
      dragDepth.current = Math.max(0, dragDepth.current - 1)
      if (!dragDepth.current) setDragging(false)
    },
    onDrop: (e: React.DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      dragDepth.current = 0
      setDragging(false)
      const files = Array.from(e.dataTransfer.files)
      if (files.length) queue.add(files)
    }
  }

  const viewing = viewIndex != null ? list[viewIndex] : undefined
  const onDelete = async () => {
    if (!deleting) return
    try {
      await del.mutateAsync(deleting)
      toast.success(t('xrays.delete.done'))
      setDeleting(null)
    } catch (err) {
      toast.danger(errorMessage(err, t))
    }
  }

  return (
    <div {...drop} className='relative flex flex-col gap-5'>
      {xrays.isLoading ? (
        <>
          <div className='h-[74px] animate-pulse rounded-2xl border-2 border-dashed border-border' />
          <GallerySkeleton />
        </>
      ) : xrays.isError ? (
        <EmptyState
          icon='lucide:triangle-alert'
          title={t('xrays.errors.load')}
          description={errorMessage(xrays.error, t)}
          action={
            <Button variant='secondary' onPress={() => xrays.refetch()} className='gap-1.5'>
              <Icon icon='lucide:refresh-cw' fontSize={16} />
              {t('xrays.uploader.retry')}
            </Button>
          }
        />
      ) : all.length === 0 ? (
        <DropZone
          onFiles={queue.add}
          large
          isDragging={dragging}
          title={t('xrays.empty.title')}
          body={t('xrays.empty.body')}
        />
      ) : (
        <>
          <DropZone onFiles={queue.add} isDragging={dragging} />
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <KindFilter items={all} value={kindShown} onChange={setKind} />
            <span className='ms-auto text-sm text-muted'>{t('xrays.images', { count: list.length })}</span>
          </div>
          <XrayGallery items={list} onOpen={setViewIndex} />
        </>
      )}

      {/* Whole-tab drop target while dragging files over it */}
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute -inset-2 z-10 flex items-center justify-center rounded-3xl border-2 border-dashed border-accent bg-background/80 backdrop-blur-[2px] transition-opacity',
          dragging && all.length > 0 ? 'opacity-100' : 'opacity-0'
        )}
      >
        <span className='flex items-center gap-2 rounded-2xl bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-lg'>
          <Icon icon='lucide:image-up' fontSize={18} />
          {t('xrays.drop.release')}
        </span>
      </div>

      <UploadDialog queue={queue} />
      <XrayViewer
        items={list}
        index={viewing ? viewIndex : null}
        onIndexChange={setViewIndex}
        onClose={() => setViewIndex(null)}
        onEdit={setEditing}
        onDelete={setDeleting}
        paused={!!editing || !!deleting}
      />
      <XrayEditForm xray={editing} isOpen={!!editing} onOpenChange={o => !o && setEditing(null)} />
      <ConfirmDialog
        isOpen={!!deleting}
        onOpenChange={o => !o && setDeleting(null)}
        title={t('xrays.delete.title')}
        body={t('xrays.delete.body')}
        onConfirm={onDelete}
        isPending={del.isPending}
      />
    </div>
  )
}

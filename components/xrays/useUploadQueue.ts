'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from '@/components/ui'
import { errorMessage } from '@/lib/api'
import { useUploadXray, type XrayMeta } from '@/lib/api/xrays'
import { PrepareError, looksLikeImage, prepareImage, type PreparedImage } from './resize'

export type QueueStatus = 'preparing' | 'ready' | 'uploading' | 'done' | 'error'

export interface QueueItem {
  key: string
  name: string
  status: QueueStatus
  progress: number // 0..1 while uploading
  error?: string
  /** true when the file itself is unusable (retrying will not help) */
  fatal?: boolean
  prepared?: PreparedImage
}

let seq = 0

/**
 * Files picked / dropped / pasted → shrunk one at a time in the background (phones have little
 * memory) → uploaded one at a time with progress once the user confirms the details.
 */
export function useUploadQueue(patientId: number) {
  const { t } = useTranslation()
  const upload = useUploadXray()
  const [items, setItems] = useState<QueueItem[]>([])
  const [isUploading, setUploading] = useState(false)
  const itemsRef = useRef<QueueItem[]>([])
  const jobs = useRef(new Map<string, Promise<PreparedImage>>())
  const chain = useRef<Promise<unknown>>(Promise.resolve())

  const commit = useCallback((fn: (prev: QueueItem[]) => QueueItem[]) => {
    itemsRef.current = fn(itemsRef.current)
    setItems(itemsRef.current)
  }, [])
  const patch = useCallback(
    (key: string, p: Partial<QueueItem>) => commit(prev => prev.map(i => (i.key === key ? { ...i, ...p } : i))),
    [commit]
  )

  const add = useCallback(
    (files: File[]) => {
      const images = files.filter(f => {
        if (looksLikeImage(f)) return true
        toast.danger(t('xrays.uploader.skipped', { name: f.name }))
        return false
      })
      if (!images.length) return
      const fresh = images.map(f => ({
        key: `u${++seq}`,
        name: f.name,
        status: 'preparing' as const,
        progress: 0,
        file: f
      }))
      commit(prev => [...prev, ...fresh.map(({ file: _f, ...i }) => i)])
      for (const { key, file } of fresh) {
        const job = chain.current.then(() => prepareImage(file))
        chain.current = job.catch(() => undefined)
        jobs.current.set(key, job)
        job.then(
          prepared => {
            if (!itemsRef.current.some(i => i.key === key)) return URL.revokeObjectURL(prepared.previewUrl) // removed meanwhile
            patch(key, { status: 'ready', prepared })
          },
          err => {
            const code = err instanceof PrepareError ? err.code : 'decode'
            patch(key, { status: 'error', fatal: true, error: t(`xrays.errors.${code}`) })
          }
        )
      }
    },
    [commit, patch, t]
  )

  const remove = useCallback(
    (key: string) => {
      const it = itemsRef.current.find(i => i.key === key)
      if (it?.prepared) URL.revokeObjectURL(it.prepared.previewUrl)
      jobs.current.delete(key)
      commit(prev => prev.filter(i => i.key !== key))
    },
    [commit]
  )

  const clear = useCallback(() => {
    for (const i of itemsRef.current) if (i.prepared) URL.revokeObjectURL(i.prepared.previewUrl)
    jobs.current.clear()
    commit(() => [])
  }, [commit])

  useEffect(() => () => clear(), [clear])

  /** Uploads everything not yet uploaded. Returns true when all went through. */
  const uploadAll = useCallback(
    async (meta: XrayMeta) => {
      const todo = itemsRef.current.filter(i => i.status !== 'done' && !i.fatal)
      if (!todo.length) {
        if (itemsRef.current.some(i => i.status === 'done')) {
          clear()
          return true
        }
        toast.danger(t('xrays.uploader.nothing'))
        return false
      }
      setUploading(true)
      let failed = 0
      for (const item of todo) {
        if (!itemsRef.current.some(i => i.key === item.key)) continue
        let prepared: PreparedImage
        try {
          prepared = await jobs.current.get(item.key)!
        } catch {
          continue // already marked as a fatal error
        }
        patch(item.key, { status: 'uploading', progress: 0, error: undefined })
        try {
          await upload.mutateAsync({
            patientId,
            file: prepared.file,
            thumb: prepared.thumb,
            width: prepared.width,
            height: prepared.height,
            meta,
            onProgress: f => patch(item.key, { progress: f })
          })
          patch(item.key, { status: 'done', progress: 1 })
        } catch (err) {
          failed++
          patch(item.key, { status: 'error', progress: 0, error: errorMessage(err, t) })
        }
      }
      setUploading(false)
      const done = itemsRef.current.filter(i => i.status === 'done').length
      // Files that could not be read were already flagged in the list; only network/server failures keep it open.
      if (failed && itemsRef.current.some(i => i.status === 'error' && !i.fatal)) {
        toast.danger(t('xrays.uploader.someFailed'))
        return false
      }
      if (!done) return false
      toast.success(done > 1 ? t('xrays.uploader.saved') : t('xrays.uploader.savedOne'))
      clear()
      return true
    },
    [clear, patch, patientId, t, upload]
  )

  return { items, isUploading, add, remove, clear, uploadAll }
}

export type UploadQueue = ReturnType<typeof useUploadQueue>

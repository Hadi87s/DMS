'use client'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { InferType } from 'yup'
import { apiClient, keys } from '.'
import type { Xray } from '@/lib/types'
import type { xrayMetaSchema } from '@/lib/validation'

export type XrayMeta = InferType<typeof xrayMetaSchema>

/** One shrunk image ready to send (see components/xrays/resize.ts). */
export interface XrayUpload {
  patientId: number
  file: Blob
  thumb: Blob | null
  width: number
  height: number
  meta: XrayMeta
  onProgress?: (fraction: number) => void
}

export const xrayKeys = {
  list: (patientId: number) => [...keys.xrays, patientId] as const
}

export function useXrays(patientId: number) {
  return useQuery({
    queryKey: xrayKeys.list(patientId),
    queryFn: () => apiClient.get<{ items: Xray[] }>(`/patients/${patientId}/xrays`).then(r => r.data.items),
    enabled: patientId > 0
  })
}

function useRefresh() {
  const qc = useQueryClient()
  return (patientId: number) => {
    qc.invalidateQueries({ queryKey: xrayKeys.list(patientId) })
    qc.invalidateQueries({ queryKey: keys.patient(patientId) }) // tab counter
  }
}

/** Uploads one image (multipart) with progress. Call once per file. */
export function useUploadXray() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ patientId, file, thumb, width, height, meta, onProgress }: XrayUpload) => {
      const form = new FormData()
      const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
      form.append('file', file, `xray.${ext}`)
      if (thumb) form.append('thumb', thumb, 'thumb.jpg')
      form.append('kind', meta.kind)
      form.append('takenAt', meta.takenAt)
      form.append('teeth', JSON.stringify(meta.teeth ?? []))
      if (meta.note) form.append('note', meta.note)
      form.append('width', String(width))
      form.append('height', String(height))
      return apiClient
        .post<Xray>(`/patients/${patientId}/xrays`, form, {
          // Let the browser set the multipart boundary (apiClient defaults to JSON).
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 180_000, // slow phone connections
          onUploadProgress: e => onProgress?.(e.total ? e.loaded / e.total : 0)
        })
        .then(r => r.data)
    },
    onSuccess: x => refresh(x.patientId)
  })
}

export function useUpdateXray() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: XrayMeta }) =>
      apiClient.patch<Xray>(`/xrays/${id}`, data).then(r => r.data),
    onSuccess: x => refresh(x.patientId)
  })
}

export function useDeleteXray() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (x: Pick<Xray, 'id' | 'patientId'>) => apiClient.delete(`/xrays/${x.id}`).then(() => x),
    onSuccess: x => refresh(x.patientId)
  })
}

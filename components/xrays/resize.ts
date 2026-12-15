'use client'

// Shrinks an image in the browser before upload: Vercel accepts ~4.5 MB per request and the free
// database holds ~0.5 GB, so a 12 MP phone photo (4–8 MB) becomes a ~2400 px JPEG (usually 300–900 KB)
// plus a small thumbnail. Re-encoding also drops EXIF data (e.g. the phone's GPS location).
import { MAX_XRAY_BYTES } from '@/lib/constants'

export const MAX_SIDE = 2400
export const THUMB_SIDE = 480 // sharp on 2x screens in the gallery grid
const QUALITY = 0.9
const THUMB_QUALITY = 0.8
/** A JPEG/PNG/WEBP this small and within MAX_SIDE is uploaded untouched (no quality loss). */
const KEEP_ORIGINAL_BYTES = 1024 * 1024
const KEEPABLE = ['image/jpeg', 'image/png', 'image/webp']

export type PrepareErrorCode = 'badType' | 'decode' | 'tooBig'
export class PrepareError extends Error {
  constructor(public code: PrepareErrorCode) {
    super(code)
  }
}

export interface PreparedImage {
  file: Blob
  thumb: Blob
  width: number
  height: number
  /** object URL of the thumbnail (revoke when done) */
  previewUrl: string
  originalSize: number
}

/** Files we will try to read. Some phones give an empty type, so those are tried too. */
export function looksLikeImage(f: File) {
  return f.type === '' ? /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif|tiff?)$/i.test(f.name) : f.type.startsWith('image/')
}

type Decoded = { source: CanvasImageSource; width: number; height: number; close: () => void }

async function decode(file: Blob): Promise<Decoded> {
  // createImageBitmap decodes off the main thread and applies the EXIF rotation.
  if (typeof createImageBitmap === 'function') {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
      return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() }
    } catch {
      /* fall back to <img> (older Safari, some formats) */
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    await img.decode()
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) }
  } catch {
    URL.revokeObjectURL(url)
    throw new PrepareError('decode')
  }
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

/** Draws `source` scaled to fit `maxSide`, halving step by step for a smooth result. */
function drawScaled(source: CanvasImageSource, sw: number, sh: number, maxSide: number): HTMLCanvasElement {
  const scale = Math.min(1, maxSide / Math.max(sw, sh))
  const w = Math.max(1, Math.round(sw * scale))
  const h = Math.max(1, Math.round(sh * scale))
  let cur: CanvasImageSource = source
  let cw = sw
  let ch = sh
  while (cw / 2 > w * 1.5) {
    const nw = Math.round(cw / 2)
    const nh = Math.round(ch / 2)
    const step = canvas(nw, nh)
    const ctx = step.getContext('2d')!
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(cur, 0, 0, nw, nh)
    cur = step
    cw = nw
    ch = nh
  }
  const out = canvas(w, h)
  const ctx = out.getContext('2d')!
  ctx.fillStyle = '#fff' // JPEG has no transparency
  ctx.fillRect(0, 0, w, h)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(cur, 0, 0, w, h)
  return out
}

function toBlob(c: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    c.toBlob(b => (b ? resolve(b) : reject(new PrepareError('decode'))), 'image/jpeg', quality)
  )
}

/** Decode → auto-orient → downscale → JPEG, plus a thumbnail. */
export async function prepareImage(file: File): Promise<PreparedImage> {
  if (!looksLikeImage(file)) throw new PrepareError('badType')
  const img = await decode(file)
  try {
    const long = Math.max(img.width, img.height)
    let full: Blob | null = null
    let width = img.width
    let height = img.height

    if (KEEPABLE.includes(file.type) && long <= MAX_SIDE && file.size <= KEEP_ORIGINAL_BYTES) {
      full = file
    } else {
      // Shrink; if still over the limit (very rare at 2400 px) lower the quality, then the size.
      for (const [side, q] of [
        [MAX_SIDE, QUALITY],
        [MAX_SIDE, 0.8],
        [2000, 0.75],
        [1600, 0.7]
      ] as const) {
        const c = drawScaled(img.source, img.width, img.height, side)
        const blob = await toBlob(c, q)
        width = c.width
        height = c.height
        if (blob.size <= MAX_XRAY_BYTES) {
          full = blob
          break
        }
      }
    }
    if (!full) throw new PrepareError('tooBig')

    const thumbCanvas = drawScaled(img.source, img.width, img.height, THUMB_SIDE)
    const thumb = await toBlob(thumbCanvas, THUMB_QUALITY)
    return { file: full, thumb, width, height, previewUrl: URL.createObjectURL(thumb), originalSize: file.size }
  } finally {
    img.close()
  }
}

/** Images from a paste event (Ctrl+V of a screenshot or a copied X-ray). */
export function imagesFromClipboard(e: ClipboardEvent): File[] {
  const out: File[] = []
  for (const item of Array.from(e.clipboardData?.items ?? [])) {
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      const f = item.getAsFile()
      if (f)
        out.push(
          new File([f], f.name || `clipboard.${item.type.split('/')[1] || 'png'}`, { type: f.type || item.type })
        )
    }
  }
  return out
}

/** 655360 → "640 KB", 4404019 → "4.2 MB" */
export function fmtBytes(n: number) {
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

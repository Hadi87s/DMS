import 'server-only'
import { eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { notFound } from './http'
import type { Xray } from '@/lib/types'
import type { XrayKind } from '@/lib/constants'

// Shared by the X-ray API routes. The image bytes are never part of these rows (lists stay small);
// they are streamed by /api/xrays/:id/image and /api/xrays/:id/thumb.

export const xrayColumns = {
  id: schema.xrays.id,
  patientId: schema.xrays.patientId,
  kind: schema.xrays.kind,
  takenAt: schema.xrays.takenAt,
  teeth: schema.xrays.teeth,
  note: schema.xrays.note,
  mime: schema.xrays.mime,
  size: schema.xrays.size,
  width: schema.xrays.width,
  height: schema.xrays.height,
  createdAt: schema.xrays.createdAt
}

type XrayRow = {
  id: number
  patientId: number
  kind: string
  takenAt: string
  teeth: number[]
  note: string | null
  mime: string
  size: number
  width: number | null
  height: number | null
  createdAt: Date
}

export function toXray(r: XrayRow): Xray {
  return {
    ...r,
    kind: r.kind as XrayKind,
    teeth: r.teeth ?? [],
    createdAt: r.createdAt.toISOString(),
    imageUrl: `/api/xrays/${r.id}/image`,
    thumbUrl: `/api/xrays/${r.id}/thumb`
  }
}

export async function getXray(id: number): Promise<Xray> {
  const [row] = await db.select(xrayColumns).from(schema.xrays).where(eq(schema.xrays.id, id))
  if (!row) throw notFound()
  return toXray(row)
}

/** Real type of an image from its first bytes (the browser-declared type is not trusted). */
export function sniffImage(buf: Uint8Array): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg'
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png'
  if (
    buf.length >= 12 &&
    String.fromCharCode(buf[0], buf[1], buf[2], buf[3]) === 'RIFF' &&
    String.fromCharCode(buf[8], buf[9], buf[10], buf[11]) === 'WEBP'
  )
    return 'image/webp'
  return null
}

export const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

/** Streams stored image bytes. Ids never change content, so browsers may cache them for good. */
export function imageResponse(bytes: Buffer, mime: string, download?: { filename: string }) {
  const headers: Record<string, string> = {
    'Content-Type': mime,
    'Content-Length': String(bytes.byteLength),
    'Cache-Control': 'private, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': download ? `attachment; filename="${download.filename}"` : 'inline'
  }
  return new Response(new Uint8Array(bytes), { headers })
}

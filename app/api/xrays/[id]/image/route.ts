import { eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { intId, notFound, route } from '@/lib/server/http'
import { EXT, imageResponse } from '@/lib/server/xrays'

type P = { id: string }

// GET /api/xrays/:id/image             → the full image (inline, cached for good)
// GET /api/xrays/:id/image?download=1  → as a file named like "0003-panoramic-2026-12-15.jpg"
// Auth also works through the accessToken cookie, which <img> and download links send.
export const GET = route<P>(async ({ req, params }) => {
  const id = intId(params.id)
  const [row] = await db
    .select({
      data: schema.xrays.data,
      mime: schema.xrays.mime,
      patientId: schema.xrays.patientId,
      kind: schema.xrays.kind,
      takenAt: schema.xrays.takenAt
    })
    .from(schema.xrays)
    .where(eq(schema.xrays.id, id))
  if (!row) throw notFound()
  const download = req.nextUrl.searchParams.get('download') === '1'
  const kind = row.kind.replace(/[^a-z0-9_-]/gi, '')
  const filename = `${String(row.patientId).padStart(4, '0')}-${kind}-${row.takenAt}-${id}.${EXT[row.mime] ?? 'jpg'}`
  return imageResponse(row.data, row.mime, download ? { filename } : undefined)
})

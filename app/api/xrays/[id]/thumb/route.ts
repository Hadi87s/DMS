import { eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { intId, notFound, route } from '@/lib/server/http'
import { imageResponse, sniffImage } from '@/lib/server/xrays'

type P = { id: string }

// GET /api/xrays/:id/thumb → the small preview (falls back to the full image when none was stored).
export const GET = route<P>(async ({ params }) => {
  const id = intId(params.id)
  const [row] = await db
    .select({ thumb: schema.xrays.thumb, mime: schema.xrays.mime })
    .from(schema.xrays)
    .where(eq(schema.xrays.id, id))
  if (!row) throw notFound()
  if (row.thumb) return imageResponse(row.thumb, sniffImage(row.thumb) ?? 'image/jpeg')
  const [full] = await db.select({ data: schema.xrays.data }).from(schema.xrays).where(eq(schema.xrays.id, id))
  return imageResponse(full.data, row.mime)
})

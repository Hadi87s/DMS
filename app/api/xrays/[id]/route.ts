import { eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { xrayMetaSchema } from '@/lib/validation'
import { body, intId, notFound, route } from '@/lib/server/http'
import { getXray, toXray, xrayColumns } from '@/lib/server/xrays'

type P = { id: string }

// GET /api/xrays/:id → one X-ray's details (no bytes).
export const GET = route<P>(async ({ params }) => getXray(intId(params.id)))

// PATCH /api/xrays/:id → change kind / date / teeth / note. The image itself never changes.
export const PATCH = route<P>(async ({ req, params }) => {
  const id = intId(params.id)
  const data = await body(req, xrayMetaSchema)
  const [row] = await db
    .update(schema.xrays)
    .set({ kind: data.kind, takenAt: data.takenAt, teeth: data.teeth, note: data.note })
    .where(eq(schema.xrays.id, id))
    .returning(xrayColumns)
  if (!row) throw notFound()
  return toXray(row)
})

// DELETE /api/xrays/:id → the doctor and the assistant may both remove an image.
export const DELETE = route<P>(async ({ params }) => {
  const id = intId(params.id)
  const res = await db.delete(schema.xrays).where(eq(schema.xrays.id, id)).returning({ id: schema.xrays.id })
  if (!res.length) throw notFound()
  return { ok: true }
})

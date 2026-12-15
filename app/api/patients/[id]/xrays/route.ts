import { desc, eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { xrayMetaSchema } from '@/lib/validation'
import { MAX_XRAY_BYTES } from '@/lib/constants'
import { HttpError, badRequest, intId, notFound, route } from '@/lib/server/http'
import { sniffImage, toXray, xrayColumns } from '@/lib/server/xrays'

type P = { id: string }

const MAX_THUMB_BYTES = 400 * 1024
const tooBig = () => new HttpError(413, 'xrays.errors.tooBig', 'TOO_BIG')
const badType = () => new HttpError(415, 'xrays.errors.badType', 'BAD_TYPE')

// GET /api/patients/:id/xrays → the patient's X-rays and photos, newest first (metadata only).
export const GET = route<P>(async ({ params }) => {
  const id = intId(params.id)
  const rows = await db
    .select(xrayColumns)
    .from(schema.xrays)
    .where(eq(schema.xrays.patientId, id))
    .orderBy(desc(schema.xrays.takenAt), desc(schema.xrays.id))
  return { items: rows.map(toXray) }
})

/**
 * POST /api/patients/:id/xrays (multipart/form-data)
 *   file   the image, already shrunk by the browser (JPEG, PNG or WEBP, ≤ MAX_XRAY_BYTES)
 *   thumb  a small JPEG preview (optional; the full image is served instead when missing)
 *   kind, takenAt, teeth (JSON array), note, width, height
 */
export const POST = route<P>(async ({ req, params, user }) => {
  const patientId = intId(params.id)

  const len = Number(req.headers.get('content-length') || 0)
  if (len > MAX_XRAY_BYTES + MAX_THUMB_BYTES + 64 * 1024) throw tooBig()

  let form: FormData
  try {
    form = await req.formData()
  } catch {
    throw badRequest()
  }

  const file = form.get('file')
  if (!(file instanceof Blob) || file.size === 0) throw badRequest('xrays.errors.noFile')
  if (file.size > MAX_XRAY_BYTES) throw tooBig()
  const data = Buffer.from(await file.arrayBuffer())
  const mime = sniffImage(data)
  if (!mime) throw badType()

  let thumb: Buffer | null = null
  const t = form.get('thumb')
  if (t instanceof Blob && t.size > 0) {
    if (t.size > MAX_THUMB_BYTES) throw tooBig()
    thumb = Buffer.from(await t.arrayBuffer())
    if (!sniffImage(thumb)) throw badType()
  }

  let teeth: unknown = []
  try {
    teeth = JSON.parse(String(form.get('teeth') ?? '[]') || '[]')
  } catch {
    throw badRequest()
  }
  const meta = await xrayMetaSchema.validate(
    { kind: form.get('kind'), takenAt: form.get('takenAt'), teeth, note: form.get('note') ?? null },
    { abortEarly: false, stripUnknown: true }
  )
  const dim = (k: string) => {
    const n = Number(form.get(k))
    return Number.isInteger(n) && n > 0 && n < 100_000 ? n : null
  }

  const [p] = await db.select({ id: schema.patients.id }).from(schema.patients).where(eq(schema.patients.id, patientId))
  if (!p) throw notFound()

  const [row] = await db
    .insert(schema.xrays)
    .values({
      patientId,
      kind: meta.kind,
      takenAt: meta.takenAt,
      teeth: meta.teeth,
      note: meta.note,
      mime,
      size: data.byteLength,
      width: dim('width'),
      height: dim('height'),
      data,
      thumb,
      createdBy: user.id
    })
    .returning(xrayColumns)
  return toXray(row)
})

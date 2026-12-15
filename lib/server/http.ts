import 'server-only'
import { NextResponse, type NextRequest } from 'next/server'
import { ValidationError, type AnyObjectSchema, type InferType } from 'yup'
import { getSessionUser, type SessionUser } from './auth'
import type { Role } from '@/lib/constants'

/** Thrown inside a handler to answer with a status + message key (translated in the UI). */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string
  ) {
    super(message)
  }
}

export const notFound = () => new HttpError(404, 'common.errors.notFound', 'NOT_FOUND')
export const badRequest = (message = 'common.errors.badRequest') => new HttpError(400, message, 'BAD_REQUEST')

type Ctx<P> = { params: Promise<P> }
type Handler<P> = (args: { req: NextRequest; user: SessionUser; params: P }) => Promise<unknown>

/**
 * Wraps an API route: requires a signed-in user (optionally one of `roles`), turns thrown
 * HttpError / yup ValidationError into JSON, and serialises the return value.
 *
 *   401 → not signed in (the client tries a token refresh, then sends the user to /login)
 *   403 + code FORBIDDEN → signed in but not allowed (the client keeps the session)
 */
export function route<P = Record<string, string>>(handler: Handler<P>, opts: { roles?: Role[] } = {}) {
  return async (req: NextRequest, ctx: Ctx<P>) => {
    try {
      const user = await getSessionUser(req)
      if (!user) return NextResponse.json({ message: 'common.errors.unauthenticated', code: 'UNAUTHENTICATED' }, { status: 401 })
      if (opts.roles && !opts.roles.includes(user.role))
        return NextResponse.json({ message: 'common.errors.forbidden', code: 'FORBIDDEN' }, { status: 403 })
      const params = ctx?.params ? await ctx.params : ({} as P)
      const result = await handler({ req, user, params })
      if (result instanceof Response) return result
      return NextResponse.json(result ?? { ok: true })
    } catch (err) {
      return errorResponse(err)
    }
  }
}

export function errorResponse(err: unknown) {
  if (err instanceof HttpError) return NextResponse.json({ message: err.message, code: err.code }, { status: err.status })
  if (err instanceof ValidationError)
    return NextResponse.json(
      { message: 'common.errors.validation', code: 'VALIDATION', errors: err.inner.length ? err.inner.map(e => ({ path: e.path, message: e.message })) : [{ path: err.path, message: err.message }] },
      { status: 400 }
    )
  console.error(err)
  return NextResponse.json({ message: 'common.errors.server', code: 'SERVER' }, { status: 500 })
}

/** Reads and validates a JSON body with a yup schema (unknown keys are dropped). */
export async function body<S extends AnyObjectSchema>(req: NextRequest, schema: S): Promise<InferType<S>> {
  let raw: unknown
  try {
    raw = await req.json()
  } catch {
    throw badRequest()
  }
  return schema.validate(raw, { abortEarly: false, stripUnknown: true })
}

/** Parses a positive integer id from a route param. */
export function intId(v: string | undefined): number {
  const n = Number(v)
  if (!Number.isInteger(n) || n <= 0) throw notFound()
  return n
}

/** Query-string helpers. */
export function q(req: NextRequest) {
  const sp = req.nextUrl.searchParams
  return {
    str: (k: string) => sp.get(k)?.trim() || undefined,
    int: (k: string) => {
      const v = sp.get(k)
      const n = v == null ? NaN : Number(v)
      return Number.isFinite(n) ? Math.trunc(n) : undefined
    },
    date: (k: string) => {
      const v = sp.get(k)
      return v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined
    },
    iso: (k: string) => {
      const v = sp.get(k)
      return v && !Number.isNaN(Date.parse(v)) ? new Date(v) : undefined
    }
  }
}

export const CLINIC_TZ = process.env.CLINIC_TZ || 'Asia/Hebron'

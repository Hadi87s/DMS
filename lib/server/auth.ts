import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
import { eq } from 'drizzle-orm'
import type { NextRequest } from 'next/server'
import { db, schema } from '@/db'
import type { Role } from '@/lib/constants'

export const ACCESS_COOKIE = 'accessToken' // read by proxy.ts (page guard) and by <img> requests
export const REFRESH_COOKIE = 'refreshToken' // httpOnly, only sent to /api/auth/*
export const ACCESS_TTL_SECONDS = 60 * 60 * 24 * 7 // matches the cookie life set by AuthContext
export const REFRESH_TTL_SECONDS = 60 * 60 * 24 * 30

export interface SessionUser {
  id: number
  name: string
  email: string
  role: Role
}

function secret() {
  const s = process.env.AUTH_SECRET
  if (!s || s.length < 32) throw new Error('AUTH_SECRET must be set (32+ characters).')
  return new TextEncoder().encode(s)
}

export async function signAccessToken(u: SessionUser) {
  return new SignJWT({ email: u.email, name: u.name, role: u.role, typ: 'access' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(u.id))
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TTL_SECONDS}s`)
    .sign(secret())
}

export async function signRefreshToken(userId: number) {
  return new SignJWT({ typ: 'refresh' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime(`${REFRESH_TTL_SECONDS}s`)
    .sign(secret())
}

/** Verifies a token and returns its user id, or null. */
export async function verifyToken(token: string, typ: 'access' | 'refresh'): Promise<number | null> {
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ['HS256'] })
    if (payload.typ !== typ || !payload.sub) return null
    return Number(payload.sub)
  } catch {
    return null
  }
}

/** Loads an active user by id (so a deactivated account is locked out at once). */
export async function loadUser(id: number): Promise<SessionUser | null> {
  const [u] = await db
    .select({ id: schema.users.id, name: schema.users.name, email: schema.users.email, role: schema.users.role, active: schema.users.active })
    .from(schema.users)
    .where(eq(schema.users.id, id))
  if (!u || !u.active) return null
  return { id: u.id, name: u.name, email: u.email, role: u.role as Role }
}

/**
 * The signed-in user for an API request: the Bearer header, or — for reads only (e.g. <img> requests
 * for X-rays) — the access cookie. Writes always need the header, so a cookie alone can't change data.
 */
export async function getSessionUser(req: NextRequest): Promise<SessionUser | null> {
  const header = req.headers.get('authorization')
  const isRead = req.method === 'GET' || req.method === 'HEAD'
  const token = header?.startsWith('Bearer ') ? header.slice(7) : isRead ? req.cookies.get(ACCESS_COOKIE)?.value : undefined
  if (!token) return null
  const id = await verifyToken(token, 'access')
  return id ? loadUser(id) : null
}

export function cookieOptions(maxAge: number, httpOnly: boolean, path = '/') {
  return {
    httpOnly,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path,
    maxAge
  }
}

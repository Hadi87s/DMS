import { NextResponse, type NextRequest } from 'next/server'
import bcrypt from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { loginSchema } from '@/lib/validation'
import { body, errorResponse, HttpError } from '@/lib/server/http'
import { cookieOptions, REFRESH_COOKIE, REFRESH_TTL_SECONDS, signAccessToken, signRefreshToken } from '@/lib/server/auth'
import type { Role } from '@/lib/constants'

// Small brake on password guessing: 8 failed tries per email per 15 minutes (per server instance).
const failures = new Map<string, { n: number; until: number }>()
const WINDOW = 15 * 60_000

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await body(req, loginSchema)
    const f = failures.get(email)
    if (f && f.n >= 8 && f.until > Date.now()) throw new HttpError(429, 'auth.errors.tooMany')

    const [u] = await db.select().from(schema.users).where(eq(schema.users.email, email))
    const ok = !!u && u.active && (await bcrypt.compare(password, u.passwordHash))
    if (!ok) {
      const cur = f && f.until > Date.now() ? f : { n: 0, until: Date.now() + WINDOW }
      failures.set(email, { n: cur.n + 1, until: cur.until })
      throw new HttpError(400, 'auth.errors.invalid')
    }
    failures.delete(email)

    const user = { id: u.id, name: u.name, email: u.email, role: u.role as Role }
    const res = NextResponse.json({ user, accessToken: await signAccessToken(user) })
    res.cookies.set(REFRESH_COOKIE, await signRefreshToken(u.id), cookieOptions(REFRESH_TTL_SECONDS, true, '/api/auth'))
    return res
  } catch (err) {
    return errorResponse(err)
  }
}

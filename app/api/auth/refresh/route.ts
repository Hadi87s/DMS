import { NextResponse, type NextRequest } from 'next/server'
import { ACCESS_COOKIE, ACCESS_TTL_SECONDS, REFRESH_COOKIE, cookieOptions, loadUser, signAccessToken, verifyToken } from '@/lib/server/auth'

// Issues a new access token from the httpOnly refresh cookie. Also refreshes the access cookie the
// page guard (proxy.ts) reads, so pages stay reachable after the old token expires.
export async function POST(req: NextRequest) {
  const token = req.cookies.get(REFRESH_COOKIE)?.value
  const id = token ? await verifyToken(token, 'refresh') : null
  const user = id ? await loadUser(id) : null
  if (!user) return NextResponse.json({ message: 'common.errors.unauthenticated', code: 'UNAUTHENTICATED' }, { status: 401 })
  const access = await signAccessToken(user)
  const res = NextResponse.json({ token: access, user })
  res.cookies.set(ACCESS_COOKIE, access, cookieOptions(ACCESS_TTL_SECONDS, false))
  return res
}

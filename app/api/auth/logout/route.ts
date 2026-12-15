import { NextResponse } from 'next/server'
import { ACCESS_COOKIE, REFRESH_COOKIE, cookieOptions } from '@/lib/server/auth'

export async function POST() {
  const res = NextResponse.json({ ok: true })
  res.cookies.set(REFRESH_COOKIE, '', cookieOptions(0, true, '/api/auth'))
  res.cookies.set(ACCESS_COOKIE, '', cookieOptions(0, false))
  return res
}

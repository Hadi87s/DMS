import bcrypt from 'bcryptjs'
import { and, eq, ne, sql } from 'drizzle-orm'
import { db, schema } from '@/db'
import { userSchema } from '@/lib/validation'
import { body, HttpError, intId, notFound, route } from '@/lib/server/http'
import type { User } from '@/lib/types'
import type { Role } from '@/lib/constants'

type P = { id: string }

/** Active admins other than `id`. */
async function otherActiveAdmins(id: number) {
  const [{ n }] = await db.execute<{ n: number }>(sql`select count(*)::int as n from users where role = 'admin' and active and id <> ${id}`)
  return n
}

// PATCH /api/users/:id → save name, email, role, active; `password` (optional) sets a new password.
// Guards: you can't deactivate or demote yourself, and the last active admin always stays.
export const PATCH = route<P>(
  async ({ req, params, user: me }) => {
    const id = intId(params.id)
    const data = await body(req, userSchema)
    const [cur] = await db.select().from(schema.users).where(eq(schema.users.id, id))
    if (!cur) throw notFound()

    const losesAdmin = cur.role === 'admin' && cur.active && (data.role !== 'admin' || !data.active)
    if (id === me.id && losesAdmin) throw new HttpError(409, 'settings.users.notSelf', 'SELF')
    if (losesAdmin && (await otherActiveAdmins(id)) === 0) throw new HttpError(409, 'settings.users.lastAdmin', 'LAST_ADMIN')

    const [clash] = await db
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(and(eq(schema.users.email, data.email), ne(schema.users.id, id)))
    if (clash) throw new HttpError(409, 'settings.users.emailExists', 'EXISTS')

    const [row] = await db
      .update(schema.users)
      .set({
        name: data.name,
        email: data.email,
        role: data.role,
        active: data.active,
        ...(data.password ? { passwordHash: await bcrypt.hash(data.password, 10) } : {})
      })
      .where(eq(schema.users.id, id))
      .returning({
        id: schema.users.id,
        name: schema.users.name,
        email: schema.users.email,
        role: schema.users.role,
        active: schema.users.active,
        createdAt: schema.users.createdAt
      })
    return { ...row, role: row.role as Role, createdAt: row.createdAt.toISOString() } satisfies User
  },
  { roles: ['admin'] }
)

// DELETE /api/users/:id → remove a user (records they entered stay, without their name).
export const DELETE = route<P>(
  async ({ params, user: me }) => {
    const id = intId(params.id)
    if (id === me.id) throw new HttpError(409, 'settings.users.notSelf', 'SELF')
    const [cur] = await db.select({ role: schema.users.role, active: schema.users.active }).from(schema.users).where(eq(schema.users.id, id))
    if (!cur) throw notFound()
    if (cur.role === 'admin' && cur.active && (await otherActiveAdmins(id)) === 0) throw new HttpError(409, 'settings.users.lastAdmin', 'LAST_ADMIN')
    await db.delete(schema.users).where(eq(schema.users.id, id))
    return { ok: true }
  },
  { roles: ['admin'] }
)

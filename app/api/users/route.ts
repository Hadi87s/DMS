import bcrypt from 'bcryptjs'
import { asc, eq } from 'drizzle-orm'
import { ValidationError } from 'yup'
import { db, schema } from '@/db'
import { userSchema } from '@/lib/validation'
import { body, HttpError, route } from '@/lib/server/http'
import type { User } from '@/lib/types'
import type { Role } from '@/lib/constants'

const columns = {
  id: schema.users.id,
  name: schema.users.name,
  email: schema.users.email,
  role: schema.users.role,
  active: schema.users.active,
  createdAt: schema.users.createdAt
}

// GET /api/users → everyone who can sign in (admin only). Never returns password hashes.
export const GET = route(
  async () => {
    const rows = await db.select(columns).from(schema.users).orderBy(asc(schema.users.id))
    const items: User[] = rows.map(r => ({ ...r, role: r.role as Role, createdAt: r.createdAt.toISOString() }))
    return { items }
  },
  { roles: ['admin'] }
)

// POST /api/users → add a user with an initial password.
export const POST = route(
  async ({ req }) => {
    const data = await body(req, userSchema)
    if (!data.password) throw new ValidationError('common.validation.required', undefined, 'password')
    const [exists] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, data.email))
    if (exists) throw new HttpError(409, 'settings.users.emailExists', 'EXISTS')
    const [row] = await db
      .insert(schema.users)
      .values({ name: data.name, email: data.email, role: data.role, active: data.active, passwordHash: await bcrypt.hash(data.password, 10) })
      .returning(columns)
    return { ...row, role: row.role as Role, createdAt: row.createdAt.toISOString() } satisfies User
  },
  { roles: ['admin'] }
)

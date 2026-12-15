import bcrypt from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { changePasswordSchema } from '@/lib/validation'
import { body, HttpError, route } from '@/lib/server/http'

export const POST = route(async ({ req, user }) => {
  const { currentPassword, newPassword } = await body(req, changePasswordSchema)
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, user.id))
  if (!u || !(await bcrypt.compare(currentPassword, u.passwordHash))) throw new HttpError(400, 'settings.password.wrongCurrent')
  await db.update(schema.users).set({ passwordHash: await bcrypt.hash(newPassword, 10) }).where(eq(schema.users.id, user.id))
  return { ok: true }
})

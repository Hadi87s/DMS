import { sql } from 'drizzle-orm'
import { db, schema } from '@/db'
import { clinicSettingsSchema } from '@/lib/validation'
import { body, route } from '@/lib/server/http'
import { readSettings } from '@/lib/server/settings'

export const GET = route(async () => readSettings())

export const PUT = route(
  async ({ req }) => {
    const data = await body(req, clinicSettingsSchema)
    for (const [key, value] of Object.entries(data)) {
      // Empty optional fields are null: store JSON null (a bare NULL breaks the NOT NULL column).
      const json = sql`${JSON.stringify(value ?? null)}::jsonb`
      await db
        .insert(schema.settings)
        .values({ key, value: json })
        .onConflictDoUpdate({ target: schema.settings.key, set: { value: json } })
    }
    return readSettings()
  },
  { roles: ['admin'] }
)

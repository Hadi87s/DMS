import 'server-only'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

// One connection pool per server process (kept across hot reloads in dev).
// `prepare: false` keeps it compatible with Neon's pooled (PgBouncer) connection string.
const globalForDb = globalThis as unknown as { __dmsSql?: postgres.Sql }

function connect() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.')
  return postgres(url, { prepare: false, max: 5, idle_timeout: 20 })
}

export const sql = globalForDb.__dmsSql ?? connect()
if (process.env.NODE_ENV !== 'production') globalForDb.__dmsSql = sql

export const db = drizzle(sql, { schema })
export { schema }

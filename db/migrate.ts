// Applies the SQL migrations in db/migrations to DATABASE_URL.   npm run db:migrate
import { loadEnvConfig } from '@next/env'
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import postgres from 'postgres'

loadEnvConfig(process.cwd())

async function main() {
  const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false, onnotice: () => {} })
  await migrate(drizzle(sql), { migrationsFolder: './db/migrations' })
  await sql.end()
  console.log('Migrations applied.')
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})

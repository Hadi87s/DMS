import 'server-only'
import { db, schema } from '@/db'
import type { ClinicSettings } from '@/lib/types'

const DEFAULTS: ClinicSettings = {
  clinicName: 'عيادة الأسنان',
  doctorName: null,
  clinicPhone: null,
  clinicAddress: null,
  currency: 'ILS',
  appointmentMinutes: 30
}

export async function readSettings(): Promise<ClinicSettings> {
  const rows = await db.select().from(schema.settings)
  const out: Record<string, unknown> = { ...DEFAULTS }
  for (const r of rows) out[r.key] = r.value
  return out as unknown as ClinicSettings
}

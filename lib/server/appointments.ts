import 'server-only'
import { sql } from 'drizzle-orm'
import type { AppointmentStatus, Condition } from '@/lib/constants'
import type { AppointmentItem } from '@/lib/api/appointments'

/** Columns for an appointment joined with its patient (`appointments a join patients p`). */
export const appointmentCols = sql`a.id, a.patient_id, a.starts_at, a.duration_min, a.reason, a.status, a.notes, a.created_at,
  p.full_name as patient_name, p.phone as patient_phone, p.conditions as patient_conditions`

export function toAppointment(r: Record<string, unknown>): AppointmentItem {
  return {
    id: r.id as number,
    patientId: r.patient_id as number,
    patientName: r.patient_name as string,
    patientPhone: (r.patient_phone as string) ?? null,
    patientConditions: ((r.patient_conditions as Condition[]) ?? []) as Condition[],
    startsAt: new Date(r.starts_at as string).toISOString(),
    durationMin: r.duration_min as number,
    reason: (r.reason as string) ?? null,
    status: r.status as AppointmentStatus,
    notes: (r.notes as string) ?? null,
    createdAt: new Date(r.created_at as string).toISOString()
  }
}

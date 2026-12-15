'use client'

import type { Patient } from '@/lib/types'

// Placeholder — replaced by the Appointments feature.
export default function AppointmentsTab({ patient }: { patient: Patient }) {
  return <div className='py-10 text-center text-sm text-muted'>{patient.fullName}</div>
}

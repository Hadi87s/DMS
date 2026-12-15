'use client'

import type { Patient } from '@/lib/types'

// Placeholder — replaced by the Payments feature.
export default function PaymentsTab({ patient }: { patient: Patient }) {
  return <div className='py-10 text-center text-sm text-muted'>{patient.fullName}</div>
}

'use client'

import type { Patient } from '@/lib/types'

// Placeholder — replaced by the Xrays feature.
export default function XraysTab({ patient }: { patient: Patient }) {
  return <div className='py-10 text-center text-sm text-muted'>{patient.fullName}</div>
}

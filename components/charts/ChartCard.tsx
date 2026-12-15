'use client'

import type { ReactNode } from 'react'
import { Card } from '@/components/ui'

export interface ChartCardProps {
  children: ReactNode
  title?: string
}

/** HeroUI card shell around a chart canvas (charts themselves use @mui/x-charts). */
export default function ChartCard({ children, title }: ChartCardProps) {
  return (
    <Card className="h-full overflow-hidden shadow-sm">
      <Card.Content className="p-5">
        {title && <h3 className="text-base font-semibold mb-3">{title}</h3>}
        {children}
      </Card.Content>
    </Card>
  )
}

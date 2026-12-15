'use client'

import { Card } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import SparklineChart from './SparklineChart'
import { useChartColors } from './utils/chartColors'
import { cn } from '@/lib/utils'

export interface StatCardProps {
  title: string
  value: string | number
  /** Positive = up (green), negative = down (red) */
  change: number
  subtitle?: string
  /** Sparkline data points */
  data: number[]
  color?: string
  colors?: string[]
  area?: boolean
}

export default function StatCard({
  title,
  value,
  change,
  subtitle = 'compared to last week',
  data,
  color,
  colors,
  area = true
}: StatCardProps) {
  const chartColors = useChartColors(colors)
  const resolvedColor = color ?? chartColors[0]
  const isUp = change >= 0

  return (
    <Card className="h-full overflow-hidden shadow-sm">
      <Card.Content className="p-5">
        <div className="flex items-stretch gap-3">
          {/* Left: title → value + badge → subtitle */}
          <div className="flex flex-1 flex-col justify-between gap-2">
            <p className="text-sm font-medium text-muted">{title}</p>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-3xl font-bold leading-none">{value}</span>
              <span className="flex items-center gap-1">
                <span
                  className={cn(
                    'flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-white',
                    isUp ? 'bg-success' : 'bg-danger'
                  )}
                >
                  <Icon icon={isUp ? 'lucide:arrow-up' : 'lucide:arrow-down'} fontSize={12} />
                </span>
                <span className={cn('text-sm font-bold', isUp ? 'text-success' : 'text-danger')}>
                  {Math.abs(change)}%
                </span>
              </span>
            </div>

            <p className="text-xs text-muted">{subtitle}</p>
          </div>

          {/* Right: sparkline */}
          <div className="min-h-[80px] w-[42%] self-stretch">
            <SparklineChart data={data} area={area} color={resolvedColor} curve="monotoneX" height={100} />
          </div>
        </div>
      </Card.Content>
    </Card>
  )
}

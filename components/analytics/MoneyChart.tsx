'use client'

import Box from '@mui/material/Box'
import { ChartContainer } from '@mui/x-charts/ChartContainer'
import { BarPlot } from '@mui/x-charts/BarChart'
import { LinePlot, MarkPlot } from '@mui/x-charts/LineChart'
import { ChartsXAxis } from '@mui/x-charts/ChartsXAxis'
import { ChartsYAxis } from '@mui/x-charts/ChartsYAxis'
import { ChartsGrid } from '@mui/x-charts/ChartsGrid'
import { ChartsTooltip } from '@mui/x-charts/ChartsTooltip'
import { ChartsAxisHighlight } from '@mui/x-charts/ChartsAxisHighlight'
import { ChartsReferenceLine } from '@mui/x-charts/ChartsReferenceLine'
import { money } from '@/lib/format'
import type { VizColors } from './vizColors'

/** "₪12K" style axis labels. */
export function compactMoney(v: number, currency: string) {
  const symbol = money(0, currency).replace('0', '')
  const n = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(Math.abs(v))
  return `${v < 0 ? '-' : ''}${symbol}${n}`
}

/**
 * Monthly income (teal) and expenses (amber) as grouped columns, with net profit (violet) as a line
 * on the same money axis. In Arabic the month axis runs right-to-left and the value axis sits on the
 * right. Built on @mui/x-charts (the template's chart engine); the legend is rendered by the caller.
 */
export default function MoneyChart({
  labels,
  income,
  expenses,
  net,
  names,
  currency,
  colors,
  isRTL,
  height = 280
}: {
  labels: string[]
  income: number[]
  expenses: number[]
  net: number[]
  names: { income: string; expenses: string; net: string }
  currency: string
  colors: VizColors
  isRTL: boolean
  height?: number
}) {
  const fmt = (v: number | null) => (v == null ? '' : money(v, currency))
  const tick = { fontSize: 11, fill: colors.muted }
  const hasNegative = net.some(v => v < 0)
  return (
    <Box
      dir='ltr'
      sx={{
        width: '100%',
        '& .MuiChartsAxis-line, & .MuiChartsAxis-tick': { stroke: `${colors.axis} !important` },
        '& .MuiChartsGrid-line': { stroke: colors.grid, strokeWidth: 1 },
        '& .MuiMarkElement-root': { fill: colors.violet, stroke: colors.surface, strokeWidth: 2 },
        '& .MuiChartsAxisHighlight-root': { fill: colors.ink, fillOpacity: 0.04 }
      }}
    >
      <ChartContainer
        height={height}
        margin={{ top: 12, bottom: 4, left: 4, right: 4 }}
        series={[
          { type: 'bar', id: 'income', label: names.income, data: income, color: colors.teal, valueFormatter: fmt },
          { type: 'bar', id: 'expenses', label: names.expenses, data: expenses, color: colors.amber, valueFormatter: fmt },
          { type: 'line', id: 'net', label: names.net, data: net, color: colors.violet, valueFormatter: fmt, showMark: true, curve: 'linear' }
        ]}
        xAxis={[
          {
            id: 'x',
            scaleType: 'band',
            data: labels,
            reverse: isRTL,
            categoryGapRatio: 0.42,
            barGapRatio: 0.12,
            tickLabelStyle: tick,
            disableTicks: true
          }
        ]}
        yAxis={[
          {
            id: 'y',
            position: isRTL ? 'right' : 'left',
            width: 52,
            tickLabelStyle: tick,
            disableLine: true,
            disableTicks: true,
            valueFormatter: (v: number) => compactMoney(v, currency)
          }
        ]}
      >
        <ChartsGrid horizontal />
        <ChartsAxisHighlight x='band' />
        <BarPlot borderRadius={4} />
        {hasNegative && <ChartsReferenceLine y={0} lineStyle={{ stroke: colors.axis, strokeWidth: 1 }} />}
        <LinePlot strokeWidth={2} />
        <MarkPlot />
        <ChartsXAxis axisId='x' />
        <ChartsYAxis axisId='y' />
        <ChartsTooltip trigger='axis' />
      </ChartContainer>
    </Box>
  )
}

/** Legend that mirrors the marks: rects for the columns, a short line for net. */
export function MoneyLegend({ names, colors }: { names: { income: string; expenses: string; net: string }; colors: VizColors }) {
  return (
    <ul className='mb-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted'>
      <li className='flex items-center gap-2'>
        <span className='h-2.5 w-2.5 rounded-[3px]' style={{ background: colors.teal }} aria-hidden />
        {names.income}
      </li>
      <li className='flex items-center gap-2'>
        <span className='h-2.5 w-2.5 rounded-[3px]' style={{ background: colors.amber }} aria-hidden />
        {names.expenses}
      </li>
      <li className='flex items-center gap-2'>
        <span className='relative h-2.5 w-4' aria-hidden>
          <span className='absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full' style={{ background: colors.violet }} />
          <span className='absolute start-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full rtl:translate-x-1/2' style={{ background: colors.violet }} />
        </span>
        {names.net}
      </li>
    </ul>
  )
}

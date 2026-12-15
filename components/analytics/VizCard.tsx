'use client'

import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Skeleton, Tooltip } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import EmptyState from '@/components/kit/EmptyState'
import { cn } from '@/lib/utils'

export interface VizTable {
  head: ReactNode[]
  rows: ReactNode[][]
  /** Column indexes holding numbers (aligned to the end, tabular figures). */
  numeric?: number[]
}

/**
 * Card around one chart: title, a one-line takeaway, optional controls, and the chart — or a
 * skeleton while loading, an empty state when there is nothing to show, and (when `table` is given)
 * a button that swaps the chart for the same numbers as a table.
 */
export default function VizCard({
  title,
  takeaway,
  actions,
  isLoading,
  isFetching,
  isEmpty,
  emptyText,
  emptyIcon = 'lucide:chart-no-axes-column',
  table,
  skeletonHeight = 220,
  className,
  children
}: {
  title: ReactNode
  takeaway?: ReactNode
  actions?: ReactNode
  isLoading?: boolean
  isFetching?: boolean
  isEmpty?: boolean
  emptyText?: ReactNode
  emptyIcon?: string
  table?: VizTable
  skeletonHeight?: number
  className?: string
  children: ReactNode
}) {
  const { t } = useTranslation()
  const [asTable, setAsTable] = useState(false)
  const showTable = asTable && !!table && !isEmpty

  return (
    <section className={cn('flex min-w-0 flex-col rounded-2xl border border-border bg-surface p-5 shadow-[var(--surface-shadow)]', className)}>
      <header className='mb-4 flex items-start justify-between gap-3'>
        <div className='min-w-0'>
          <h3 className='text-base font-medium leading-snug text-foreground'>{title}</h3>
          {isLoading ? (
            <Skeleton className='mt-2 h-3.5 w-56 max-w-full rounded-md' />
          ) : (
            takeaway && !isEmpty && <p className='mt-1 text-sm text-muted'>{takeaway}</p>
          )}
        </div>
        <div className='flex shrink-0 items-center gap-1.5'>
          {!isEmpty && !isLoading && actions}
          {table && !isEmpty && !isLoading && (
            <Tooltip>
              <Tooltip.Trigger>
                <Button
                  isIconOnly
                  size='sm'
                  variant='ghost'
                  aria-label={showTable ? t('analytics.viz.showChart') : t('analytics.viz.showTable')}
                  onPress={() => setAsTable(v => !v)}
                  className='text-muted'
                >
                  <Icon icon={showTable ? 'lucide:chart-column' : 'lucide:table-2'} fontSize={16} />
                </Button>
              </Tooltip.Trigger>
              <Tooltip.Content>{showTable ? t('analytics.viz.showChart') : t('analytics.viz.showTable')}</Tooltip.Content>
            </Tooltip>
          )}
        </div>
      </header>

      {isLoading ? (
        <Skeleton className='w-full rounded-xl' style={{ height: skeletonHeight }} />
      ) : isEmpty ? (
        <EmptyState compact icon={emptyIcon} title={emptyText ?? t('analytics.viz.empty')} description={t('analytics.viz.emptyHint')} />
      ) : (
        <div className={cn('min-w-0 flex-1 transition-opacity', isFetching && 'opacity-60')}>
          {showTable ? <DataTableView table={table!} /> : children}
        </div>
      )}
    </section>
  )
}

function DataTableView({ table }: { table: VizTable }) {
  const num = new Set(table.numeric ?? [])
  return (
    <div className='max-h-80 overflow-auto rounded-xl border border-border'>
      <table className='w-full text-sm'>
        <thead className='sticky top-0 bg-surface-secondary text-xs text-muted'>
          <tr>
            {table.head.map((h, i) => (
              <th key={i} className={cn('px-3 py-2 font-medium', num.has(i) ? 'text-end' : 'text-start')}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className='divide-y divide-border'>
          {table.rows.map((r, ri) => (
            <tr key={ri}>
              {r.map((c, ci) => (
                <td key={ci} className={cn('px-3 py-2', num.has(ci) ? 'tabular text-end' : 'text-start')}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

'use client'

/**
 * DataTable — a polished, generic data grid built entirely from FREE HeroUI v3 components.
 * -------------------------------------------------------------------------------------
 * Features: client-side sorting, global search, pagination, animated row selection,
 * column-visibility toggle, per-column custom renderers, and loading / empty states.
 * The grid is wrapped in a Card; the toolbar and pagination live in the card OUTSIDE
 * the <Table>, so the surface matches the app's other cards. RTL follows the document dir.
 *
 * @example
 * <DataTable
 *   aria-label="Users"
 *   rows={users}
 *   getRowKey={(u) => u.id}
 *   selectionMode="multiple"
 *   columns={[
 *     { key: 'name', label: 'Name', sortable: true },
 *     { key: 'role', label: 'Role', render: (u) => <Chip>{u.role}</Chip> },
 *   ]}
 * />
 */
import { useEffect, useMemo, useState, useCallback, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Key, Selection, SortDescriptor } from '@heroui/react'
import { Card, Table, Pagination, SearchField, Button, Dropdown, Label, Checkbox, Spinner } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { cn } from '@/lib/utils'
import type { ColumnAlign, DataTableColumn, DataTableProps } from './types'

function columnValue<T>(row: T, col: DataTableColumn<T>): string | number {
  if (col.getValue) return col.getValue(row)
  const v = (row as Record<string, unknown>)[col.key]
  return (typeof v === 'number' ? v : String(v ?? '')) as string | number
}

function alignClass(align?: ColumnAlign): string {
  return align === 'center' ? 'text-center' : align === 'end' ? 'text-end' : 'text-start'
}

/**
 * Classes that pin a column to an edge during horizontal scroll. `w-px whitespace-nowrap`
 * makes the column hug its content (the table uses auto layout), so pinned utility
 * columns take only their own space and stay fixed no matter how many columns there are.
 * Body cells add NO background so they inherit the normal cell bg and its hover/selected
 * tints — matching every other column (the default `.table__cell` bg is opaque, so it
 * still occludes scrolled content). Header cells DO get an opaque bg: the default
 * `.table__column` is transparent, so without it the scrolling header labels show through
 * the pinned columns. High z-index keeps pinned columns above the scrolling ones.
 * A divider is drawn only on the end (actions) side; the start (checkbox) column blends in.
 */
function pinnedClass(pinned: 'start' | 'end' | undefined, isHeader: boolean): string {
  if (!pinned) return ''
  const z = isHeader ? 'z-40' : 'z-30'
  const bg = isHeader ? 'bg-surface-secondary ' : ''
  const base = `sticky ${z} ${bg}w-px whitespace-nowrap`
  // Divider only on the end (actions) side. Set the color on the inline-start edge
  // ONLY (via border-s-*), so it doesn't recolor the cell's bottom separator — and
  // use the full separator token so it stays visible over the lighter hover bg.
  return pinned === 'start' ? `${base} start-0` : `${base} end-0 border-s border-s-separator`
}

/** Selection checkbox for the table (compound Control/Indicator so the box actually renders). */
function SelectionCheckbox() {
  return (
    <Checkbox slot="selection" aria-label="Select">
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
      </Checkbox.Content>
    </Checkbox>
  )
}

/** Build a page-number list with ellipsis markers for the current window. */
function buildPageList(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const out: (number | 'ellipsis')[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  if (start > 2) out.push('ellipsis')
  for (let p = start; p <= end; p++) out.push(p)
  if (end < total - 1) out.push('ellipsis')
  out.push(total)
  return out
}

export default function DataTable<T>({
  columns,
  rows,
  getRowKey,
  title,
  searchable = true,
  searchPlaceholder,
  pageSize = 10,
  selectionMode = 'none',
  columnToggle = true,
  isLoading = false,
  emptyContent,
  toolbarEnd,
  toolbarStart,
  onSelectionChange,
  onRowAction,
  defaultSort,
  hideCount,
  'aria-label': ariaLabel = 'Data table'
}: DataTableProps<T>) {
  const { t } = useTranslation()
  const [filterValue, setFilterValue] = useState('')
  const [page, setPage] = useState(1)
  const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]))
  const [visibleColumns, setVisibleColumns] = useState<Selection>('all')
  const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>(
    defaultSort ?? { column: columns[0]?.key ?? '', direction: 'ascending' }
  )

  const headerColumns = useMemo(() => {
    if (visibleColumns === 'all') return columns
    // Non-hideable columns (e.g. a pinned actions column) stay visible regardless of
    // the toggle selection, since they aren't offered in the column-visibility menu.
    return columns.filter((c) => c.hideable === false || (visibleColumns as Set<Key>).has(c.key))
  }, [columns, visibleColumns])

  // A stable, fixed-size key for Table.Body's `dependencies`. React Aria flattens that
  // prop into a useMemo dep list, so it must never change length — pass a primitive
  // string (its value changes when columns toggle) rather than the columns array itself.
  const columnsKey = useMemo(() => headerColumns.map((c) => c.key).join('|'), [headerColumns])

  const filtered = useMemo(() => {
    if (!filterValue.trim()) return rows
    const q = filterValue.toLowerCase()
    return rows.filter((row) => columns.some((col) => String(columnValue(row, col)).toLowerCase().includes(q)))
  }, [rows, filterValue, columns])

  const sorted = useMemo(() => {
    const col = columns.find((c) => c.key === sortDescriptor.column)
    if (!col) return filtered
    const items = [...filtered]
    items.sort((a, b) => {
      const av = columnValue(a, col)
      const bv = columnValue(b, col)
      const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv))
      return sortDescriptor.direction === 'descending' ? -cmp : cmp
    })
    return items
  }, [filtered, columns, sortDescriptor])

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize))

  // Back to page 1 when the rows change (e.g. an outside filter), and never past the last page.
  useEffect(() => {
    setPage(1)
  }, [rows])
  useEffect(() => {
    if (page > pages) setPage(pages)
  }, [page, pages])
  const pageItems = useMemo(() => {
    const start = (page - 1) * pageSize
    return sorted.slice(start, start + pageSize)
  }, [sorted, page, pageSize])

  const bodyItems = isLoading ? [] : pageItems

  const handleSearch = useCallback((value: string) => {
    setFilterValue(value)
    setPage(1)
  }, [])

  const handleSelection = useCallback(
    (keys: Selection) => {
      setSelectedKeys(keys)
      if (onSelectionChange) {
        onSelectionChange(keys === 'all' ? sorted.map(getRowKey) : Array.from(keys as Set<Key>))
      }
    },
    [onSelectionChange, sorted, getRowKey]
  )

  const renderCell = useCallback(
    (row: T, key: string): ReactNode => {
      const col = columns.find((c) => c.key === key)
      if (!col) return null
      if (col.render) return col.render(row)
      return String((row as Record<string, unknown>)[col.key] ?? '')
    },
    [columns]
  )

  const renderEmptyState = useCallback(
    () =>
      isLoading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-muted">
          <Spinner size="sm" />
          <span>{t('common.loading')}</span>
        </div>
      ) : (
        <div className="py-8 text-center text-muted">{emptyContent ?? t('common.noResults')}</div>
      ),
    [isLoading, emptyContent, t]
  )

  const selectionProps =
    selectionMode === 'none'
      ? { selectionMode: 'none' as const }
      : { selectionMode, selectedKeys, onSelectionChange: handleSelection }

  return (
    <Card className="w-full">
      {/* Header + primary action live in the card, OUTSIDE the table component. */}
      {(title || toolbarEnd) && (
        <Card.Header>
          <div className="flex items-center justify-between gap-3">
            {title ? <Card.Title>{title}</Card.Title> : <span />}
            {toolbarEnd}
          </div>
        </Card.Header>
      )}

      <Card.Content className="flex flex-col gap-3">
        {/* Toolbar (search + column toggle) — sibling of the table, not inside it. */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {searchable ? (
            <SearchField
              aria-label={t('common.search')}
              className="w-full sm:max-w-xs"
              value={filterValue}
              onChange={handleSearch}
            >
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder={searchPlaceholder ?? t('common.search')} />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
          ) : null}
          {toolbarStart}
          </div>
          <div className="flex items-center gap-2">
            {!hideCount && <span className="text-sm text-muted">{t('common.table.results', { count: sorted.length })}</span>}
            {columnToggle && (
              <Dropdown>
                <Button variant="secondary" className="gap-2">
                  {t('common.table.columns')}
                  <Icon icon="lucide:chevron-down" fontSize={16} />
                </Button>
                <Dropdown.Popover>
                  <Dropdown.Menu
                    aria-label={t('common.table.columns')}
                    selectionMode="multiple"
                    selectedKeys={visibleColumns}
                    onSelectionChange={setVisibleColumns}
                  >
                    {columns
                      .filter((col) => col.hideable !== false)
                      .map((col) => (
                        <Dropdown.Item key={col.key} id={col.key} textValue={col.label} className="capitalize">
                          <Dropdown.ItemIndicator />
                          <Label>{col.label}</Label>
                        </Dropdown.Item>
                      ))}
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown>
            )}
          </div>
        </div>

        {/* The table itself — only the grid; toolbar/pagination are outside it. */}
        <Table className="w-full">
          <Table.ScrollContainer>
            <Table.Content
              aria-label={ariaLabel}
              sortDescriptor={sortDescriptor}
              onSortChange={setSortDescriptor}
              onRowAction={onRowAction ? key => {
                const row = rows.find(r => String(getRowKey(r)) === String(key))
                if (row) onRowAction(row)
              } : undefined}
              className={onRowAction ? '[&_tbody_tr]:cursor-pointer' : undefined}
              {...selectionProps}
            >
              <Table.Header>
                {selectionMode !== 'none' && (
                  <Table.Column id="__selection__" className={pinnedClass('start', true)}>
                    <SelectionCheckbox />
                  </Table.Column>
                )}
                {headerColumns.map((col, i) => (
                  <Table.Column
                    key={col.key}
                    id={col.key}
                    isRowHeader={i === 0}
                    allowsSorting={col.sortable}
                    style={col.width && !col.pinned ? { width: col.width } : undefined}
                    className={cn(alignClass(col.align), pinnedClass(col.pinned, true))}
                  >
                    {col.label}
                  </Table.Column>
                ))}
              </Table.Header>

              <Table.Body
                items={bodyItems as object[]}
                dependencies={[columnsKey, selectionMode]}
                renderEmptyState={renderEmptyState}
              >
                {(row) => {
                  const item = row as T
                  return (
                    <Table.Row id={String(getRowKey(item))}>
                      {[
                        ...(selectionMode !== 'none'
                          ? [
                              <Table.Cell key="__selection__" className={pinnedClass('start', false)}>
                                <SelectionCheckbox />
                              </Table.Cell>
                            ]
                          : []),
                        ...headerColumns.map((col) => (
                          <Table.Cell
                            key={col.key}
                            style={col.width && !col.pinned ? { width: col.width } : undefined}
                            className={cn(alignClass(col.align), pinnedClass(col.pinned, false))}
                          >
                            {renderCell(item, col.key)}
                          </Table.Cell>
                        ))
                      ]}
                    </Table.Row>
                  )
                }}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>

        {/* Footer (selection count + pagination) — outside the table component. */}
        <div className="flex items-center justify-between px-1 py-2">
          {selectionMode !== 'none' ? (
            <span className="text-sm text-muted">
              {selectedKeys === 'all'
                ? t('common.table.allSelected')
                : t('common.table.selected', { n: (selectedKeys as Set<Key>).size, total: sorted.length })}
            </span>
          ) : (
            <span />
          )}
          <Pagination>
            <Pagination.Content>
              <Pagination.Item>
                <Pagination.Previous isDisabled={page === 1} onPress={() => setPage((p) => Math.max(1, p - 1))}>
                  <Pagination.PreviousIcon />
                </Pagination.Previous>
              </Pagination.Item>
              {buildPageList(page, pages).map((p, i) =>
                p === 'ellipsis' ? (
                  <Pagination.Item key={`ellipsis-${i}`}>
                    <Pagination.Ellipsis />
                  </Pagination.Item>
                ) : (
                  <Pagination.Item key={p}>
                    <Pagination.Link isActive={page === p} onPress={() => setPage(p)}>
                      {p}
                    </Pagination.Link>
                  </Pagination.Item>
                )
              )}
              <Pagination.Item>
                <Pagination.Next isDisabled={page === pages} onPress={() => setPage((p) => Math.min(pages, p + 1))}>
                  <Pagination.NextIcon />
                </Pagination.Next>
              </Pagination.Item>
            </Pagination.Content>
          </Pagination>
        </div>
      </Card.Content>
    </Card>
  )
}

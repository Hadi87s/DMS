import type { ReactNode, Key } from 'react'

export type ColumnAlign = 'start' | 'center' | 'end'

export interface DataTableColumn<T> {
  /** Unique column key. Also used to read the default cell value (`row[key]`). */
  key: string
  /** Header label. */
  label: string
  /** Allow clicking the header to sort by this column. */
  sortable?: boolean
  /** Cell / header alignment. */
  align?: ColumnAlign
  /** Fixed column width in px. */
  width?: number
  /** Custom cell renderer. Falls back to `String(row[key])`. */
  render?: (row: T) => ReactNode
  /** Value used for sorting & search (defaults to `row[key]`). */
  getValue?: (row: T) => string | number
  /** Allow hiding this column via the column-visibility menu (default: true). */
  hideable?: boolean
  /**
   * Pin the column to an edge so it stays visible during horizontal scroll
   * (e.g. an "actions" column pinned to `'end'`). The selection checkbox column
   * is always pinned to the start automatically.
   */
  pinned?: 'start' | 'end'
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  rows: T[]
  /** Stable unique key per row. */
  getRowKey: (row: T) => Key
  /** Optional title shown in the toolbar. */
  title?: ReactNode
  /** Show the search box (default: true). */
  searchable?: boolean
  searchPlaceholder?: string
  /** Rows per page (default: 10). */
  pageSize?: number
  /** Row selection mode (default: 'none'). Selection uses HeroUI's animated checkboxes. */
  selectionMode?: 'none' | 'single' | 'multiple'
  /** Show the column-visibility dropdown (default: true). */
  columnToggle?: boolean
  isLoading?: boolean
  emptyContent?: ReactNode
  /** Extra nodes rendered at the end of the toolbar (e.g. an "Add" button). */
  toolbarEnd?: ReactNode
  /** Extra nodes rendered next to the search box (e.g. filter chips). */
  toolbarStart?: ReactNode
  /** Called when a row is clicked / activated (e.g. open the record). */
  onRowAction?: (row: T) => void
  /** Initial sort (default: first column ascending). */
  defaultSort?: { column: string; direction: 'ascending' | 'descending' }
  /** Hide the "N results" counter. */
  hideCount?: boolean
  /** Called with the set of selected row keys. */
  onSelectionChange?: (keys: Key[]) => void
  'aria-label'?: string
}

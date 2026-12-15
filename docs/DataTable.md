# DataTable

A polished, generic data grid built entirely from **free** HeroUI components
(`Table`, `Pagination`, `Input`, `Dropdown`, `Checkbox`, `Spinner`). It provides the
"pro" data-grid experience without any paid dependency.

```tsx
import { DataTable, type DataTableColumn, Chip, User } from '@/components/ui'

const columns: DataTableColumn<Member>[] = [
  {
    key: 'name',
    label: 'Member',
    sortable: true,
    getValue: (m) => m.name,
    render: (m) => <User name={m.name} description={m.email} avatarProps={{ src: m.avatar }} />
  },
  { key: 'team', label: 'Team', sortable: true },
  { key: 'role', label: 'Role', render: (m) => <Chip size="sm" variant="flat">{m.role}</Chip> }
]

<DataTable
  aria-label="Team members"
  title="Team Members"
  rows={members}
  getRowKey={(m) => m.id}
  columns={columns}
  selectionMode="multiple"
  pageSize={8}
  onSelectionChange={(keys) => console.log(keys)}
/>
```

See a full working example at `app/(home)/data-table/page.tsx` (route `/data-table`).

## Features
- **Sorting** — set `sortable: true` on a column; click the header. Sort value defaults to `row[key]`, override with `getValue`.
- **Global search** — the toolbar search box filters across every column's value. Disable with `searchable={false}`.
- **Pagination** — client-side; control page size with `pageSize`.
- **Row selection** — `selectionMode="single" | "multiple"`; uses HeroUI's animated checkboxes. Get keys via `onSelectionChange`.
- **Column visibility** — a "Columns" dropdown toggles columns on/off (disable with `columnToggle={false}`). Columns marked `hideable: false` are always shown and omitted from the menu.
- **Custom cells** — `render: (row) => ReactNode` per column.
- **Pinned (sticky) columns** — set `pinned: 'end'` (e.g. an actions column) to keep it visible during horizontal scroll; the selection checkbox column auto-pins to the start. Pinned columns get an opaque background + separator and are RTL-safe (`inset-inline`).
- **Loading / empty states** — `isLoading` shows a spinner; `emptyContent` customizes the empty message.
- **RTL** — handled automatically from the document direction.

## Column definition (`DataTableColumn<T>`)
| Field | Type | Purpose |
|---|---|---|
| `key` | `string` | Unique key; default cell value is `row[key]` |
| `label` | `string` | Header text |
| `sortable` | `boolean` | Enable header sort |
| `align` | `'start' \| 'center' \| 'end'` | Cell/header alignment |
| `width` | `number` | Fixed width (px) |
| `render` | `(row) => ReactNode` | Custom cell |
| `getValue` | `(row) => string \| number` | Sort/search value |
| `hideable` | `boolean` | Allow hiding via the columns menu (`false` = always shown) |
| `pinned` | `'start' \| 'end'` | Pin/stick the column to an edge during horizontal scroll |

## Props
`columns`, `rows`, `getRowKey` (required); `title`, `searchable`, `searchPlaceholder`,
`pageSize`, `selectionMode`, `columnToggle`, `isLoading`, `emptyContent`, `toolbarEnd`,
`onSelectionChange`, `aria-label`.

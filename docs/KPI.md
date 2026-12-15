# KPI & KPIGroup

Custom metric components built entirely from **free** HeroUI v3 pieces (Chip + Tailwind),
mirroring the heroui.pro KPI / KPI-group patterns. Import from `@/components/ui`.

```tsx
import { KPI, KPIGroup } from '@/components/ui'
```

## KPI

A single metric block: label, large value, and a colored trend chip.

```tsx
<KPI label="Total Revenue" value="$228,451" change={33} />   {/* ▲ green 33% */}
<KPI label="Total Expenses" value="$71,887" change={-13} />  {/* ▼ red 13% */}
<KPI label="Total Profit" value="$156,540" change={0} />     {/* neutral, plain text */}
```

The **sign of `change`** drives the chip: positive → green/up, negative → red/down,
`0` (or omitted) → neutral (plain muted text, no chip).

| Prop | Type | Purpose |
|---|---|---|
| `label` | `ReactNode` | Metric label |
| `value` | `ReactNode` | The value (`"$228,451"`, `71897`, …) |
| `change` | `number` | % change; sign → color + arrow |
| `changeText` | `ReactNode` | Override the chip text (default `` `${Math.abs(change)}%` ``) |
| `trend` | `'up' \| 'down' \| 'neutral'` | Force direction regardless of `change` |
| `icon` | `ReactNode` | Optional leading icon by the label |

## KPIGroup

Arranges several `KPI`s. Responsive: `columns` on `≥sm`, a single column on mobile.

```tsx
{/* Divided (default): one card, hairline dividers between KPIs */}
<KPIGroup>
  <KPI label="Total Subscribers" value="71,897" change={12} />
  <KPI label="Avg. Open Rate" value="58.16%" change={2.02} />
  <KPI label="Avg. Click Rate" value="24.57%" change={-4.05} />
</KPIGroup>

{/* Divided grid — dividers on both axes */}
<KPIGroup columns={2}> … four KPIs … </KPIGroup>

{/* Separated — each KPI in its own card */}
<KPIGroup variant="separated" columns={3}> … three KPIs … </KPIGroup>
```

| Prop | Type | Purpose |
|---|---|---|
| `variant` | `'divided' \| 'separated'` | One card with dividers (default) vs. one card per KPI |
| `columns` | `number` | Columns on `≥sm` (default: KPI count); always 1 on mobile |

**How the dividers work:** the `divided` variant uses a 1px CSS-grid gap over a
`bg-separator` layer, so hairlines appear between cells on both axes and reflow
automatically. Column count is driven by the `.kpi-grid` helper in `app/globals.css`
(via the `--kpi-cols` custom property). Live demo: **/components/data-display**.

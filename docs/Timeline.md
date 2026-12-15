# Timeline

A flexible, compound timeline built from free HeroUI v3 pieces + Tailwind — no pro
dependency. Import from `@/components/ui`. Live demo: **/components/timeline**.

```tsx
import { Timeline, Chip } from '@/components/ui'
import Icon from '@/components/icon/Icon'

<Timeline>
  <Timeline.Item
    color="accent"
    icon={<Icon icon="lucide:git-branch" fontSize={13} />}
    title="Canary rollout started"
    chip={<Chip size="sm" variant="soft" color="accent">Canary</Chip>}
    description="Enabled for 5% of workspaces."
    opposite="09:34"
  />
</Timeline>
```

## Variants (`Timeline` `variant` prop)

| Variant | Layout | Use for |
|---|---|---|
| `start` (default) | Marker rail on the leading edge, content trailing, `opposite` far side | Audit / activity logs |
| `alternate` | Centered rail, content alternates left/right per item | Milestones |
| `split` | Centered rail, `opposite` on the leading side, content trailing | Metadata + content cards |

`alternate` / `split` collapse to the `start` layout on mobile. Pass `compact` for tighter
spacing and smaller markers.

## `Timeline.Item`

| Prop | Type | Purpose |
|---|---|---|
| `icon` | `ReactNode` | Icon inside the ring marker (a dot if omitted) |
| `avatar` | `ReactNode` | Custom marker (Avatar / gradient dot) instead of the ring |
| `color` | `'default' \| 'accent' \| 'success' \| 'warning' \| 'danger'` | Marker color |
| `filled` | `boolean` | Solid marker instead of a hollow ring |
| `active` | `boolean` | Soft focus ring around the marker (current entry) |
| `overline` | `ReactNode` | Kicker above the title |
| `title` | `ReactNode` | Item title |
| `chip` | `ReactNode` | Status chip beside the title |
| `description` | `ReactNode` | Supporting text |
| `opposite` | `ReactNode` | Opposite-rail content (timestamp / date / author) |
| `children` | `ReactNode` | Rich content under the description (cards, attachments, nested rows) |

## `Timeline.Group`

Section header between items: a centered chip in `alternate`, a labeled rule otherwise.

```tsx
<Timeline>
  <Timeline.Group label="May 2026" />
  <Timeline.Item title="Committed across 4 workspaces" opposite="May 24" />
</Timeline>
```

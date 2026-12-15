# Layout Primitives — Box, Container, Stack, Grid

MUI-style layout components, implemented with Tailwind. Import from `@/components/ui`.
All spacing uses a **`gap`** prop (not `spacing`): a number is the Tailwind spacing scale
(`1 = 0.25rem`), or pass any CSS string.

## Box
Polymorphic `<div>` with className merging.
```tsx
import { Box } from '@/components/ui'
<Box className="p-4 bg-content1 rounded-large">…</Box>
<Box as="section">…</Box>
```

## Container
Centered, width-capped wrapper with responsive gutters.
```tsx
import { Container } from '@/components/ui'
<Container maxWidth="lg">…</Container>          // sm | md | lg | xl | 2xl | full
<Container disableGutters>…</Container>
```

## Stack
One-dimensional flex layout.
```tsx
import { Stack, Divider } from '@/components/ui'
<Stack direction="row" gap={2} align="center" justify="between">…</Stack>
<Stack gap="1.5rem" divider={<Divider />}>…</Stack>
```
Props: `direction` (`row|column|row-reverse|column-reverse`), `gap`, `align`, `justify`, `wrap`,
`inline`, `fullWidth`, `fullHeight`, `divider`, `as`.

## Grid + GridItem
CSS-grid layout.
```tsx
import { Grid, GridItem } from '@/components/ui'
<Grid cols={12} gap={4} mdCols={12} smCols={1}>
  <GridItem colSpan={8} mdColSpan={12}>main</GridItem>
  <GridItem colSpan={4} mdColSpan={12}>aside</GridItem>
</Grid>
```
`Grid` props: `cols` (1–12 or a CSS template string), `smCols`/`mdCols`/`lgCols`/`xlCols`, `gap`/`gapX`/`gapY`, `align`, `justify`, `as`.
`GridItem` props: `colSpan` (1–12 | `full` | `auto`) + responsive `smColSpan`/`mdColSpan`/`lgColSpan`, `as`.

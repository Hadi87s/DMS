'use client'

/**
 * UI barrel — the single import surface for the app.
 * -------------------------------------------------------------------------------------
 * HeroUI v3 needs no wrapper/override layer: components are styled with `className` +
 * Tailwind, and app-wide component customization is done with BEM classes in
 * `app/theme.css` (`@layer components`). So this barrel simply re-exports every HeroUI v3
 * component, adds our own layout primitives + DataTable, and provides small replacements
 * for the handful of v2 components that were removed in v3.
 *
 *   import { Button, Card, TextField, Stack, Grid } from '@/components/ui'
 *
 * Note: v3 components are compound (e.g. `Card.Header`, `Card.Content`, `Modal.Container`).
 */
export * from '@heroui/react'

/* Layout primitives (our own, Tailwind-based, gap-first) */
export { Box } from './Box'
export { Container } from './Container'
export { Stack } from './Stack'
export { Grid, GridItem } from './Grid'

/* Pro components (custom, built from free HeroUI v3 pieces) */
export { DataTable } from './DataTable'
export type { DataTableColumn, DataTableProps, ColumnAlign } from './DataTable'
export { KPI, KPIGroup } from './KPI'
export type { KPIProps, KPIGroupProps } from './KPI'
export { Timeline } from './Timeline'
export type { TimelineProps, TimelineItemProps, TimelineGroupProps, TimelineColor } from './Timeline'

/* Replacements for components removed in v3 */
export { UserCell } from './removed/UserCell'
export { CodeBlock } from './removed/CodeBlock'
export { CopySnippet } from './removed/CopySnippet'

/* Shared helpers */
export { default as ErrorMessage } from './ErrorMessage'
export { default as GradientText } from './GradientText'
export { default as FormFieldWrapper } from './FormFieldWrapper'

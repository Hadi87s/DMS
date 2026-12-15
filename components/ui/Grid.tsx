import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Grid + GridItem — CSS-grid layout à la MUI's <Grid>, using a `gap` prop (number →
 * Tailwind spacing scale where 1 = 0.25rem, or a raw CSS string). Column counts render
 * as string-literal Tailwind classes so the JIT scanner picks them up.
 *
 * @example
 * <Grid cols={12} gap={4}>
 *   <GridItem colSpan={8}>main</GridItem>
 *   <GridItem colSpan={4}>aside</GridItem>
 * </Grid>
 */
type ColCount = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
type ColSpanValue = ColCount | 'full' | 'auto'
type AlignItems = 'start' | 'center' | 'end' | 'stretch' | 'baseline'
type JustifyItems = 'start' | 'center' | 'end' | 'stretch'

const colsMap: Record<number, string> = {
  1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4',
  5: 'grid-cols-5', 6: 'grid-cols-6', 7: 'grid-cols-7', 8: 'grid-cols-8',
  9: 'grid-cols-9', 10: 'grid-cols-10', 11: 'grid-cols-11', 12: 'grid-cols-12'
}
const smColsMap: Record<number, string> = {
  1: 'sm:grid-cols-1', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-4',
  5: 'sm:grid-cols-5', 6: 'sm:grid-cols-6', 7: 'sm:grid-cols-7', 8: 'sm:grid-cols-8',
  9: 'sm:grid-cols-9', 10: 'sm:grid-cols-10', 11: 'sm:grid-cols-11', 12: 'sm:grid-cols-12'
}
const mdColsMap: Record<number, string> = {
  1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4',
  5: 'md:grid-cols-5', 6: 'md:grid-cols-6', 7: 'md:grid-cols-7', 8: 'md:grid-cols-8',
  9: 'md:grid-cols-9', 10: 'md:grid-cols-10', 11: 'md:grid-cols-11', 12: 'md:grid-cols-12'
}
const lgColsMap: Record<number, string> = {
  1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4',
  5: 'lg:grid-cols-5', 6: 'lg:grid-cols-6', 7: 'lg:grid-cols-7', 8: 'lg:grid-cols-8',
  9: 'lg:grid-cols-9', 10: 'lg:grid-cols-10', 11: 'lg:grid-cols-11', 12: 'lg:grid-cols-12'
}
const xlColsMap: Record<number, string> = {
  1: 'xl:grid-cols-1', 2: 'xl:grid-cols-2', 3: 'xl:grid-cols-3', 4: 'xl:grid-cols-4',
  5: 'xl:grid-cols-5', 6: 'xl:grid-cols-6', 7: 'xl:grid-cols-7', 8: 'xl:grid-cols-8',
  9: 'xl:grid-cols-9', 10: 'xl:grid-cols-10', 11: 'xl:grid-cols-11', 12: 'xl:grid-cols-12'
}
const colSpanMap: Record<string | number, string> = {
  1: 'col-span-1', 2: 'col-span-2', 3: 'col-span-3', 4: 'col-span-4',
  5: 'col-span-5', 6: 'col-span-6', 7: 'col-span-7', 8: 'col-span-8',
  9: 'col-span-9', 10: 'col-span-10', 11: 'col-span-11', 12: 'col-span-12',
  full: 'col-span-full', auto: 'col-auto'
}
const smColSpanMap: Record<string | number, string> = {
  1: 'sm:col-span-1', 2: 'sm:col-span-2', 3: 'sm:col-span-3', 4: 'sm:col-span-4',
  5: 'sm:col-span-5', 6: 'sm:col-span-6', 7: 'sm:col-span-7', 8: 'sm:col-span-8',
  9: 'sm:col-span-9', 10: 'sm:col-span-10', 11: 'sm:col-span-11', 12: 'sm:col-span-12',
  full: 'sm:col-span-full', auto: 'sm:col-auto'
}
const mdColSpanMap: Record<string | number, string> = {
  1: 'md:col-span-1', 2: 'md:col-span-2', 3: 'md:col-span-3', 4: 'md:col-span-4',
  5: 'md:col-span-5', 6: 'md:col-span-6', 7: 'md:col-span-7', 8: 'md:col-span-8',
  9: 'md:col-span-9', 10: 'md:col-span-10', 11: 'md:col-span-11', 12: 'md:col-span-12',
  full: 'md:col-span-full', auto: 'md:col-auto'
}
const lgColSpanMap: Record<string | number, string> = {
  1: 'lg:col-span-1', 2: 'lg:col-span-2', 3: 'lg:col-span-3', 4: 'lg:col-span-4',
  5: 'lg:col-span-5', 6: 'lg:col-span-6', 7: 'lg:col-span-7', 8: 'lg:col-span-8',
  9: 'lg:col-span-9', 10: 'lg:col-span-10', 11: 'lg:col-span-11', 12: 'lg:col-span-12',
  full: 'lg:col-span-full', auto: 'lg:col-auto'
}
const alignItemsMap: Record<AlignItems, string> = {
  start: 'items-start', center: 'items-center', end: 'items-end', stretch: 'items-stretch', baseline: 'items-baseline'
}
const justifyItemsMap: Record<JustifyItems, string> = {
  start: 'justify-items-start', center: 'justify-items-center', end: 'justify-items-end', stretch: 'justify-items-stretch'
}

function resolveGap(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined
  if (typeof value === 'string') return value
  return `${value * 0.25}rem`
}

export interface GridProps extends React.HTMLAttributes<HTMLElement> {
  /** Column count 1–12, or a raw CSS `grid-template-columns` string. */
  cols?: ColCount | string
  smCols?: ColCount
  mdCols?: ColCount
  lgCols?: ColCount
  xlCols?: ColCount
  /** Gap between all cells — number (spacing scale) or CSS string. */
  gap?: number | string
  gapX?: number | string
  gapY?: number | string
  align?: AlignItems
  justify?: JustifyItems
  as?: React.ElementType
}

const Grid = React.forwardRef<HTMLElement, GridProps>(
  (
    { className, cols, smCols, mdCols, lgCols, xlCols, gap, gapX, gapY, align, justify, as: Tag = 'div', style, children, ...props },
    ref
  ) => {
    const Comp = Tag as React.ElementType
    const colsClass = typeof cols === 'number' ? colsMap[cols] : undefined
    const colsStyle = typeof cols === 'string' ? cols : undefined

    const inlineStyle: React.CSSProperties = {
      ...(colsStyle ? { gridTemplateColumns: colsStyle } : {}),
      ...(gap !== undefined ? { gap: resolveGap(gap) } : {}),
      ...(gapX !== undefined ? { columnGap: resolveGap(gapX) } : {}),
      ...(gapY !== undefined ? { rowGap: resolveGap(gapY) } : {}),
      ...style
    }

    return (
      <Comp
        ref={ref}
        className={cn(
          'grid',
          colsClass,
          smCols && smColsMap[smCols],
          mdCols && mdColsMap[mdCols],
          lgCols && lgColsMap[lgCols],
          xlCols && xlColsMap[xlCols],
          align && alignItemsMap[align],
          justify && justifyItemsMap[justify],
          className
        )}
        style={inlineStyle}
        {...props}
      >
        {children}
      </Comp>
    )
  }
)
Grid.displayName = 'Grid'

export interface GridItemProps extends React.HTMLAttributes<HTMLElement> {
  colSpan?: ColSpanValue
  smColSpan?: ColSpanValue
  mdColSpan?: ColSpanValue
  lgColSpan?: ColSpanValue
  as?: React.ElementType
}

const GridItem = React.forwardRef<HTMLElement, GridItemProps>(
  ({ className, colSpan, smColSpan, mdColSpan, lgColSpan, as: Tag = 'div', children, ...props }, ref) => {
    const Comp = Tag as React.ElementType
    return (
      <Comp
        ref={ref}
        className={cn(
          colSpan && colSpanMap[colSpan],
          smColSpan && smColSpanMap[smColSpan],
          mdColSpan && mdColSpanMap[mdColSpan],
          lgColSpan && lgColSpanMap[lgColSpan],
          className
        )}
        {...props}
      >
        {children}
      </Comp>
    )
  }
)
GridItem.displayName = 'GridItem'

export { Grid, GridItem }
export default Grid

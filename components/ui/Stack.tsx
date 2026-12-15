import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Stack — one-dimensional flex layout, à la MUI's <Stack>, but using a `gap` prop
 * (number → Tailwind spacing scale where 1 = 0.25rem, or a raw CSS string).
 *
 * @example
 * <Stack direction="row" gap={2} align="center">…</Stack>
 * <Stack gap="1.5rem" divider={<Divider />}>…</Stack>
 */
type Direction = 'row' | 'column' | 'row-reverse' | 'column-reverse'
type AlignItems = 'start' | 'center' | 'end' | 'stretch' | 'baseline'
type JustifyContent = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly' | 'normal'
type FlexWrap = 'wrap' | 'nowrap' | 'wrap-reverse'

const directionMap: Record<Direction, string> = {
  row: 'flex-row',
  column: 'flex-col',
  'row-reverse': 'flex-row-reverse',
  'column-reverse': 'flex-col-reverse'
}
const alignItemsMap: Record<AlignItems, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline'
}
const justifyContentMap: Record<JustifyContent, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
  evenly: 'justify-evenly',
  normal: 'justify-normal'
}
const wrapMap: Record<FlexWrap, string> = {
  wrap: 'flex-wrap',
  nowrap: 'flex-nowrap',
  'wrap-reverse': 'flex-wrap-reverse'
}

/** number → `${n * 0.25}rem`; string → raw CSS value. */
function resolveGap(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined
  if (typeof value === 'string') return value
  return `${value * 0.25}rem`
}

export interface StackProps extends React.HTMLAttributes<HTMLElement> {
  /** Flex direction. Default: 'column'. */
  direction?: Direction
  /** Gap between children — number (spacing scale) or CSS string. */
  gap?: number | string
  align?: AlignItems
  justify?: JustifyContent
  wrap?: FlexWrap
  inline?: boolean
  fullWidth?: boolean
  fullHeight?: boolean
  /** Node rendered between each child pair (like MUI's `divider`). */
  divider?: React.ReactNode
  as?: React.ElementType
}

const Stack = React.forwardRef<HTMLElement, StackProps>(
  (
    {
      className,
      direction = 'column',
      gap,
      align,
      justify,
      wrap,
      inline = false,
      fullWidth = false,
      fullHeight = false,
      divider,
      as: Tag = 'div',
      style,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = Tag as React.ElementType
    const resolvedGap = resolveGap(gap)

    const content = React.useMemo(() => {
      if (!divider) return children
      const arr = React.Children.toArray(children).filter(Boolean)
      if (arr.length <= 1) return children
      return arr.flatMap((child, i) =>
        i < arr.length - 1
          ? [child, <React.Fragment key={`__stack-divider-${i}`}>{divider}</React.Fragment>]
          : [child]
      )
    }, [children, divider])

    return (
      <Comp
        ref={ref}
        className={cn(
          inline ? 'inline-flex' : 'flex',
          directionMap[direction],
          align && alignItemsMap[align],
          justify && justifyContentMap[justify],
          wrap && wrapMap[wrap],
          fullWidth && 'w-full',
          fullHeight && 'h-full',
          className
        )}
        style={resolvedGap ? { gap: resolvedGap, ...style } : style}
        {...props}
      >
        {content}
      </Comp>
    )
  }
)
Stack.displayName = 'Stack'

export { Stack }
export default Stack

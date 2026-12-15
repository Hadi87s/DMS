import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Box — the most primitive layout element, à la MUI's <Box>.
 * A polymorphic <div> whose className is merged with `cn()`. Render as any element/
 * component via the `as` prop.
 *
 * @example
 * <Box className="p-4 bg-content1 rounded-large">…</Box>
 * <Box as="section">…</Box>
 */
export interface BoxProps extends React.HTMLAttributes<HTMLElement> {
  as?: React.ElementType
}

const Box = React.forwardRef<HTMLElement, BoxProps>(({ as: Tag = 'div', className, ...props }, ref) => {
  const Comp = Tag as React.ElementType
  return <Comp ref={ref} className={cn(className)} {...props} />
})
Box.displayName = 'Box'

export { Box }
export default Box

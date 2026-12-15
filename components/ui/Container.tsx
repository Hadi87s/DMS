import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Container — centers content and caps its width, à la MUI's <Container>.
 * Adds responsive horizontal padding. Pick a `maxWidth`; `full` removes the cap.
 *
 * @example
 * <Container maxWidth="lg">…</Container>
 */
type MaxWidth = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'

const maxWidthMap: Record<MaxWidth, string> = {
  sm: 'max-w-screen-sm',
  md: 'max-w-screen-md',
  lg: 'max-w-screen-lg',
  xl: 'max-w-screen-xl',
  '2xl': 'max-w-screen-2xl',
  full: 'max-w-full'
}

export interface ContainerProps extends React.HTMLAttributes<HTMLElement> {
  maxWidth?: MaxWidth
  /** Remove the default horizontal padding. */
  disableGutters?: boolean
  as?: React.ElementType
}

const Container = React.forwardRef<HTMLElement, ContainerProps>(
  ({ as: Tag = 'div', maxWidth = 'xl', disableGutters = false, className, ...props }, ref) => {
    const Comp = Tag as React.ElementType
    return (
      <Comp
        ref={ref}
        className={cn('mx-auto w-full', maxWidthMap[maxWidth], !disableGutters && 'px-4 sm:px-6 lg:px-8', className)}
        {...props}
      />
    )
  }
)
Container.displayName = 'Container'

export { Container }
export default Container

'use client'
// Icons are bundled locally (scripts/build-icons.mjs), never fetched from the Iconify API.
// Use Lucide icons (`lucide:<name>`, see lucide.dev/icons) everywhere. Never use emoji in the UI.
import { Icon, IconProps, addCollection } from '@iconify/react'
import { cn } from '@/lib/utils'
import bundle from './bundle.json'

for (const set of bundle as unknown as Parameters<typeof addCollection>[0][]) addCollection(set)

type Props = IconProps & {
  /** Fill the outline icon with the text color (stars, hearts). */
  filled?: boolean
}

const IconifyIcon = ({ icon, filled, className, ...rest }: Props) => {
  return <Icon icon={icon} fontSize='1.5rem' className={cn(filled && '[&_*]:fill-current', className)} {...rest} />
}

export default IconifyIcon

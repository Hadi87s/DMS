'use client'

import Image from 'next/image'
import Link from 'next/link'

type Props = { size?: 'sm' | 'md' | 'lg'; withText?: boolean; href?: string }

const PIXEL_SIZES = { sm: 28, md: 36, lg: 44 }
const TEXT_SIZES = { sm: '1.1rem', md: '1.4rem', lg: '1.7rem' }

export default function BrandLogo({ size = 'md', withText = false, href }: Props) {
  const pixelSize = PIXEL_SIZES[size]

  const content = (
    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <Image src="/starship-mark.svg" alt="Starship" width={pixelSize} height={pixelSize} style={{ display: 'block' }} />
      {withText && (
        <span style={{ fontWeight: 800, fontSize: TEXT_SIZES[size], color: 'var(--foreground)', lineHeight: 1 }}>
          Starship
        </span>
      )}
    </span>
  )

  if (href) {
    return (
      <Link href={href} style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', color: 'inherit' }}>
        {content}
      </Link>
    )
  }

  return content
}

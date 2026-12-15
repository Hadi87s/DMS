'use client'

import { useEffect, ReactNode } from 'react'

interface DirectionProps {
  children: ReactNode
  direction: 'ltr' | 'rtl'
}

const Direction = ({ children, direction }: DirectionProps) => {
  useEffect(() => {
    document.dir = direction
  }, [direction])

  return <>{children}</>
}

export default Direction

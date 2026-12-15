'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

/**
 * Opens a page's "create" form when the URL has ?new=1 (from the top-bar "New" menu), then removes
 * the parameter. Returns [isOpen, setOpen] for the form modal.
 */
export function useNewParam(): [boolean, (open: boolean) => void] {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (params.get('new') === '1') {
      setOpen(true)
      const next = new URLSearchParams(params.toString())
      next.delete('new')
      router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false })
    }
  }, [params, pathname, router])

  return [open, setOpen]
}

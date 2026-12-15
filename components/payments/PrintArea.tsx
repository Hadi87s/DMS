'use client'

import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

const BODY_CLASS = 'dms-printing'

/**
 * Something to print on paper (statement, receipt). Rendered into <body> and hidden on screen;
 * `printNow(id)` prints only this block — the print stylesheet hides the rest of the app.
 * `id` must be a simple CSS identifier.
 */
export default function PrintArea({ id, dir, children }: { id: string; dir?: 'rtl' | 'ltr'; children: ReactNode }) {
  // Only rendered after a click (never on the server), so <body> is there.
  if (typeof document === 'undefined') return null
  return createPortal(
    <div id={id} className='dms-print-area' dir={dir}>
      <style>{`${BASE_CSS}
@media print { body.${BODY_CLASS}[data-print-target="${id}"] #${id} { display: block !important; } }`}</style>
      {children}
    </div>,
    document.body
  )
}

/** Opens the print dialog for one PrintArea (by id). */
export function printNow(id: string) {
  const body = document.body
  body.classList.add(BODY_CLASS)
  body.dataset.printTarget = id
  const done = () => {
    body.classList.remove(BODY_CLASS)
    delete body.dataset.printTarget
    window.removeEventListener('afterprint', done)
  }
  window.addEventListener('afterprint', done)
  // Let the browser apply the class before the dialog opens.
  requestAnimationFrame(() => window.print())
}

const BASE_CSS = `
.dms-print-area { display: none; }
@media print {
  @page { size: A4; margin: 14mm; }
  body.${BODY_CLASS} > *:not(.dms-print-area) { display: none !important; }
  html:has(body.${BODY_CLASS}), body.${BODY_CLASS} { background: #fff !important; }
  body.${BODY_CLASS} .dms-print-area { color: #1a1a1a; font-size: 12px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}`

// Brand mark: Launchfolio-style rounded square (teal with an amber corner) holding a tooth outline.
export const TOOTH_PATH =
  'M17 11c-4.4 0-7.5 3.2-7.5 8.2 0 4 1.6 6.6 2.6 9.6 1 3.1 1.2 7 2 10 .6 2.3 1.8 3.7 3.3 3.7 1.9 0 2.5-2.1 3-4.8.5-2.7 1.1-5.6 3.6-5.6s3.1 2.9 3.6 5.6c.5 2.7 1.1 4.8 3 4.8 1.5 0 2.7-1.4 3.3-3.7.8-3 1-6.9 2-10s2.6-5.6 2.6-9.6c0-5-3.1-8.2-7.5-8.2-3.1 0-4.8 1.7-7 1.7s-3.9-1.7-7-1.7z'

export default function Logo({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox='3 3 42 42' width={size} height={size} aria-hidden='true' className={className}>
      <clipPath id='dms-logo-clip'>
        <rect x='3' y='3' width='42' height='42' rx='10' />
      </clipPath>
      <g clipPath='url(#dms-logo-clip)'>
        <rect x='3' y='3' width='42' height='42' rx='10' fill='#0F6B5C' />
        <path d='M27 3h9a9 9 0 0 1 9 9v9A18 18 0 0 1 27 3z' fill='#C2803A' />
        <path d={TOOTH_PATH} transform='translate(5.2 3.6) scale(0.78)' fill='none' stroke='#F7F6F2' strokeWidth='3.2' strokeLinejoin='round' />
      </g>
    </svg>
  )
}

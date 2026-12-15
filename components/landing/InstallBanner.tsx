'use client'

import { landingContent as lc } from '@/components/landing/landingContent'

const BORDER = 'var(--border)'
const MUTED_FG = 'var(--muted)'
const PRIMARY_70 = 'color-mix(in oklch, var(--accent) 70%, transparent)'

function MarqueeRow({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const tripled = [...items, ...items, ...items]

  return (
    <div style={{ overflow: 'hidden', width: '100%' }}>
      <div
        className={reverse ? 'marquee-track marquee-reverse' : 'marquee-track'}
        style={{ display: 'flex', willChange: 'transform' }}
      >
        {tripled.map((item, i) => (
          <span
            key={i}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              marginRight: '12px',
              border: `1px solid ${BORDER}`,
              borderRadius: '100px',
              fontFamily: 'var(--font)',
              fontSize: '0.75rem',
              fontWeight: 500,
              color: MUTED_FG,
              whiteSpace: 'nowrap',
              letterSpacing: '0.02em',
              flexShrink: 0
            }}
          >
            <span
              style={{
                width: '5px',
                height: '5px',
                borderRadius: '50%',
                background: PRIMARY_70,
                flexShrink: 0
              }}
            />
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function InstallBanner() {
  return (
    <div
      style={{
        width: '100%',
        borderTop: `1px solid ${BORDER}`,
        borderBottom: `1px solid ${BORDER}`,
        padding: '32px 0',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        overflow: 'hidden',
        maskImage: 'linear-gradient(to right, transparent, black 6%, black 94%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, black 6%, black 94%, transparent)'
      }}
    >
      <MarqueeRow items={lc.installBanner.row1} />
      <MarqueeRow items={lc.installBanner.row2} reverse />

      <style>{`
        @keyframes marquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(calc(-100% / 3)); }
        }
        @keyframes marquee-reverse {
          0%   { transform: translateX(calc(-100% / 3)); }
          100% { transform: translateX(0); }
        }
        .marquee-track {
          animation: marquee 28s linear infinite;
        }
        .marquee-reverse {
          animation: marquee-reverse 28s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .marquee-track, .marquee-reverse {
            animation: none;
          }
        }
      `}</style>
    </div>
  )
}

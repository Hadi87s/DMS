'use client'

import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import SectionLabel from '@/components/landing/SectionLabel'
import { landingContent as lc } from '@/components/landing/landingContent'

const PRIMARY = 'var(--accent)'
const SECONDARY = 'var(--accent-foreground)'
const FOREGROUND = 'var(--foreground)'
const MUTED_FG = 'var(--muted)'
const BORDER = 'var(--border)'
const CARD = 'var(--surface)'
// Animated via gsap (boxShadow) — must be GSAP-parseable, not hsl(var())/color-mix().
const PRIMARY_GLOW_15 = 'rgba(15,183,154,0.15)'
const ERROR = '#ef4444'
const WARNING = '#f59e0b'
const SUCCESS = '#10b981'

const bullets = lc.codeDemo.bullets

export default function CodeDemo() {
  const sectionRef = useRef<HTMLElement>(null)
  const leftRef = useRef<HTMLDivElement>(null)
  const rightRef = useRef<HTMLDivElement>(null)
  const codeLinesRef = useRef<HTMLDivElement>(null)
  const terminalRef = useRef<HTMLDivElement>(null)

  const TOKEN_COLOR: Record<string, string> = {
    muted: MUTED_FG,
    primary: PRIMARY,
    secondary: SECONDARY,
    text: FOREGROUND
  }

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      if (leftRef.current) leftRef.current.style.willChange = 'transform, opacity'
      if (rightRef.current) rightRef.current.style.willChange = 'transform, opacity'

      gsap.from(leftRef.current, {
        x: -60, autoAlpha: 0, rotationY: -5, duration: 1, ease: 'power3.out',
        onComplete: () => { if (leftRef.current) leftRef.current.style.willChange = 'auto' },
        scrollTrigger: { trigger: sectionRef.current, start: 'top 75%', once: true }
      })

      gsap.from(rightRef.current, {
        x: 60, autoAlpha: 0, rotationY: 5, duration: 1, ease: 'power3.out',
        onComplete: () => { if (rightRef.current) rightRef.current.style.willChange = 'auto' },
        scrollTrigger: { trigger: sectionRef.current, start: 'top 75%', once: true }
      })

      const codeLines = codeLinesRef.current?.querySelectorAll('.code-line')
      if (codeLines && codeLines.length > 0) {
        gsap.set(codeLines, { autoAlpha: 0, x: -10 })
        codeLines.forEach((line, i) => {
          gsap.to(line, {
            autoAlpha: 1, x: 0, duration: 0.5, ease: 'power2.out',
            scrollTrigger: { trigger: codeLinesRef.current, start: 'top 75%', once: true },
            delay: i * 0.15,
            onStart: () => { gsap.from(line, { scale: 0.98, duration: 0.1, ease: 'power1.out' }) }
          })
        })

        const lastLine = codeLines[codeLines.length - 1]
        if (lastLine) {
          ScrollTrigger.create({
            trigger: lastLine,
            start: 'top 80%',
            once: true,
            onEnter: () => {
              const cursor = document.createElement('span')
              cursor.textContent = '▊'
              cursor.style.color = PRIMARY
              cursor.style.marginLeft = '4px'
              lastLine.appendChild(cursor)
              gsap.to(cursor, {
                opacity: 0, duration: 0.5, repeat: 3, yoyo: true, ease: 'steps(1)',
                delay: (codeLines.length - 1) * 0.15 + 0.5
              })
            }
          })
        }
      }

      if (leftRef.current) {
        gsap.to(leftRef.current, {
          y: -40, rotationY: -2,
          scrollTrigger: { trigger: sectionRef.current, start: 'top bottom', end: 'bottom top', scrub: 1.5 }
        })
      }

      if (rightRef.current) {
        gsap.to(rightRef.current, {
          y: 40, rotationY: 2,
          scrollTrigger: { trigger: sectionRef.current, start: 'top bottom', end: 'bottom top', scrub: 1.5 }
        })
      }

      const bulletsEls = leftRef.current?.querySelectorAll('li')
      if (bulletsEls) {
        gsap.from(bulletsEls, {
          x: -20, autoAlpha: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out',
          scrollTrigger: { trigger: leftRef.current, start: 'top 70%', once: true }
        })
      }

      const terminal = terminalRef.current
      if (terminal) {
        ScrollTrigger.create({
          trigger: terminal,
          start: 'top 80%',
          once: true,
          onEnter: () => {
            gsap.from(terminal, { boxShadow: `0 0 0 transparent`, duration: 1, ease: 'power2.out' })
            gsap.to(terminal, { boxShadow: `0 20px 60px ${PRIMARY_GLOW_15}`, duration: 1, ease: 'power2.out' })
          }
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} style={{ maxWidth: '1200px', margin: '0 auto', padding: '120px 24px' }}>
      <SectionLabel>{lc.codeDemo.label}</SectionLabel>

      <div style={{ display: 'flex', gap: '64px', alignItems: 'flex-start', marginTop: '32px' }} className='code-demo-layout'>
        {/* Left panel */}
        <div ref={leftRef} style={{ flex: 1, maxWidth: '480px' }}>
          <h2 style={{ fontFamily: 'var(--font)', fontWeight: 700, fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', color: FOREGROUND, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
            {lc.codeDemo.heading}
          </h2>
          <p style={{ fontFamily: 'var(--font)', color: MUTED_FG, lineHeight: 1.7, marginTop: '16px', fontSize: '1rem' }}>
            {lc.codeDemo.body}
          </p>
          <ul style={{ listStyle: 'none', padding: 0, marginTop: '28px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {bullets.map(item => (
              <li key={item} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontFamily: 'var(--font)', color: FOREGROUND, fontSize: '0.95rem' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: PRIMARY, flexShrink: 0 }} />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Right panel */}
        <div ref={rightRef} style={{ flex: 1, minWidth: 0 }}>
          <div ref={terminalRef} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '14px 20px', borderBottom: `1px solid ${BORDER}` }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: ERROR }} />
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: WARNING }} />
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: SUCCESS }} />
            </div>
            <div ref={codeLinesRef} style={{ padding: '24px 28px', fontFamily: 'var(--font-mono)', fontWeight: 400, letterSpacing: '0.04em', fontSize: '0.85rem', lineHeight: 1.8, color: FOREGROUND, overflowX: 'auto' }}>
              {lc.codeDemo.terminalLines.map((line, i) => (
                <div key={i} className='code-line' style={{ visibility: 'hidden', ...(line.blank ? { height: '1.8em' } : {}) }}>
                  {line.tokens.map((token, j) => (
                    <span key={j} style={{ color: TOKEN_COLOR[token.color ?? 'text'] }}>
                      {token.text}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 767px) {
          .code-demo-layout { flex-direction: column !important; }
          .code-demo-layout > div { max-width: 100% !important; }
        }
      `}</style>
    </section>
  )
}

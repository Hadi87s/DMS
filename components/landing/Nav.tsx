'use client'

import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import BrandLogo from '@/components/landing/BrandLogo'
import MagneticButton from '@/components/landing/MagneticButton'
import { landingContent as lc } from '@/components/landing/landingContent'

const PRIMARY = 'var(--accent)'
const BORDER = 'var(--border)'
// GSAP-parseable colors for gsap borderColor tweens (hsl(var())/color-mix() crash gsap).
const PRIMARY_BORDER_HOVER = 'rgba(15,183,154,0.25)'
const BORDER_GSAP = 'rgba(140,140,160,0.25)'

export default function Nav() {
  const navRef = useRef<HTMLElement>(null)
  const borderRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const handleScroll = () => {
      if (!borderRef.current || !navRef.current) return
      const scrollY = window.scrollY

      if (scrollY > 80) {
        gsap.to(borderRef.current, { borderColor: PRIMARY_BORDER_HOVER, duration: 0.3, overwrite: true })
      } else {
        gsap.to(borderRef.current, { borderColor: BORDER_GSAP, duration: 0.3, overwrite: true })
      }

      const offset = Math.min(scrollY / 200, 1) * 2
      gsap.to(navRef.current, { y: offset, duration: 0.2, overwrite: true, ease: 'power1.out' })
    }

    const ctx = gsap.context(() => {
      window.addEventListener('scroll', handleScroll, { passive: true })

      ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: self => {
          if (progressRef.current) {
            progressRef.current.style.width = `${self.progress * 100}%`
          }
        }
      })
    }, navRef)

    return () => {
      ctx.revert()
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <nav
      ref={navRef}
      style={{
        position: 'fixed',
        top: -2,
        left: 0,
        right: 0,
        zIndex: 1000,
        height: '64px',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <div
        ref={borderRef}
        style={{
          width: '100%',
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '100%',
          borderBottom: `1px solid ${BORDER}`,
          transition: 'border-color 0.3s ease'
        }}
      >
        <BrandLogo size='md' />

        <MagneticButton
          as='a'
          href={lc.nav.cta.href}
          style={{
            fontFamily: 'var(--font)',
            fontSize: '0.75rem',
            fontWeight: 600,
            background: PRIMARY,
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            padding: '8px 20px',
            cursor: 'pointer',
            textDecoration: 'none',
            letterSpacing: '0.02em'
          }}
        >
          {lc.nav.cta.label}
        </MagneticButton>
      </div>

      <div
        ref={progressRef}
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          height: '2px',
          width: '0%',
          background: PRIMARY,
          transition: 'none',
          zIndex: 1001
        }}
      />

      <style>{`
        @media (max-width: 767px) {
          .nav-links {
            display: none !important;
          }
        }
      `}</style>
    </nav>
  )
}

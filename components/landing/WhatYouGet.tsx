'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import SectionLabel from '@/components/landing/SectionLabel'
import { landingContent as lc, type TreeNode } from '@/components/landing/landingContent'

const PRIMARY = 'var(--accent)'
const FOREGROUND = 'var(--foreground)'
const MUTED_FG = 'var(--muted)'
const BORDER = 'var(--border)'
const CARD = 'var(--surface)'
// Animated via gsap (boxShadow) — must be GSAP-parseable, not hsl(var())/color-mix().
const PRIMARY_15 = 'rgba(15,183,154,0.15)'
const ERROR = '#ef4444'
const WARNING = '#f59e0b'
const SUCCESS = '#10b981'

const included = lc.whatYouGet.includedItems

function collectDirIds(nodes: TreeNode[]): string[] {
  return nodes.flatMap(n => (n.type === 'dir' ? [n.id, ...collectDirIds(n.children ?? [])] : []))
}

function FileLabel({ name, comment, type }: { name: string; comment?: string; type: 'dir' | 'file' }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '1px 0' }}>
      <span style={{ color: type === 'dir' ? FOREGROUND : MUTED_FG, fontWeight: type === 'dir' ? 600 : 400, fontFamily: 'var(--font-mono)', fontSize: '0.82rem', letterSpacing: '0.02em' }}>
        {name}
      </span>
      {comment && (
        <span style={{ color: PRIMARY, fontSize: '0.72rem', opacity: 0.75, fontFamily: 'var(--font-mono)', letterSpacing: '0.01em' }}>
          {comment}
        </span>
      )}
    </span>
  )
}

function TreeNodeItem({ node, depth, expandedItems, onToggle }: { node: TreeNode; depth: number; expandedItems: Set<string>; onToggle: (id: string) => void }) {
  const isExpanded = expandedItems.has(node.id)
  const hasChildren = node.type === 'dir' && node.children && node.children.length > 0

  return (
    <div>
      <div
        style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '3px 8px', borderRadius: '6px', cursor: hasChildren ? 'pointer' : 'default', paddingLeft: `${8 + depth * 16}px` }}
        onClick={() => hasChildren && onToggle(node.id)}
        onMouseEnter={e => { e.currentTarget.style.background = 'color-mix(in oklch, var(--accent) 6%, transparent)' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
      >
        {hasChildren && (
          <span style={{ color: PRIMARY, opacity: 0.7, fontSize: '10px', width: '12px', flexShrink: 0, transition: 'transform 0.15s ease', display: 'inline-block', transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)' }}>
            ▶
          </span>
        )}
        {!hasChildren && <span style={{ width: '12px', flexShrink: 0 }} />}
        <FileLabel name={node.name} type={node.type} comment={node.comment} />
      </div>
      {hasChildren && isExpanded && (
        <div>
          {node.children!.map(child => (
            <TreeNodeItem key={child.id} node={child} depth={depth + 1} expandedItems={expandedItems} onToggle={onToggle} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function WhatYouGet() {
  const sectionRef = useRef<HTMLElement>(null)
  const leftRef = useRef<HTMLDivElement>(null)
  const rightRef = useRef<HTMLDivElement>(null)
  const terminalRef = useRef<HTMLDivElement>(null)
  const [expandedItems, setExpandedItems] = useState<Set<string>>(() => new Set(collectDirIds(lc.whatYouGet.fileTree)))

  const handleToggle = (id: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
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

      const includedItems = rightRef.current?.querySelectorAll('.included-item')
      if (includedItems && includedItems.length > 0) {
        gsap.from(includedItems, {
          x: 20, autoAlpha: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out',
          scrollTrigger: { trigger: rightRef.current, start: 'top 70%', once: true }
        })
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

      const terminal = terminalRef.current
      if (terminal) {
        ScrollTrigger.create({
          trigger: terminal,
          start: 'top 80%',
          once: true,
          onEnter: () => {
            gsap.to(terminal, { boxShadow: `0 20px 60px ${PRIMARY_15}`, duration: 1, ease: 'power2.out' })
          }
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} style={{ maxWidth: '1200px', margin: '0 auto', padding: '120px 24px' }}>
      <SectionLabel>{lc.whatYouGet.label}</SectionLabel>

      <div
        className='what-you-get-layout'
        style={{ display: 'flex', gap: '64px', alignItems: 'flex-start', marginTop: '32px' }}
      >
        {/* Left — file tree */}
        <div ref={leftRef} style={{ flex: 1, minWidth: 0 }}>
          <h2 style={{ fontFamily: 'var(--font)', fontWeight: 700, fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', color: FOREGROUND, letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: '16px' }}>
            {lc.whatYouGet.heading}
          </h2>
          <p style={{ fontFamily: 'var(--font)', color: MUTED_FG, lineHeight: 1.7, fontSize: '1rem', marginBottom: '28px' }}>
            {lc.whatYouGet.body}
          </p>

          <div
            ref={terminalRef}
            style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, overflow: 'hidden' }}
          >
            {/* Terminal chrome */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '14px 20px', borderBottom: `1px solid ${BORDER}` }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: ERROR }} />
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: WARNING }} />
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: SUCCESS }} />
              <span style={{ fontFamily: 'var(--font)', fontSize: '0.72rem', color: MUTED_FG, marginLeft: '8px', letterSpacing: '0.04em' }}>
                {lc.whatYouGet.terminalLabel}
              </span>
            </div>

            <div style={{ padding: '16px 12px 20px' }}>
              {lc.whatYouGet.fileTree.map(node => (
                <TreeNodeItem
                  key={node.id}
                  node={node}
                  depth={0}
                  expandedItems={expandedItems}
                  onToggle={handleToggle}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right — included features */}
        <div ref={rightRef} style={{ flex: 1, maxWidth: '420px', paddingTop: '120px' }}>
          {included.map((item, i) => (
            <div
              key={i}
              className='included-item'
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '14px',
                padding: '16px 0',
                borderBottom: i < included.length - 1 ? `1px solid ${BORDER}` : 'none'
              }}
            >
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: PRIMARY, flexShrink: 0, marginTop: '6px' }} />
              <div>
                <p style={{ fontFamily: 'var(--font)', fontWeight: 600, fontSize: '0.95rem', color: FOREGROUND, margin: 0, marginBottom: '4px' }}>
                  {item.title}
                </p>
                <p style={{ fontFamily: 'var(--font)', fontSize: '0.85rem', color: MUTED_FG, lineHeight: 1.6, margin: 0 }}>
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 767px) {
          .what-you-get-layout { flex-direction: column !important; }
          .what-you-get-layout > div { max-width: 100% !important; padding-top: 0 !important; }
        }
      `}</style>
    </section>
  )
}

'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Spinner } from '@/components/ui'
import Icon from '@/components/icon/Icon'
import { KIND_ICON } from './XrayDetailsFields'
import { fmtDate } from '@/lib/format'
import useLanguage from '@/core/hooks/useLanguage'
import type { Xray } from '@/lib/types'
import { cn } from '@/lib/utils'

type View = { s: number; x: number; y: number }
type Adjust = { brightness: number; contrast: number; invert: boolean }
const NO_ADJUST: Adjust = { brightness: 100, contrast: 100, invert: false }
const MAX_SCALE = 8
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/**
 * Full-screen viewer: zoom (wheel, pinch, buttons, double-click / double-tap), pan by dragging,
 * brightness / contrast / invert (CSS filters only — the image is never re-encoded),
 * previous / next (buttons, arrow keys, swipe), download, edit, delete.
 */
export default function XrayViewer({
  items,
  index,
  onIndexChange,
  onClose,
  onEdit,
  onDelete,
  paused
}: {
  items: Xray[]
  index: number | null
  onIndexChange: (i: number) => void
  onClose: () => void
  onEdit: (x: Xray) => void
  onDelete: (x: Xray) => void
  /** another dialog is open above the viewer (keys go there) */
  paused?: boolean
}) {
  const { t } = useTranslation()
  const x = index != null ? items[index] : undefined
  return (
    <Modal isOpen={!!x} onOpenChange={open => !open && onClose()}>
      <Modal.Backdrop variant='opaque' className='bg-black/95'>
        <Modal.Container size='full'>
          <Modal.Dialog className='bg-neutral-950 p-0 text-white' aria-label={t('xrays.title')}>
            {x && index != null && (
              <ViewerBody
                x={x}
                index={index}
                total={items.length}
                go={d => items.length > 1 && onIndexChange((index + d + items.length) % items.length)}
                onClose={onClose}
                onEdit={() => onEdit(x)}
                onDelete={() => onDelete(x)}
                paused={paused}
              />
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}

function ViewerBody({
  x,
  index,
  total,
  go,
  onClose,
  onEdit,
  onDelete,
  paused
}: {
  x: Xray
  index: number
  total: number
  go: (delta: 1 | -1) => void
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
  paused?: boolean
}) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const rtl = language === 'ar'
  const stageRef = useRef<HTMLDivElement>(null)
  // Load state is tied to the image id, so switching images never shows the new one with the old zoom.
  const [loaded, setLoaded] = useState<{ id: number; w: number; h: number } | null>(null)
  const [failedId, setFailedId] = useState<number | null>(null)
  const status: 'loading' | 'ok' | 'error' = loaded?.id === x.id ? 'ok' : failedId === x.id ? 'error' : 'loading'
  const natural = status === 'ok' ? loaded : null
  const [view, setView] = useState<View>({ s: 1, x: 0, y: 0 })
  const [adjust, setAdjust] = useState<Adjust>(NO_ADJUST)
  const [panel, setPanel] = useState(false)
  const [anim, setAnim] = useState(false)
  const viewRef = useRef(view)
  viewRef.current = view
  const fitMode = useRef(true)

  // New image → fitted again (adjustments stay, handy when comparing images).
  useEffect(() => {
    fitMode.current = true
  }, [x.id])

  const stageSize = () => {
    const el = stageRef.current
    return el ? { w: el.clientWidth, h: el.clientHeight } : { w: 1, h: 1 }
  }
  const fitScale = useCallback(() => {
    if (!natural) return 1
    const { w, h } = stageSize()
    const pad = w < 640 ? 8 : 32
    return Math.max(0.01, Math.min((w - pad * 2) / natural.w, (h - pad * 2) / natural.h))
  }, [natural])

  const center = useCallback(
    (s: number): View => {
      const { w, h } = stageSize()
      return natural ? { s, x: (w - natural.w * s) / 2, y: (h - natural.h * s) / 2 } : { s, x: 0, y: 0 }
    },
    [natural]
  )

  const animate = () => {
    setAnim(true)
    window.setTimeout(() => setAnim(false), 220)
  }
  const fit = useCallback(
    (smooth = true) => {
      fitMode.current = true
      if (smooth) animate()
      setView(center(fitScale()))
    },
    [center, fitScale]
  )
  const actual = () => {
    fitMode.current = false
    animate()
    setView(center(1))
  }
  /** Zoom by `factor` keeping the point (px, py) of the stage still. */
  const zoomAt = useCallback(
    (factor: number, px?: number, py?: number, smooth = false) => {
      const { w, h } = stageSize()
      const cx = px ?? w / 2
      const cy = py ?? h / 2
      const v = viewRef.current
      const min = Math.min(fitScale() * 0.5, 1)
      const s = clamp(v.s * factor, min, MAX_SCALE)
      const k = s / v.s
      fitMode.current = false
      if (smooth) animate()
      setView({ s, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k })
    },
    [fitScale]
  )

  // Fit once the image size is known, and again when the window size changes (if still fitted).
  useEffect(() => {
    if (!natural) return
    fit(false)
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(() => fitMode.current && fit(false))
    ro.observe(el)
    return () => ro.disconnect()
  }, [natural, fit])

  // Mouse wheel / trackpad pinch (needs a non-passive listener to stop the page from scrolling).
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const dy = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY
      zoomAt(Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0018)), e.clientX - r.left, e.clientY - r.top)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [zoomAt])

  // Pointer gestures: drag to pan, two fingers to pinch, swipe to change image when fitted, double tap.
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{
    startX: number
    startY: number
    t: number
    moved: boolean
    pinch?: { d: number; mx: number; my: number }
  } | null>(null)
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null)

  const local = (e: React.PointerEvent) => {
    const r = stageRef.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const pinchInfo = () => {
    const [a, b] = [...pointers.current.values()]
    return { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = local(e)
    pointers.current.set(e.pointerId, p)
    if (pointers.current.size === 1) gesture.current = { startX: p.x, startY: p.y, t: Date.now(), moved: false }
    else if (pointers.current.size === 2 && gesture.current) gesture.current.pinch = pinchInfo()
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId)
    if (!prev) return
    const p = local(e)
    pointers.current.set(e.pointerId, p)
    const g = gesture.current
    if (!g) return
    if (Math.hypot(p.x - g.startX, p.y - g.startY) > 6) g.moved = true
    if (pointers.current.size >= 2 && g.pinch) {
      const now = pinchInfo()
      const v = viewRef.current
      const s = clamp(v.s * (now.d / g.pinch.d), Math.min(fitScale() * 0.5, 1), MAX_SCALE)
      const k = s / v.s
      fitMode.current = false
      setView({ s, x: now.mx - (g.pinch.mx - v.x) * k, y: now.my - (g.pinch.my - v.y) * k })
      g.pinch = now
    } else if (pointers.current.size === 1) {
      const v = viewRef.current
      setView({ ...v, x: v.x + (p.x - prev.x), y: v.y + (fitMode.current ? 0 : p.y - prev.y) })
    }
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const p = pointers.current.get(e.pointerId)
    pointers.current.delete(e.pointerId)
    const g = gesture.current
    if (!p || !g) return
    if (pointers.current.size > 0) {
      if (g.pinch) g.pinch = undefined
      g.moved = true
      return
    }
    gesture.current = null
    const dx = p.x - g.startX
    const dy = p.y - g.startY
    if (fitMode.current) {
      // Fitted: a horizontal swipe changes the image, anything else snaps back.
      if (total > 1 && Math.abs(dx) > 60 && Math.abs(dy) < 80 && Date.now() - g.t < 700) {
        const forward = rtl ? dx > 0 : dx < 0
        go(forward ? 1 : -1)
        return
      }
      if (g.moved) fit()
    }
    if (!g.moved && e.pointerType !== 'mouse') {
      const now = Date.now()
      if (
        lastTap.current &&
        now - lastTap.current.t < 320 &&
        Math.hypot(p.x - lastTap.current.x, p.y - lastTap.current.y) < 30
      ) {
        lastTap.current = null
        toggleZoom(p.x, p.y)
      } else lastTap.current = { t: now, x: p.x, y: p.y }
    }
  }
  const toggleZoom = (px: number, py: number) => {
    if (fitMode.current) {
      const target = Math.max(1, fitScale() * 2.5)
      zoomAt(target / viewRef.current.s, px, py, true)
    } else fit()
  }

  // Keyboard: arrows change image (mirrored in Arabic), + / − zoom, 0 fit, 1 actual size, i invert.
  useEffect(() => {
    if (paused) return
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement && e.target.type !== 'range') return
      if (
        e.target instanceof HTMLInputElement &&
        e.target.type === 'range' &&
        (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
      )
        return
      if (e.key === 'ArrowRight') go(rtl ? -1 : 1)
      else if (e.key === 'ArrowLeft') go(rtl ? 1 : -1)
      else if (e.key === '+' || e.key === '=') zoomAt(1.4, undefined, undefined, true)
      else if (e.key === '-' || e.key === '_') zoomAt(1 / 1.4, undefined, undefined, true)
      else if (e.key === '0') fit()
      else if (e.key === '1') actual()
      else if (e.key.toLowerCase() === 'i') setAdjust(a => ({ ...a, invert: !a.invert }))
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const fs = fitScale()
  const pct = Math.round(view.s * 100)
  const adjusted = adjust.brightness !== 100 || adjust.contrast !== 100 || adjust.invert
  const filter = `brightness(${adjust.brightness / 100}) contrast(${adjust.contrast / 100})${adjust.invert ? ' invert(1)' : ''}`

  return (
    <div className='flex h-full w-full flex-col select-none'>
      {/* Top bar */}
      <div className='flex items-center gap-2 border-b border-white/10 px-2 py-2 sm:px-4'>
        <Tool label={t('xrays.viewer.close')} icon='lucide:x' onPress={onClose} />
        <div className='min-w-0 flex-1 px-1'>
          <div className='flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm'>
            <span className='inline-flex items-center gap-1.5 font-medium'>
              <Icon icon={KIND_ICON[x.kind]} fontSize={15} className='text-white/70' />
              {t(`xrays.kinds.${x.kind}`)}
            </span>
            <span className='text-white/60'>{fmtDate(x.takenAt, language)}</span>
            {x.teeth.length > 0 && (
              <span className='text-white/60'>
                {t('xrays.gallery.teeth')}:{' '}
                <bdi dir='ltr' className='tabular text-white/85'>
                  {x.teeth.join(', ')}
                </bdi>
              </span>
            )}
            {total > 1 && (
              <span className='tabular text-xs text-white/45'>
                {t('xrays.viewer.position', { n: index + 1, total })}
              </span>
            )}
          </div>
          {x.note && (
            <p className='truncate text-xs text-white/60' dir='auto'>
              {x.note}
            </p>
          )}
        </div>
        <a
          href={`${x.imageUrl}?download=1`}
          download
          aria-label={t('xrays.viewer.download')}
          title={t('xrays.viewer.download')}
          className='flex h-10 w-10 items-center justify-center rounded-xl text-white/85 outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60'
        >
          <Icon icon='lucide:download' fontSize={19} />
        </a>
        <Tool label={t('xrays.viewer.edit')} icon='lucide:pencil' onPress={onEdit} />
        <Tool
          label={t('common.delete')}
          icon='lucide:trash-2'
          onPress={onDelete}
          className='hover:bg-danger/25 hover:text-white'
        />
      </div>

      {/* Stage (LTR inside, for the zoom maths) */}
      <div className='relative flex min-h-0 flex-1'>
        <div
          ref={stageRef}
          dir='ltr'
          className='relative min-h-0 flex-1 cursor-grab touch-none overflow-hidden active:cursor-grabbing'
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={e => {
            const r = e.currentTarget.getBoundingClientRect()
            toggleZoom(e.clientX - r.left, e.clientY - r.top)
          }}
        >
          {status !== 'ok' && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={x.thumbUrl}
              alt=''
              className='absolute inset-0 m-auto h-full w-full object-contain p-2 opacity-60 blur-[2px] sm:p-8'
              style={{ filter }}
              draggable={false}
            />
          )}
          {status === 'loading' && (
            <div className='absolute inset-0 flex items-center justify-center'>
              <Spinner size='lg' color='current' className='text-white/80' />
            </div>
          )}
          {status === 'error' && (
            <div className='absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 text-white/80'>
              <Icon icon='lucide:image-off' fontSize={32} />
              <span className='text-sm'>{t('xrays.errors.image')}</span>
            </div>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={x.id}
            src={x.imageUrl}
            alt={t(`xrays.kinds.${x.kind}`)}
            draggable={false}
            onLoad={e => {
              const img = e.currentTarget
              setLoaded({ id: x.id, w: img.naturalWidth, h: img.naturalHeight })
            }}
            onError={() => setFailedId(x.id)}
            className={cn(
              'absolute start-0 top-0 max-w-none origin-top-left',
              status === 'ok' ? 'opacity-100' : 'opacity-0',
              anim && 'transition-transform duration-200 ease-out'
            )}
            style={{
              width: natural?.w,
              height: natural?.h,
              transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.s})`,
              filter,
              imageRendering: view.s > 2 ? 'pixelated' : 'auto'
            }}
          />
        </div>
        {total > 1 && (
          <>
            <NavButton side='start' label={t('xrays.viewer.prev')} onPress={() => go(-1)} />
            <NavButton side='end' label={t('xrays.viewer.next')} onPress={() => go(1)} />
          </>
        )}
      </div>

      {/* Adjust panel */}
      {panel && (
        <div className='grid gap-x-6 gap-y-2 border-t border-white/10 px-4 py-3 sm:grid-cols-[1fr_1fr_auto] sm:items-center'>
          <Range
            label={t('xrays.viewer.brightness')}
            icon='lucide:sun'
            value={adjust.brightness}
            onChange={v => setAdjust(a => ({ ...a, brightness: v }))}
          />
          <Range
            label={t('xrays.viewer.contrast')}
            icon='lucide:contrast'
            value={adjust.contrast}
            onChange={v => setAdjust(a => ({ ...a, contrast: v }))}
          />
          <div className='flex items-center gap-2'>
            <button
              type='button'
              aria-pressed={adjust.invert}
              onClick={() => setAdjust(a => ({ ...a, invert: !a.invert }))}
              className={cn(
                'inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-white/60',
                adjust.invert
                  ? 'border-white bg-white text-neutral-950'
                  : 'border-white/20 text-white/85 hover:bg-white/10'
              )}
            >
              <Icon icon='lucide:flip-horizontal' fontSize={16} />
              {t('xrays.viewer.invert')}
            </button>
            <button
              type='button'
              disabled={!adjusted}
              onClick={() => setAdjust(NO_ADJUST)}
              className='inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm text-white/85 outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60 disabled:opacity-40'
            >
              <Icon icon='lucide:rotate-ccw' fontSize={16} />
              {t('xrays.viewer.reset')}
            </button>
          </div>
        </div>
      )}

      {/* Bottom toolbar */}
      <div className='flex items-center justify-center gap-1 border-t border-white/10 px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]'>
        <Tool
          label={t('xrays.viewer.zoomOut')}
          icon='lucide:zoom-out'
          onPress={() => zoomAt(1 / 1.4, undefined, undefined, true)}
          isDisabled={status !== 'ok'}
        />
        <button
          type='button'
          onClick={() => (fitMode.current ? actual() : fit())}
          disabled={status !== 'ok'}
          title={fitMode.current ? t('xrays.viewer.actual') : t('xrays.viewer.fit')}
          className='tabular h-10 min-w-16 rounded-xl px-2 text-sm text-white/85 outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60'
          dir='ltr'
        >
          {pct}%
        </button>
        <Tool
          label={t('xrays.viewer.zoomIn')}
          icon='lucide:zoom-in'
          onPress={() => zoomAt(1.4, undefined, undefined, true)}
          isDisabled={status !== 'ok'}
        />
        <span className='mx-1 h-6 w-px bg-white/15' />
        <Tool
          label={t('xrays.viewer.fit')}
          icon='lucide:shrink'
          onPress={() => fit()}
          isDisabled={status !== 'ok'}
          active={status === 'ok' && Math.abs(view.s - fs) < 0.001}
        />
        <Tool
          label={t('xrays.viewer.actual')}
          icon='lucide:scan'
          onPress={actual}
          isDisabled={status !== 'ok'}
          active={status === 'ok' && Math.abs(view.s - 1) < 0.001}
        />
        <span className='mx-1 h-6 w-px bg-white/15' />
        <button
          type='button'
          aria-expanded={panel}
          onClick={() => setPanel(p => !p)}
          className={cn(
            'relative inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-white/60',
            panel ? 'bg-white/15 text-white' : 'text-white/85 hover:bg-white/10'
          )}
        >
          <Icon icon='lucide:sliders-horizontal' fontSize={17} />
          <span className='hidden sm:inline'>{t('xrays.viewer.adjust')}</span>
          {adjusted && <span className='absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-amber' />}
        </button>
      </div>
    </div>
  )
}

function Tool({
  label,
  icon,
  onPress,
  isDisabled,
  active,
  className
}: {
  label: string
  icon: string
  onPress: () => void
  isDisabled?: boolean
  active?: boolean
  className?: string
}) {
  return (
    <button
      type='button'
      aria-label={label}
      title={label}
      onClick={onPress}
      disabled={isDisabled}
      className={cn(
        'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/60 disabled:opacity-40',
        active ? 'bg-white/15 text-white' : 'text-white/85 hover:bg-white/10',
        className
      )}
    >
      <Icon icon={icon} fontSize={19} />
    </button>
  )
}

function NavButton({ side, label, onPress }: { side: 'start' | 'end'; label: string; onPress: () => void }) {
  return (
    <button
      type='button'
      aria-label={label}
      title={label}
      onClick={onPress}
      className={cn(
        'absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white outline-none backdrop-blur-sm transition-colors hover:bg-black/70 focus-visible:ring-2 focus-visible:ring-white/60 sm:h-12 sm:w-12',
        side === 'start' ? 'start-2 sm:start-3' : 'end-2 sm:end-3'
      )}
    >
      <Icon
        icon={side === 'start' ? 'lucide:chevron-left' : 'lucide:chevron-right'}
        fontSize={26}
        className='rtl:rotate-180'
      />
    </button>
  )
}

function Range({
  label,
  icon,
  value,
  onChange
}: {
  label: string
  icon: string
  value: number
  onChange: (v: number) => void
}): ReactNode {
  return (
    <label className='flex items-center gap-3 text-sm text-white/85'>
      <Icon icon={icon} fontSize={16} className='shrink-0 text-white/60' />
      <span className='w-20 shrink-0'>{label}</span>
      <input
        type='range'
        min={20}
        max={300}
        step={5}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        onDoubleClick={() => onChange(100)}
        className='h-10 min-w-0 flex-1 cursor-pointer accent-white'
      />
      <span className='tabular w-11 text-end text-xs text-white/60' dir='ltr'>
        {value}%
      </span>
    </label>
  )
}

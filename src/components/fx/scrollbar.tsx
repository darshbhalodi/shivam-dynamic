'use client'

import { AnimatePresence, motion, useMotionValue } from 'motion/react'
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

/*
 * The site's scrollbar: an engineer's ruler for a track and a pencil for a thumb.
 * It reads the section behind it (data-sb-theme) and redraws itself to match:
 *   paper      a yellow pencil in ink outline
 *   blueprint  the same pencil as a chalk line drawing
 *   ink        a dark pencil with a paper outline
 * Sections with data-sb-label get a notch on the ruler you can click to jump to.
 */

type Theme = 'paper' | 'blueprint' | 'ink'
type Marker = { label: string; pos: number; target: number }
type Mode = 'off' | 'full' | 'compact'

const INSET = 10
const MIN_THUMB = 84
const MIN_THUMB_COMPACT = 56

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

function scrollToY(top: number, immediate: boolean) {
  if (document.documentElement.classList.contains('sd-locked')) return
  if (window.__lenis) window.__lenis.scrollTo(top, immediate ? { immediate: true, force: true } : { duration: 1.2, force: true })
  else window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' })
}

/** The pencil, built from parts so its body can stretch to any length. */
function Pencil() {
  return (
    <span className='sd-sb-pencil flex h-full w-full flex-col'>
      <span className='sd-sb-eraser block h-[8px] shrink-0 rounded-t-[4px]' />
      <span className='sd-sb-ferrule block h-[7px] shrink-0' />
      <span className='sd-sb-body flex min-h-0 flex-1'>
        <span className='sd-sb-f1 block w-[30%]' />
        <span className='sd-sb-f2 block w-[40%]' />
        <span className='sd-sb-f3 block w-[30%]' />
      </span>
      <svg viewBox='0 0 12 17' preserveAspectRatio='none' className='block h-[17px] w-full shrink-0 overflow-visible'>
        <polygon className='sd-sb-wood' points='0.5,0 11.5,0 6,16.5' vectorEffect='non-scaling-stroke' />
        <polygon className='sd-sb-tip' points='3.9,10.5 8.1,10.5 6,16.5' />
      </svg>
    </span>
  )
}

export function Scrollbar() {
  const [mode, setMode] = useState<Mode>('off')
  const [theme, setTheme] = useState<Theme>('paper')
  const [label, setLabel] = useState('Home')
  const [markers, setMarkers] = useState<Marker[]>([])
  const [thumbH, setThumbH] = useState(MIN_THUMB)
  const [hover, setHover] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [flash, setFlash] = useState(false)
  const [moving, setMoving] = useState(false)

  const y = useMotionValue(0)
  const geo = useRef({ trackH: 1, thumbH: MIN_THUMB, max: 1 })
  const drag = useRef<{ startY: number; startScroll: number } | null>(null)
  const firstLabel = useRef(true)

  // Full ruler with a mouse; a slim auto-hiding pencil on touch screens
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setMode(fine.matches ? 'full' : 'compact')
    update()
    fine.addEventListener('change', update)
    return () => fine.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (mode === 'off') return
    const root = document.documentElement
    root.classList.add('sd-scrollbar')

    let frame = 0
    let idle = 0
    const minThumb = mode === 'full' ? MIN_THUMB : MIN_THUMB_COMPACT

    const measure = () => {
      const doc = document.documentElement
      const max = Math.max(1, doc.scrollHeight - window.innerHeight)
      const trackH = window.innerHeight - INSET * 2
      const th = Math.max(minThumb, Math.round((trackH * window.innerHeight) / doc.scrollHeight))
      geo.current = { trackH, thumbH: th, max }
      setThumbH(th)
      const list: Marker[] = []
      document.querySelectorAll<HTMLElement>('[data-sb-label]').forEach(el => {
        if (!el.offsetParent && el.getClientRects().length === 0) return
        const target = el.getBoundingClientRect().top + window.scrollY
        const ratio = clamp(target / max, 0, 1)
        list.push({ label: el.dataset.sbLabel ?? '', pos: ratio * (trackH - th) + th / 2, target })
      })
      setMarkers(list)
    }

    const update = () => {
      frame = 0
      const { trackH, thumbH: th, max } = geo.current
      const ratio = clamp(window.scrollY / max, 0, 1)
      const top = ratio * (trackH - th)
      y.set(top)

      // Theme of whatever sits behind the thumb's middle
      const cy = INSET + top + th / 2
      let next: Theme = 'paper'
      document.querySelectorAll<HTMLElement>('[data-sb-theme]').forEach(el => {
        const r = el.getBoundingClientRect()
        if (r.top > cy || r.bottom <= cy) return
        const t = el.dataset.sbTheme
        if (t !== 'auto') {
          next = (t as Theme) ?? 'paper'
          return
        }
        // Sections that blend between colours: read the paint behind the pencil
        const bg = getComputedStyle(el.querySelector<HTMLElement>('[data-sb-bg]') ?? el).backgroundColor
        const [r0, g0, b0] = (bg.match(/[\d.]+/g) ?? ['241', '235', '225']).map(Number)
        next = b0 - r0 > 50 ? 'blueprint' : (r0 + g0 + b0) / 3 < 70 ? 'ink' : 'paper'
      })
      setTheme(next)

      // The section being read: the last labelled one that has reached the upper part of the screen
      let current = 'Home'
      document.querySelectorAll<HTMLElement>('[data-sb-label]').forEach(el => {
        if (el.getClientRects().length && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = el.dataset.sbLabel ?? current
      })
      setLabel(current)
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
      setMoving(true)
      window.clearTimeout(idle)
      idle = window.setTimeout(() => setMoving(false), 900)
    }
    const onResize = () => {
      measure()
      onScroll()
    }

    measure()
    update()
    const observer = new ResizeObserver(onResize)
    observer.observe(document.body)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    return () => {
      root.classList.remove('sd-scrollbar')
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(frame)
      window.clearTimeout(idle)
    }
  }, [mode, y])

  // Briefly name each new section as you scroll into it
  useEffect(() => {
    if (firstLabel.current) {
      firstLabel.current = false
      return
    }
    setFlash(true)
    const t = window.setTimeout(() => setFlash(false), 1200)
    return () => window.clearTimeout(t)
  }, [label])

  if (mode === 'off') return null

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { startY: event.clientY, startScroll: window.scrollY }
    setDragging(true)
  }

  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const { trackH, thumbH: th, max } = geo.current
    const dy = event.clientY - drag.current.startY
    scrollToY(clamp(drag.current.startScroll + (dy * max) / Math.max(1, trackH - th), 0, max), true)
  }

  const endDrag = () => {
    drag.current = null
    setDragging(false)
  }

  // Clicking the ruler sends the pencil there
  const jump = (event: ReactPointerEvent<HTMLDivElement>) => {
    const { trackH, thumbH: th, max } = geo.current
    const r = event.currentTarget.getBoundingClientRect()
    const ratio = clamp((event.clientY - r.top - th / 2) / Math.max(1, trackH - th), 0, 1)
    scrollToY(ratio * max, false)
  }

  if (mode === 'compact') {
    return (
      <motion.div
        aria-hidden
        data-theme={theme}
        className='sd-sb pointer-events-none fixed top-0 right-[3px] bottom-0 z-[85] w-[7px]'
        animate={{ opacity: moving ? 1 : 0 }}
        transition={{ duration: moving ? 0.15 : 0.6 }}
      >
        <div className='absolute inset-x-0' style={{ top: INSET, bottom: INSET }}>
          <motion.div className='absolute inset-x-0' style={{ y, height: thumbH }}>
            <Pencil />
          </motion.div>
        </div>
      </motion.div>
    )
  }

  const showTag = hover || dragging || flash

  return (
    <div
      aria-hidden
      data-theme={theme}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      className={`sd-sb fixed top-0 right-0 bottom-0 z-[86] w-[24px] touch-none select-none ${dragging ? 'is-dragging' : ''}`}
    >
      <div className='absolute inset-x-0' style={{ top: INSET, bottom: INSET }} onPointerDown={jump} data-cursor='hover'>
        {/* The ruler */}
        <div className='sd-sb-ruler absolute inset-y-0 right-[3px] w-[13px]' />

        {/* Section notches */}
        {markers.map(marker => (
          <div
            key={marker.label}
            className='group absolute right-[3px] flex h-4 w-6 -translate-y-1/2 items-center justify-end'
            style={{ top: marker.pos }}
            onPointerDown={event => {
              event.stopPropagation()
              scrollToY(marker.target, false)
            }}
            data-cursor='hover'
          >
            <span className='sd-sb-notch block h-[2px] w-[17px] transition-[width] duration-200 group-hover:w-[22px]' />
            <span className='sd-sb-tag pointer-events-none absolute right-[30px] translate-x-1 rounded-[3px] px-2 py-1 text-[11px] leading-none whitespace-nowrap opacity-0 transition-[opacity,translate] duration-200 group-hover:translate-x-0 group-hover:opacity-100'>
              {marker.label}
            </span>
          </div>
        ))}

        {/* The pencil */}
        <motion.div
          className='sd-sb-thumb absolute right-[6px] w-[12px]'
          style={{ y, height: thumbH }}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          animate={{ scaleX: hover || dragging ? 1.3 : 1, rotate: dragging ? -4 : 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 26 }}
          data-cursor='hover'
        >
          <Pencil />
          <AnimatePresence>
            {showTag && (
              <motion.span
                key={label}
                initial={{ opacity: 0, x: 8, rotate: 0 }}
                animate={{ opacity: 1, x: 0, rotate: -3 }}
                exit={{ opacity: 0, x: 6, transition: { duration: 0.15 } }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className='sd-sb-tag pointer-events-none absolute top-1/2 right-[24px] -translate-y-1/2 rounded-[3px] px-2.5 py-1.5 text-xs leading-none font-bold whitespace-nowrap shadow-[0_6px_16px_-8px_rgb(0_0_0/0.5)]'
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}

'use client'

import { motion, useInView, useMotionTemplate, useReducedMotion, useSpring } from 'motion/react'
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

export type Partner = {
  id: 'darsh' | 'ayush'
  name: string
  role: string
  fig: number
}

export const PARTNERS: Partner[] = [
  { id: 'darsh', name: 'Darsh Bhalodi', role: 'Co-founder, engineer', fig: 1 },
  { id: 'ayush', name: 'Ayush Kavathiya', role: 'Co-founder, engineer', fig: 2 }
]

// Geometry of the portrait files (scripts/make-assets.mjs): 1000×1000, hair-top at 112, chin at 582
const HAIR = 112
const CHIN = 582
const EYES = 362

const PLOT = [0.65, 0, 0.35, 1] as const
const LENS = 112

type PortraitProps = {
  partner: Partner
  /** Which edge of the hero the figure stands on; the dimension line goes on the outer side. */
  side: 'left' | 'right'
  /** Start drawing. */
  play: boolean
  /** Seconds to wait once `play` is true. */
  delay?: number
  /** `hover`: a loupe follows a fine pointer. `tap`: tapping reveals the photo in a growing circle. */
  reveal: 'hover' | 'tap'
  stamp?: boolean
  className?: string
}

/** A partner drawn as an engineering figure: plotted sketch, construction lines, caption, and the real photo underneath. */
export function PartnerPortrait({ partner, side, play, delay = 0, reveal, stamp = false, className }: PortraitProps) {
  const reduce = useReducedMotion()
  const boxRef = useRef<HTMLDivElement>(null)
  // Below the fold on phones, so there the drawing waits until it is actually seen
  const seen = useInView(boxRef, { once: true, amount: 0.35 })
  const show = (play && (reveal === 'hover' || seen)) || Boolean(reduce)
  const t = (s: number) => (reduce ? 0 : delay + s)

  /* ---- hover loupe (fine pointers) ---- */
  const [fine, setFine] = useState(false)
  const lx = useSpring(-999, { stiffness: 420, damping: 38, mass: 0.6 })
  const ly = useSpring(-999, { stiffness: 420, damping: 38, mass: 0.6 })
  const on = useSpring(0, { stiffness: 260, damping: 28 })
  const wasInside = useRef(false)
  const mask = useMotionTemplate`radial-gradient(circle calc(${on} * ${LENS}px) at ${lx}px ${ly}px, #000 96%, transparent 100%)`

  /* ---- figures lean a little towards the cursor ---- */
  const rotY = useSpring(0, { stiffness: 90, damping: 18 })
  const rotX = useSpring(0, { stiffness: 90, damping: 18 })

  useEffect(() => {
    if (reveal !== 'hover') return
    const query = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setFine(query.matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [reveal])

  useEffect(() => {
    if (!fine || !show) return
    const move = (event: PointerEvent) => {
      const box = boxRef.current
      if (!box) return
      const r = box.getBoundingClientRect()
      const x = event.clientX - r.left
      const y = event.clientY - r.top
      const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height * 0.86
      if (inside && !wasInside.current) {
        lx.jump(x)
        ly.jump(y)
      } else {
        lx.set(x)
        ly.set(y)
      }
      wasInside.current = inside
      on.set(inside ? 1 : 0)
      rotY.set((event.clientX / window.innerWidth - 0.5) * 9)
      rotX.set(-(event.clientY / window.innerHeight - 0.5) * 5)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [fine, show, lx, ly, on, rotX, rotY])

  /* ---- tap reveal (touch) ---- */
  const [open, setOpen] = useState(false)
  const origin = useRef({ x: 50, y: 40 })
  const tapReveal = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const r = event.currentTarget.getBoundingClientRect()
    origin.current = { x: ((event.clientX - r.left) / r.width) * 100, y: ((event.clientY - r.top) / r.height) * 100 }
    setOpen(o => !o)
  }
  const circle = (size: number) => `circle(${size}% at ${origin.current.x}% ${origin.current.y}%)`

  const outer = side === 'left' ? 255 : 745
  const tick = side === 'left' ? 1 : -1
  const sketchSrc = `/hero/${partner.id}-sketch.webp`
  const realSrc = `/hero/${partner.id}-real.webp`

  const figure = (
    <motion.div
      ref={boxRef}
      className='relative aspect-square w-full'
      style={reveal === 'hover' ? { rotateY: rotY, rotateX: rotX, transformPerspective: 1400 } : undefined}
    >
      {/* Pencil sketch, plotted top to bottom */}
      <motion.img
        src={sketchSrc}
        alt=''
        width={1000}
        height={1000}
        decoding='async'
        draggable={false}
        className='absolute inset-0 size-full select-none'
        initial={reduce ? false : { clipPath: 'inset(0% 0% 100% 0%)' }}
        animate={show ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
        transition={{ delay: t(0), duration: 1.7, ease: PLOT }}
      />

      {/* The plotter's pen bar */}
      {!reduce && (
        <motion.div
          aria-hidden
          className='pointer-events-none absolute inset-x-[8%] h-px bg-[#a27b54]'
          initial={{ top: '0%', opacity: 0 }}
          animate={show ? { top: ['0%', '100%'], opacity: [0, 1, 1, 0] } : undefined}
          transition={{ delay: t(0), duration: 1.7, ease: PLOT, opacity: { delay: t(0), duration: 1.7, times: [0, 0.05, 0.85, 1] } }}
        >
          <span className='absolute top-1/2 left-0 size-1.5 -translate-y-1/2 rounded-full bg-[#a27b54]' />
        </motion.div>
      )}

      {/* The real photograph */}
      {reveal === 'hover' && fine && (
        <motion.img
          src={realSrc}
          alt=''
          width={1000}
          height={1000}
          decoding='async'
          draggable={false}
          className='pointer-events-none absolute inset-0 size-full select-none'
          style={{ maskImage: mask, WebkitMaskImage: mask }}
        />
      )}
      {reveal === 'hover' && fine && (
        <motion.span
          aria-hidden
          className='pointer-events-none absolute top-0 left-0 rounded-full border border-[#1f1b16]/70 shadow-[0_0_0_4px_rgb(241_235_225/0.5)]'
          style={{ x: lx, y: ly, scale: on, opacity: on, width: LENS * 2, height: LENS * 2, marginLeft: -LENS, marginTop: -LENS }}
        />
      )}
      {reveal === 'tap' && (
        <motion.img
          src={realSrc}
          alt=''
          width={1000}
          height={1000}
          decoding='async'
          draggable={false}
          className='pointer-events-none absolute inset-0 size-full select-none'
          initial={false}
          animate={{ clipPath: open ? circle(150) : circle(0) }}
          transition={{ duration: open ? 0.75 : 0.45, ease: [0.76, 0, 0.24, 1] }}
        />
      )}

      {/* Construction lines, as on a figure study */}
      <motion.svg
        aria-hidden
        viewBox='0 0 1000 1000'
        className='pointer-events-none absolute inset-0 size-full text-[#4b433a]'
        initial={reduce ? false : { clipPath: side === 'left' ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)' }}
        animate={show ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
        transition={{ delay: t(1.1), duration: 1.3, ease: PLOT }}
        fill='none'
        stroke='currentColor'
        strokeLinecap='round'
      >
        <g strokeWidth='1.2' vectorEffect='non-scaling-stroke' opacity='0.55'>
          <path d='M500 40 V720' strokeDasharray='22 7 3 7' vectorEffect='non-scaling-stroke' />
          <path d={`M290 ${EYES} H710`} strokeDasharray='22 7 3 7' vectorEffect='non-scaling-stroke' />
          <ellipse cx='500' cy='340' rx='178' ry='250' strokeDasharray='5 9' vectorEffect='non-scaling-stroke' />
          <path d={`M${outer - tick * 24} ${HAIR} H${side === 'left' ? 370 : 630} M${outer - tick * 24} ${CHIN} H${side === 'left' ? 370 : 630}`} vectorEffect='non-scaling-stroke' />
        </g>
        <g strokeWidth='1.4' vectorEffect='non-scaling-stroke' opacity='0.8'>
          <path d={`M${outer} ${HAIR} V${CHIN}`} vectorEffect='non-scaling-stroke' />
          <path
            d={`M${outer - 9} ${HAIR + 22} L${outer} ${HAIR} L${outer + 9} ${HAIR + 22} M${outer - 9} ${CHIN - 22} L${outer} ${CHIN} L${outer + 9} ${CHIN - 22}`}
            vectorEffect='non-scaling-stroke'
          />
        </g>
        <text
          x={outer - tick * 18}
          y={(HAIR + CHIN) / 2}
          textAnchor='middle'
          fontSize='30'
          fill='currentColor'
          stroke='none'
          fontFamily='var(--font-courier), monospace'
          transform={`rotate(-90 ${outer - tick * 18} ${(HAIR + CHIN) / 2})`}
        >
          1 H
        </text>
        <circle cx='500' cy={EYES} r='7' fill='currentColor' stroke='none' opacity='0.7' />
      </motion.svg>

      {/* The studio seal, stamped on the drawing */}
      {stamp && (
        <motion.div
          aria-hidden
          className='pointer-events-none absolute top-[-13%] left-[30%] w-[36%]'
          initial={reduce ? false : { opacity: 0, scale: 1.9, rotate: -34 }}
          animate={show ? { opacity: 0.92, scale: 1, rotate: -13 } : undefined}
          transition={{ delay: t(2.35), type: 'spring', stiffness: 520, damping: 22, opacity: { delay: t(2.35), duration: 0.12 } }}
        >
          <img src='/hero/stamp.webp' alt='' width={768} height={512} className='w-full' />
          {!reduce && (
            <motion.span
              className='absolute top-[48%] left-[36%] aspect-square w-[64%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#1b3a8c]'
              initial={{ opacity: 0, scale: 0.9 }}
              animate={show ? { opacity: [0, 0.5, 0], scale: [0.9, 1.5, 1.8] } : undefined}
              transition={{ delay: t(2.5), duration: 0.6, ease: 'easeOut' }}
            />
          )}
        </motion.div>
      )}
    </motion.div>
  )

  const caption = (
    <motion.figcaption
      className='text-center'
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={show ? { opacity: 1, y: 0 } : undefined}
      transition={{ delay: t(1.6), duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      <span className='font-display block text-[clamp(1.5rem,2.3vw,2.6rem)] leading-none font-black'>Fig. {partner.fig}</span>
      <span className='mt-1 block font-bold'>{partner.name}</span>
      <span className='text-muted block text-sm'>{partner.role}</span>
    </motion.figcaption>
  )

  if (reveal === 'tap') {
    return (
      <figure className={className}>
        <button
          type='button'
          onPointerUp={tapReveal}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              origin.current = { x: 50, y: 35 }
              setOpen(o => !o)
            }
          }}
          aria-pressed={open}
          aria-label={`${partner.name}: ${open ? 'show the sketch' : 'show the photo'}`}
          className='block w-full rounded-sm'
        >
          {figure}
        </button>
        <div className='-mt-[14%]'>{caption}</div>
      </figure>
    )
  }

  return (
    <figure className={className} aria-label={`${partner.name}, ${partner.role}`}>
      {figure}
      <div className='absolute inset-x-0 bottom-[3%]'>{caption}</div>
    </figure>
  )
}

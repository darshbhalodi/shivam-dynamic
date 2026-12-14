'use client'

import { motion, useReducedMotion, useScroll, useSpring, type Variants } from 'motion/react'
import { Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react'
import { soundStore, useSoundEnabled } from '@/lib/sound'

/* ------------------------------------------------------------------ magnetic */

/** Pulls its child a little towards the cursor while it is near (fine pointers only). */
export function Magnetic({ children, strength = 0.32, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const x = useSpring(0, { stiffness: 260, damping: 18, mass: 0.4 })
  const y = useSpring(0, { stiffness: 260, damping: 18, mass: 0.4 })

  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const move = (event: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      const dx = event.clientX - cx
      const dy = event.clientY - cy
      const reach = Math.max(r.width, r.height) * 0.9 + 40
      if (Math.hypot(dx, dy) < reach) {
        x.set(dx * strength)
        y.set(dy * strength)
      } else {
        x.set(0)
        y.set(0)
      }
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [strength, x, y])

  return (
    <motion.span ref={ref} style={{ x, y }} className={`inline-block ${className ?? ''}`}>
      {children}
    </motion.span>
  )
}

/* ------------------------------------------------------------- split reveal */

const word: Variants = {
  hidden: { opacity: 0, y: '0.45em', filter: 'blur(10px)' },
  shown: (i: number) => ({
    opacity: 1,
    y: '0em',
    filter: 'blur(0px)',
    transition: { delay: i * 0.07, duration: 0.8, ease: [0.16, 1, 0.3, 1] }
  })
}

/** A heading that arrives word by word: each word rises and comes into focus. */
export function SplitReveal({ text, as = 'h2', className }: { text: string; as?: ElementType; className?: string }) {
  const Tag = as
  const reduce = useReducedMotion()
  const words = text.split(' ')

  if (reduce) return <Tag className={className}>{text}</Tag>

  return (
    <Tag className={className} aria-label={text}>
      <motion.span initial='hidden' whileInView='shown' viewport={{ once: true, amount: 0.6 }} aria-hidden>
        {words.map((w, i) => (
          <motion.span key={i} custom={i} variants={word} className='inline-block will-change-transform'>
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        ))}
      </motion.span>
    </Tag>
  )
}

/* ------------------------------------------------------------------- doodles */

const DOODLES = {
  arrow: 'M6 40 C 30 12, 70 8, 104 22 M90 10 L106 23 L88 32',
  star: 'M40 6 L48 30 L74 30 L53 45 L61 70 L40 55 L19 70 L27 45 L6 30 L32 30 Z',
  circle: 'M70 12 C 30 4, 6 24, 10 44 C 14 66, 60 74, 92 60 C 120 46, 108 14, 62 10 C 44 9, 30 14, 22 20',
  squiggle: 'M4 30 C 14 6, 24 54, 36 30 S 58 6, 70 30 S 92 54, 104 30',
  underline: 'M4 18 C 40 8, 90 6, 150 12 M20 26 C 60 18, 110 18, 140 22',
  spark: 'M40 4 V22 M40 58 V76 M4 40 H22 M58 40 H76 M15 15 L27 27 M53 53 L65 65 M65 15 L53 27 M27 53 L15 65'
} as const

const VIEWBOX: Record<keyof typeof DOODLES, string> = {
  arrow: '0 0 112 48',
  star: '0 0 80 76',
  circle: '0 0 124 80',
  squiggle: '0 0 108 60',
  underline: '0 0 156 32',
  spark: '0 0 80 80'
}

/** A small hand-drawn mark in the margin that draws itself when it scrolls into view. */
export function Doodle({ kind, className, delay = 0 }: { kind: keyof typeof DOODLES; className?: string; delay?: number }) {
  return (
    <motion.svg aria-hidden viewBox={VIEWBOX[kind]} className={className} fill='none' initial='hidden' whileInView='shown' viewport={{ once: true, amount: 0.8 }}>
      <motion.path
        d={DOODLES[kind]}
        stroke='currentColor'
        strokeWidth='2.4'
        strokeLinecap='round'
        strokeLinejoin='round'
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          shown: { pathLength: 1, opacity: 1, transition: { delay, duration: 1.1, ease: [0.65, 0, 0.35, 1], opacity: { delay, duration: 0.01 } } }
        }}
      />
    </motion.svg>
  )
}

/* ---------------------------------------------------------------- torn edge */

const tear = (seed: number) => {
  const pts = ['0,100']
  let x = 0
  let s = seed
  const rand = () => (s = (s * 9301 + 49297) % 233280) / 233280
  pts.push(`0,${(30 + rand() * 40).toFixed(1)}`)
  while (x < 100) {
    x = Math.min(100, x + 0.8 + rand() * 2.2)
    pts.push(`${x.toFixed(2)},${(20 + rand() * 60).toFixed(1)}`)
  }
  pts.push('100,100')
  return pts.join(' ')
}

/** A ripped paper edge that hangs over the section above. */
export function TornEdge({ color, seed = 11, className = '' }: { color: string; seed?: number; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox='0 0 100 100'
      preserveAspectRatio='none'
      className={`pointer-events-none absolute inset-x-0 top-0 h-[clamp(20px,3.2vw,48px)] w-full -translate-y-[calc(100%-1px)] ${className}`}
    >
      <polygon points={tear(seed)} fill={color} />
    </svg>
  )
}

/* ------------------------------------------------------------ scroll progress */

/** Reading progress as a pencil line down the right edge of the window. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const length = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  return (
    <svg
      aria-hidden
      viewBox='0 0 8 1000'
      preserveAspectRatio='none'
      className='pointer-events-none fixed top-0 right-[5px] z-[80] h-dvh w-[8px] mix-blend-difference'
    >
      <motion.path
        d='M4 0 C 6 120, 2 260, 4 380 S 6 640, 3 780 S 4 940, 4 1000'
        stroke='#ffffff'
        strokeOpacity='0.75'
        strokeWidth='2'
        fill='none'
        vectorEffect='non-scaling-stroke'
        style={{ pathLength: length }}
      />
    </svg>
  )
}

/* -------------------------------------------------------------- sound toggle */

export function SoundToggle() {
  const on = useSoundEnabled()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!mounted) return null

  return (
    <button
      type='button'
      onClick={() => soundStore.set(!on)}
      aria-pressed={on}
      className='bg-paper/90 text-ink border-ink/20 fixed right-5 bottom-5 z-[85] flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs shadow-[0_6px_20px_-10px_rgb(0_0_0/0.45)] backdrop-blur-sm'
    >
      {on ? <Volume2 aria-hidden className='size-4' /> : <VolumeX aria-hidden className='size-4' />}
      Sound {on ? 'on' : 'off'}
    </button>
  )
}

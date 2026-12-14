'use client'

import { motion, type Variants } from 'motion/react'

/** Geometry shared with scripts/make-assets.mjs, so the animated seal and the image files are the same drawing. */
export const D_PATH = 'M172 150 H186 A106 106 0 0 1 186 362 H172 Z'
export const S_PATH = 'M341 179 A50 50 0 1 0 300 258 A50 50 0 1 1 259 337'
const RING_TEXT = 'SHIVAM DYNAMIC • ENGINEERED SINCE 2023 • '

const EASE = [0.65, 0, 0.35, 1] as const

// Each part is drawn at its own moment, in seconds from the start
const line = (delay: number, duration = 0.7): Variants => ({
  hidden: { pathLength: 0, opacity: 0 },
  shown: {
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { delay, duration, ease: EASE }, opacity: { delay, duration: 0.01 } }
  }
})

const fade = (delay: number, duration = 0.4): Variants => ({
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { delay, duration } }
})

type SealMarkProps = {
  /** Play the construction sequence, or show the finished seal. */
  play?: boolean
  ink?: string
  paper?: string
  accent?: string
  className?: string
  /** Accessible name; leave empty when the seal is decorative. */
  title?: string
}

export function SealMark({ play = false, ink = '#1f1b16', paper = '#f1ebe1', accent = '#ffae21', className, title }: SealMarkProps) {
  const chars = [...RING_TEXT]

  return (
    <motion.svg
      viewBox='0 0 512 512'
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      initial={play ? 'hidden' : 'shown'}
      animate='shown'
      fill='none'
      strokeLinecap='round'
      strokeLinejoin='round'
    >
      {/* Construction: guides first, as a draughtsman would */}
      <motion.line x1='80' y1='256' x2='432' y2='256' stroke={ink} strokeWidth='1' strokeOpacity='0.45' variants={line(0, 0.5)} />
      <motion.line x1='256' y1='80' x2='256' y2='432' stroke={ink} strokeWidth='1' strokeOpacity='0.45' variants={line(0.08, 0.5)} />
      <motion.circle cx='256' cy='256' r='140' stroke={ink} strokeWidth='1.2' strokeOpacity='0.6' strokeDasharray='4 7' variants={fade(0.3, 0.5)} />
      <motion.circle cx='256' cy='256' r='244' stroke={ink} strokeWidth='7' variants={line(0.25, 0.9)} style={{ rotate: -90 }} />
      <motion.circle cx='256' cy='256' r='232' stroke={ink} strokeWidth='1.5' variants={line(0.35, 0.9)} style={{ rotate: -90 }} />
      <motion.circle cx='256' cy='256' r='188' stroke={ink} strokeWidth='2.5' variants={line(0.45, 0.8)} style={{ rotate: -90 }} />

      <motion.g variants={fade(0.75, 0.3)}>
        {Array.from({ length: 60 }, (_, k) => {
          const a = (k * 6 * Math.PI) / 180
          // Rounded so server and browser print identical numbers (no hydration mismatch)
          const r = (v: number) => Math.round(v * 100) / 100
          return (
            <line
              key={k}
              x1={r(256 + 180 * Math.cos(a))}
              y1={r(256 + 180 * Math.sin(a))}
              x2={r(256 + 188 * Math.cos(a))}
              y2={r(256 + 188 * Math.sin(a))}
              stroke={ink}
              strokeWidth='1.5'
            />
          )
        })}
      </motion.g>

      {/* The marker swash, then the letters */}
      <motion.circle cx='252' cy='256' r='92' fill={accent} fillOpacity='0.55' stroke='none' variants={fade(0.95, 0.35)} />
      <motion.path d={D_PATH} stroke={ink} strokeWidth='22' variants={line(0.85, 0.6)} />
      <motion.path d={S_PATH} stroke={paper} strokeWidth='40' variants={line(1.1, 0.55)} />
      <motion.path d={S_PATH} stroke={ink} strokeWidth='22' variants={line(1.1, 0.55)} />
      <motion.circle cx='256' cy='256' r='4' fill={ink} stroke='none' variants={fade(0.2, 0.2)} />

      {/* Ring lettering, one character per angle, spun into place */}
      <motion.g
        fontFamily='var(--font-courier), Courier New, monospace'
        fontWeight='700'
        fontSize='28'
        fill={ink}
        stroke='none'
        textAnchor='middle'
        style={{ originX: '256px', originY: '256px' }}
        variants={{
          hidden: { opacity: 0, rotate: -40 },
          shown: { opacity: 1, rotate: 0, transition: { delay: 1.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
        }}
      >
        {chars.map((ch, k) =>
          ch === ' ' ? null : (
            <text key={k} x='256' y='56' transform={`rotate(${(k * 360) / chars.length} 256 256)`}>
              {ch}
            </text>
          )
        )}
      </motion.g>
    </motion.svg>
  )
}

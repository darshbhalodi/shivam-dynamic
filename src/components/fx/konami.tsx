'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { play } from '@/lib/sound'

const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
const SHAVING_COLORS = ['#c99a45', '#a27b54', '#e6c48f', '#4b433a', '#ffae21', '#cf5f4c']

/** Trigger the celebration from anywhere (the Lab terminal uses it too). */
export const celebrate = () => window.dispatchEvent(new Event('sd:celebrate'))

type Shaving = { id: number; x: number; y: number; r: number; size: number; color: string; delay: number; curl: number }

const makeShavings = (): Shaving[] =>
  Array.from({ length: 90 }, (_, id) => {
    const angle = Math.random() * Math.PI * 2
    const dist = 180 + Math.random() * 520
    return {
      id,
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist * 0.75 - 120,
      r: (Math.random() - 0.5) * 900,
      size: 10 + Math.random() * 18,
      color: SHAVING_COLORS[id % SHAVING_COLORS.length],
      delay: Math.random() * 0.12,
      curl: Math.random() > 0.5 ? 1 : -1
    }
  })

/**
 * The Konami code (↑ ↑ ↓ ↓ ← → ← → B A) bursts pencil shavings out of the middle of the screen
 * and slams the studio seal onto it.
 */
export function Konami() {
  const [burst, setBurst] = useState<{ key: number; shavings: Shaving[] } | null>(null)

  useEffect(() => {
    let index = 0
    const onKey = (event: KeyboardEvent) => {
      if ((event.target as Element | null)?.closest('input, textarea, select, [contenteditable="true"]')) return
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
      index = key === CODE[index] ? index + 1 : key === CODE[0] ? 1 : 0
      if (index === CODE.length) {
        index = 0
        celebrate()
      }
    }
    const go = () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      setBurst({ key: Date.now(), shavings: reduce ? [] : makeShavings() })
      play('scratch')
      window.setTimeout(() => play('thunk'), 380)
      window.setTimeout(() => setBurst(null), 2600)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('sd:celebrate', go)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('sd:celebrate', go)
    }
  }, [])

  return (
    <AnimatePresence>
      {burst && (
        <motion.div
          key={burst.key}
          aria-live='polite'
          className='pointer-events-none fixed inset-0 z-[96] flex items-center justify-center'
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
        >
          <span className='sr-only'>Secret found.</span>
          {burst.shavings.map(s => (
            <motion.svg
              key={s.id}
              viewBox='0 0 24 24'
              className='absolute'
              style={{ width: s.size, height: s.size }}
              initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
              animate={{ x: s.x, y: [0, s.y, s.y + 420], rotate: s.r, opacity: [1, 1, 0] }}
              transition={{ duration: 2.1, delay: s.delay, ease: [0.15, 0.7, 0.4, 1], times: [0, 0.45, 1] }}
            >
              {/* A curl of wood with a graphite tip */}
              <path d={s.curl > 0 ? 'M3 18 C 6 6, 18 4, 21 10 C 16 9, 10 12, 3 18 Z' : 'M21 18 C 18 6, 6 4, 3 10 C 8 9, 14 12, 21 18 Z'} fill={s.color} />
              <path d={s.curl > 0 ? 'M3 18 L 6 14' : 'M21 18 L 18 14'} stroke='#1f1b16' strokeWidth='2' strokeLinecap='round' />
            </motion.svg>
          ))}
          <motion.img
            src='/hero/stamp.webp'
            alt=''
            width={768}
            height={512}
            className='relative w-[min(70vw,560px)]'
            initial={{ scale: 3.2, opacity: 0, rotate: -40 }}
            animate={{ scale: 1, opacity: 0.95, rotate: -12 }}
            transition={{ delay: 0.32, type: 'spring', stiffness: 520, damping: 20, opacity: { delay: 0.32, duration: 0.1 } }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

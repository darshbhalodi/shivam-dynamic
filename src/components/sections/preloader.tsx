'use client'

import { setScrollLock } from '@/components/smooth-scroll'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { SealMark } from '@/components/seal-mark'

const SEEN_KEY = 'sd-construction-seen'
const RUN = 2.1 // seconds of drawing before the page tears away

// A torn paper edge: jagged, never regular
const TEAR = (() => {
  const pts: string[] = ['0,0']
  let x = 0
  let seed = 7
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  while (x < 100) {
    x = Math.min(100, x + 1.2 + rand() * 2.6)
    pts.push(`${x.toFixed(2)},${(6 + rand() * 30).toFixed(1)}`)
  }
  pts.push('100,0')
  return pts.join(' ')
})()

type Phase = 'cover' | 'draw' | 'leave' | 'gone'

/**
 * "Construction": the seal is drawn with compass and ruler while a counter runs to 100,
 * then the sheet tears off upward. Once per session; any key or click skips it.
 * `onReveal(played)` fires as the sheet lifts, so the hero can start its own entrance on cue.
 */
export function Preloader({ onReveal }: { onReveal: (played: boolean) => void }) {
  const [phase, setPhase] = useState<Phase>('cover')
  const count = useMotionValue(0)
  const label = useTransform(count, v => String(Math.round(v)).padStart(3, '0'))
  const revealed = useRef(false)

  const reveal = (played: boolean) => {
    if (revealed.current) return
    revealed.current = true
    onReveal(played)
  }

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const seen = sessionStorage.getItem(SEEN_KEY) === '1'

    if (reduce || seen) {
      setScrollLock('preloader', false)
      setPhase('gone')
      reveal(false)
      return
    }

    sessionStorage.setItem(SEEN_KEY, '1')
    setPhase('draw')
    setScrollLock('preloader', true)

    const counter = animate(count, 100, { duration: RUN, ease: [0.45, 0, 0.2, 1] })
    const timer = window.setTimeout(() => setPhase('leave'), RUN * 1000 + 120)

    const skip = () => setPhase('leave')
    window.addEventListener('keydown', skip, { once: true })
    window.addEventListener('pointerdown', skip, { once: true })

    return () => {
      setScrollLock('preloader', false)
      counter.stop()
      clearTimeout(timer)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (phase !== 'leave') return
    setScrollLock('preloader', false)
    reveal(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  if (phase === 'gone') return null

  return (
    <motion.div
      role='presentation'
      className='fixed inset-x-0 top-0 z-[100] h-dvh'
      initial={false}
      animate={phase === 'leave' ? { y: 'calc(-100% - 60px)', rotate: -1.5 } : { y: 0, rotate: 0 }}
      transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => phase === 'leave' && setPhase('gone')}
      style={{ transformOrigin: '20% 100%' }}
    >
      <div className='bg-paper relative flex h-full flex-col items-center justify-center overflow-hidden'>
        <div aria-hidden className='ruled absolute inset-0 opacity-60' />

        <div className='relative w-[min(62vw,340px)]'>
          {phase !== 'cover' && <SealMark play className='w-full' />}
        </div>

        <div className='font-display text-ink absolute bottom-6 left-6 text-[clamp(4rem,14vw,11rem)] leading-[0.8] font-black tabular-nums sm:bottom-8 sm:left-10'>
          <motion.span>{label}</motion.span>
        </div>

        <p className='text-muted absolute right-6 bottom-8 max-w-[16rem] text-right text-sm sm:right-10 sm:bottom-10'>
          Drawing the plans. Press any key to skip.
        </p>
      </div>

      {/* The torn edge travels with the sheet */}
      <svg aria-hidden viewBox='0 0 100 40' preserveAspectRatio='none' className='absolute top-full left-0 h-[60px] w-full'>
        <polygon points={TEAR} fill='#f1ebe1' />
      </svg>
    </motion.div>
  )
}

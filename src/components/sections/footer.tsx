'use client'

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'
import { SealMark } from '@/components/seal-mark'

const WORDMARK = 'SHIVAM DYNAMIC'
const LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Services', href: '#services' },
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Lab', href: '#lab' },
  { label: 'Contact', href: '#contact' }
]

function Letter({ ch, index, total, progress }: { ch: string; index: number; total: number; progress: MotionValue<number> }) {
  const start = (index / total) * 0.55
  const y = useTransform(progress, [start, start + 0.4], ['105%', '0%'])
  const rotate = useTransform(progress, [start, start + 0.4], [12, 0])
  return (
    <span className='inline-block overflow-hidden leading-[0.78]'>
      <motion.span className='inline-block' style={{ y, rotate, transformOrigin: '0% 100%' }}>
        {ch}
      </motion.span>
    </span>
  )
}

/** Sign-off: the seal, links, and the studio's name filling the full width, letter by letter. */
export function Footer() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const progress = useTransform(scrollYProgress, v => (reduce ? 1 : v))
  const letters = [...WORDMARK]

  return (
    <footer ref={ref} data-sb-theme='ink' className='text-paper relative overflow-hidden bg-[#1f1b16] pt-20'>
      <div className='mx-auto grid max-w-[1500px] gap-12 px-5 sm:px-10 md:grid-cols-[auto_1fr_auto] md:items-start lg:px-[clamp(48px,5.9vw,112px)]'>
        <SealMark ink='#f1ebe1' paper='#1f1b16' className='w-28 sm:w-32' title='Shivam Dynamic seal' />
        <nav aria-label='Footer'>
          <ul className='grid grid-cols-2 gap-x-10 gap-y-3 sm:grid-cols-3'>
            {LINKS.map(link => (
              <li key={link.href}>
                <a href={link.href} className='hover:text-marker underline-offset-4 hover:underline'>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className='text-paper/70 max-w-[30ch] text-sm leading-relaxed md:text-right'>
          Graphics, websites, apps and software, designed and built by two engineers.
        </p>
      </div>

      <p
        aria-label={WORDMARK}
        className='font-display mt-20 flex w-full justify-between pl-[1vw] pr-[max(1vw,30px)] text-[12vw] leading-[0.78] font-black whitespace-nowrap select-none'
      >
        {letters.map((ch, i) =>
          ch === ' ' ? (
            <span key={i} aria-hidden className='w-[2.5vw] shrink-0' />
          ) : (
            <span key={i} aria-hidden>
              <Letter ch={ch} index={i} total={letters.length} progress={progress} />
            </span>
          )
        )}
      </p>

      <div className='text-paper/60 mx-auto flex max-w-[1500px] flex-wrap gap-x-10 gap-y-2 px-5 py-6 pb-20 text-xs sm:px-10 sm:pb-6 lg:px-[clamp(48px,5.9vw,112px)]'>
        <p>© 2026 Shivam Dynamic. Engineered since 2023.</p>
        <p>Psst: ↑ ↑ ↓ ↓ ← → ← → B A</p>
      </div>
    </footer>
  )
}

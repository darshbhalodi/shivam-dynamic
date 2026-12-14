'use client'

import { motion, useInView, useReducedMotion } from 'motion/react'
import { useRef } from 'react'
import { Doodle, TornEdge } from '@/components/fx/effects'

type Stat = { digits?: string; prefix?: string; suffix?: string; infinity?: boolean; label: string }

const STATS: Stat[] = [
  { digits: '3', suffix: '+', label: 'years building since 2023' },
  { digits: '2', label: 'engineers, no middlemen' },
  { infinity: true, label: 'ideas in the notebook' },
  { digits: '100', suffix: '%', label: 'designed and built in-house' }
]

// Rough pen loops, a different one around each number
const LOOPS = [
  'M120 18 C 60 6, 12 30, 14 62 C 16 98, 92 116, 160 104 C 222 92, 236 44, 188 22 C 160 10, 118 8, 84 16',
  'M100 14 C 40 14, 8 44, 18 74 C 30 108, 120 118, 182 98 C 236 80, 226 30, 170 16 C 140 8, 100 10, 70 20',
  'M140 20 C 70 2, 6 34, 16 70 C 26 104, 110 120, 178 102 C 232 88, 232 36, 176 18 C 150 10, 110 12, 86 20',
  'M110 12 C 50 12, 4 40, 14 72 C 24 106, 116 120, 186 100 C 238 84, 230 30, 172 14 C 146 8, 106 10, 74 18'
]

/** One odometer wheel: spins through the numbers twice and stops on its digit. */
function Wheel({ digit, delay, run }: { digit: number; delay: number; run: boolean }) {
  const reduce = useReducedMotion()
  const stops = 20 + digit
  return (
    <span className='relative inline-block h-[1em] overflow-hidden align-top leading-none'>
      <motion.span
        className='flex flex-col'
        initial={{ y: '0em' }}
        animate={run ? { y: `-${stops}em` } : undefined}
        transition={reduce ? { duration: 0 } : { delay, duration: 1.9, ease: [0.12, 0.9, 0.2, 1] }}
      >
        {Array.from({ length: 30 }, (_, k) => (
          <span key={k} className='block h-[1em]'>
            {k % 10}
          </span>
        ))}
      </motion.span>
    </span>
  )
}

function StatItem({ stat, index }: { stat: Stat; index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const run = useInView(ref, { once: true, amount: 0.6 })
  const value = stat.infinity ? 'infinite' : `${stat.digits}${stat.suffix ?? ''}`

  return (
    <div ref={ref} className='relative flex flex-col items-center text-center'>
      <div className='relative px-6 py-3'>
        <p className='font-display text-ink relative text-[clamp(4.2rem,10vw,9.5rem)] leading-none font-black tabular-nums' aria-label={value}>
          <span aria-hidden className='inline-flex'>
            {stat.infinity ? (
              <svg viewBox='0 0 120 60' className='h-[0.8em] w-[1.6em] translate-y-[0.1em]'>
                <motion.path
                  d='M60 30 C 45 6, 10 6, 10 30 C 10 54, 45 54, 60 30 C 75 6, 110 6, 110 30 C 110 54, 75 54, 60 30 Z'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='11'
                  strokeLinecap='round'
                  initial={{ pathLength: 0 }}
                  animate={run ? { pathLength: 1 } : undefined}
                  transition={{ delay: 0.15 * index, duration: 1.8, ease: [0.65, 0, 0.35, 1] }}
                />
              </svg>
            ) : (
              [...(stat.digits ?? '')].map((d, k) => <Wheel key={k} digit={Number(d)} delay={0.15 * index + k * 0.12} run={run} />)
            )}
            {stat.suffix && <span className='text-label'>{stat.suffix}</span>}
          </span>
        </p>
        {/* The pen circle, drawn once the number has landed */}
        <svg aria-hidden viewBox='0 0 250 124' preserveAspectRatio='none' className='text-blueprint pointer-events-none absolute inset-[-6%] h-[112%] w-[112%] overflow-visible'>
          <motion.path
            d={LOOPS[index % LOOPS.length]}
            fill='none'
            stroke='currentColor'
            strokeWidth='2.6'
            strokeLinecap='round'
            vectorEffect='non-scaling-stroke'
            initial={{ pathLength: 0, opacity: 0 }}
            animate={run ? { pathLength: 1, opacity: 0.85 } : undefined}
            transition={{ delay: 1.3 + 0.15 * index, duration: 0.9, ease: [0.65, 0, 0.35, 1], opacity: { delay: 1.3 + 0.15 * index, duration: 0.01 } }}
          />
        </svg>
      </div>
      <p className='text-muted mt-2 max-w-[16ch] text-[0.95rem] leading-snug'>{stat.label}</p>
    </div>
  )
}

/** The studio in four numbers, rolling like an odometer, each ringed in pen. */
export function Stats() {
  return (
    <section data-sb-theme='paper' aria-label='Shivam Dynamic in numbers' className='bg-paper relative overflow-x-clip py-24 sm:py-28'>
      <TornEdge color='#f1ebe1' seed={23} />
      <div className='relative mx-auto grid max-w-[1400px] grid-cols-2 gap-x-6 gap-y-14 px-5 sm:px-10 lg:grid-cols-4'>
        {STATS.map((stat, index) => (
          <StatItem key={stat.label} stat={stat} index={index} />
        ))}
      </div>
      <Doodle kind='spark' className='text-marker absolute top-10 right-[8%] hidden w-12 sm:block' delay={0.3} />
      <Doodle kind='squiggle' className='text-label absolute bottom-8 left-[6%] hidden w-24 sm:block' delay={0.6} />
    </section>
  )
}

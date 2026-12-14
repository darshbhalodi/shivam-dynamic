'use client'

import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { SplitReveal } from '@/components/fx/effects'

const STEPS = [
  { title: 'Discuss', text: 'We listen first: your business, your customers, your budget. You leave the call with a clear plan and a quote.' },
  { title: 'Design', text: 'Sketches, then wireframes, then finished screens and brand assets. You approve each stage before we build.' },
  { title: 'Build', text: 'Clean, fast code for websites, apps and software, with progress you can see as it happens.' },
  { title: 'Launch', text: 'Domain, hosting, app stores and search setup. We take it live and test it on real devices.' },
  { title: 'Support', text: 'Fixes, updates and new features after launch. We stay one WhatsApp message away.' }
]

const STEP_ICONS = [
  // speech bubbles
  'M8 10 H40 V30 H22 L14 38 V30 H8 Z M28 34 V42 H46 L54 50 V42 H58 V22 H44',
  // pencil and ruler
  'M10 52 L42 20 L50 28 L18 60 L8 62 Z M38 24 L46 32 M6 8 H58 M14 8 V14 M24 8 V12 M34 8 V14 M44 8 V12 M54 8 V14',
  // code brackets
  'M22 16 L8 32 L22 48 M42 16 L56 32 L42 48 M36 12 L28 52',
  // rocket
  'M32 6 C 44 16, 46 34, 40 46 H24 C 18 34, 20 16, 32 6 Z M32 24 a4 4 0 1 0 0.1 0 M24 46 L16 56 V44 M40 46 L48 56 V44 M28 52 L32 60 L36 52',
  // wrench
  'M44 8 a12 12 0 0 0 -12 16 L10 46 a5 5 0 0 0 8 8 L40 32 a12 12 0 0 0 16 -12 L50 26 L44 20 Z'
]

// The trace's geometry: 5 nodes along a 5000×400 board, alternating up and down like a circuit
const NODE_Y = [150, 260, 150, 260, 150]
const nodeX = (i: number) => 500 + i * 1000
const TRACE = (() => {
  let d = `M0 ${NODE_Y[0]}`
  for (let i = 0; i < 5; i++) {
    const x = nodeX(i)
    const y = NODE_Y[i]
    d += ` H${x}`
    if (i < 4) {
      const ny = NODE_Y[i + 1]
      d += ` H${x + 380} L${x + 380 + Math.abs(ny - y)} ${ny}`
    }
  }
  return d + ' H5000'
})()

function StepIcon({ index, lit }: { index: number; lit: boolean }) {
  return (
    <svg viewBox='0 0 64 64' aria-hidden className={`size-12 transition-colors duration-500 ${lit ? 'text-ink' : 'text-muted/50'}`} fill='none'>
      <path d={STEP_ICONS[index]} stroke='currentColor' strokeWidth='2.6' strokeLinecap='round' strokeLinejoin='round' />
    </svg>
  )
}

function StepCard({ index, lit }: { index: number; lit: boolean }) {
  const step = STEPS[index]
  return (
    <div className='flex items-start gap-5'>
      <StepIcon index={index} lit={lit} />
      <div>
        <p className='text-label text-sm'>Step {index + 1} of 5</p>
        <h3 className='font-display mt-1 text-[clamp(2.6rem,4.6vw,4.4rem)] leading-[0.9] font-black'>
          <span className='relative isolate inline-block'>
            <span
              aria-hidden
              className='bg-marker absolute inset-x-[-0.1em] top-[0.45em] bottom-[0.05em] -z-10 origin-left transition-transform duration-700 ease-out'
              style={{ transform: `scaleX(${lit ? 1 : 0})` }}
            />
            {step.title}
          </span>
        </h3>
        <p className='text-muted mt-3 max-w-[34ch] text-[0.98rem] leading-[1.75]'>{step.text}</p>
      </div>
    </div>
  )
}

/** Desktop: the page pins and the steps slide past sideways while a circuit trace draws through them. */
function PinnedTrack() {
  const ref = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [distance, setDistance] = useState(0)
  const [reached, setReached] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  useEffect(() => {
    const measure = () => {
      const track = trackRef.current
      if (track) setDistance(Math.max(0, track.scrollWidth - window.innerWidth))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const x = useTransform(scrollYProgress, [0, 1], [0, -distance])
  // The pen tip stays ahead of the middle of the screen, so a step lights as it slides into view
  const draw: MotionValue<number> = useTransform(scrollYProgress, [0, 1], [0.12, 1])

  useMotionValueEvent(draw, 'change', value => {
    const count = [0, 1, 2, 3, 4].filter(i => value >= (nodeX(i) - 120) / 5000).length
    setReached(count)
  })

  return (
    <section ref={ref} data-sb-theme='paper' data-sb-label='Process' aria-labelledby='process-title' className='bg-paper relative h-[420vh]'>
      <div className='sticky top-0 flex h-dvh flex-col overflow-hidden'>
        <div className='mx-auto w-full max-w-[1500px] px-[clamp(48px,5.9vw,112px)] pt-[12vh]'>
          <p className='text-label text-sm'>How a project runs</p>
          <SplitReveal text='From first call to launch day.' className='font-display mt-2 text-[clamp(2.6rem,5vw,5.2rem)] leading-[0.9] font-black' />
          <h2 id='process-title' className='sr-only'>
            Our process
          </h2>
        </div>

        <motion.div ref={trackRef} style={{ x }} className='relative my-auto w-[350vw] shrink-0 pb-[4vh]'>
          {/* Circuit trace */}
          <svg aria-hidden viewBox='0 0 5000 400' preserveAspectRatio='none' className='h-[180px] w-full'>
            <path d={TRACE} fill='none' stroke='#cbc1b2' strokeWidth='2' strokeDasharray='6 10' vectorEffect='non-scaling-stroke' />
            <motion.path d={TRACE} fill='none' stroke='#1f1b16' strokeWidth='3' vectorEffect='non-scaling-stroke' style={{ pathLength: draw }} />
          </svg>
          {/* Nodes, as solder pads */}
          {STEPS.map((step, i) => (
            <span
              key={step.title}
              aria-hidden
              className={`absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] transition-colors duration-500 ${
                i < reached ? 'border-ink bg-marker' : 'border-[#cbc1b2] bg-paper'
              }`}
              style={{ left: `${(nodeX(i) / 5000) * 100}%`, top: `${(NODE_Y[i] / 400) * 180}px` }}
            />
          ))}
          <ol className='relative mt-6 flex'>
            {STEPS.map((step, i) => (
              <li key={step.title} className='w-[70vw] shrink-0 pr-8' style={{ paddingLeft: 'calc(35vw - 24px)' }}>
                <StepCard index={i} lit={i < reached} />
              </li>
            ))}
          </ol>
        </motion.div>
      </div>
    </section>
  )
}

/** Phones, tablets and reduced motion: the same steps stacked, the trace running down the side. */
function StackedSteps() {
  const ref = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const [reached, setReached] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', v => setReached(Math.ceil(v * 5 + 0.15)))

  return (
    <section data-sb-theme='paper' data-sb-label='Process' aria-labelledby='process-title-m' className='bg-paper relative px-5 py-24 sm:px-10'>
      <p className='text-label text-sm'>How a project runs</p>
      <h2 id='process-title-m' className='font-display mt-2 text-[clamp(2.6rem,9vw,4.4rem)] leading-[0.9] font-black'>
        From first call to launch day.
      </h2>
      <ol ref={ref} className='relative mt-14 space-y-14 pl-12'>
        <svg aria-hidden className='absolute top-2 bottom-2 left-[11px] h-[calc(100%-16px)] w-1' preserveAspectRatio='none' viewBox='0 0 4 100'>
          <path d='M2 0 V100' stroke='#cbc1b2' strokeWidth='2' strokeDasharray='3 4' vectorEffect='non-scaling-stroke' />
          <motion.path d='M2 0 V100' stroke='#1f1b16' strokeWidth='3' vectorEffect='non-scaling-stroke' style={{ pathLength: scrollYProgress }} />
        </svg>
        {STEPS.map((step, i) => (
          <li key={step.title} className='relative'>
            <span
              aria-hidden
              className={`absolute top-1 -left-12 size-6 rounded-full border-[3px] transition-colors duration-500 ${
                i < reached ? 'border-ink bg-marker' : 'border-[#cbc1b2] bg-paper'
              }`}
            />
            <StepCard index={i} lit={i < reached} />
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Process() {
  const reduce = useReducedMotion()
  const [wide, setWide] = useState<boolean | null>(null)

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    const update = () => setWide(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return wide && !reduce ? <PinnedTrack /> : <StackedSteps />
}

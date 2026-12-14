'use client'

import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Doodle, SplitReveal } from '@/components/fx/effects'

type Kind = 'web' | 'app' | 'dashboard' | 'brand'

type Project = { title: string; kind: Kind; type: string; accent: string; soft: string }

// Concepts on the drawing board. Real case studies replace these as they are written up.
const PROJECTS: Project[] = [
  { title: 'Café brand identity', kind: 'brand', type: 'Branding', accent: '#cf5f4c', soft: '#f6d9cf' },
  { title: 'Clinic booking website', kind: 'web', type: 'Website', accent: '#2f7d6d', soft: '#d3ebe4' },
  { title: 'Food delivery app', kind: 'app', type: 'Mobile app', accent: '#e8941a', soft: '#fbe6c4' },
  { title: 'Inventory dashboard', kind: 'dashboard', type: 'Custom software', accent: '#1b3a8c', soft: '#d6e0f7' },
  { title: 'Coaching institute website', kind: 'web', type: 'Website', accent: '#7a4fd0', soft: '#e6dcfa' },
  { title: 'Fitness tracker app', kind: 'app', type: 'Mobile app', accent: '#5a9a4e', soft: '#dcefd6' }
]

const CHALK = '#eef2ff'

/** One mock screen in two states: a chalk wireframe on blueprint, or the finished design in colour. */
function Mock({ project, final }: { project: Project; final: boolean }) {
  const line = final ? '#1f1b16' : CHALK
  const sw = final ? 0 : 1.6
  const fill = (color: string) => (final ? color : 'none')
  const stroke = { stroke: final ? 'none' : CHALK, strokeWidth: sw }
  const text = (x: number, y: number, w: number, color = '#1f1b16', h = 7) => (
    <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={final ? color : 'none'} stroke={final ? 'none' : CHALK} strokeWidth={1.2} opacity={final ? 0.85 : 0.9} />
  )
  const { accent, soft } = project

  if (project.kind === 'web') {
    return (
      <svg viewBox='0 0 400 300' className='h-full w-full' aria-hidden>
        <rect x='20' y='20' width='360' height='260' rx='10' fill={fill('#ffffff')} stroke={line} strokeWidth={final ? 0 : 1.8} />
        <rect x='20' y='20' width='360' height='26' rx='10' fill={fill('#efe9df')} {...stroke} />
        {[40, 54, 68].map(cx => (
          <circle key={cx} cx={cx} cy='33' r='4' fill={fill('#cbc1b2')} {...stroke} />
        ))}
        {text(40, 62, 60, accent, 9)}
        {text(250, 63, 26, '#4b433a')}
        {text(286, 63, 26, '#4b433a')}
        {text(322, 63, 34, accent)}
        <rect x='40' y='86' width='320' height='104' rx='8' fill={fill(soft)} {...stroke} />
        {text(58, 108, 150, '#1f1b16', 12)}
        {text(58, 128, 110, '#1f1b16', 12)}
        {text(58, 150, 130, '#4b433a', 6)}
        <rect x='58' y='164' width='70' height='16' rx='8' fill={fill(accent)} {...stroke} />
        <circle cx='296' cy='138' r='38' fill={fill(accent)} opacity={final ? 0.85 : 1} {...stroke} />
        {[0, 1, 2].map(k => (
          <g key={k}>
            <rect x={40 + k * 110} y='204' width='100' height='60' rx='6' fill={fill('#f6f2ea')} {...stroke} />
            <rect x={50 + k * 110} y='214' width='26' height='26' rx='5' fill={fill(soft)} {...stroke} />
            {text(50 + k * 110, 248, 70, '#4b433a', 5)}
          </g>
        ))}
      </svg>
    )
  }

  if (project.kind === 'app') {
    return (
      <svg viewBox='0 0 400 300' className='h-full w-full' aria-hidden>
        {[0, 1].map(k => (
          <g key={k} transform={`translate(${70 + k * 140} ${k ? 34 : 14}) rotate(${k ? 4 : -4} 60 130)`}>
            <rect width='120' height='250' rx='20' fill={fill('#1f1b16')} stroke={line} strokeWidth={final ? 0 : 1.8} />
            <rect x='7' y='8' width='106' height='234' rx='15' fill={fill(k ? '#ffffff' : soft)} {...stroke} />
            <rect x='44' y='14' width='32' height='7' rx='3.5' fill={fill('#1f1b16')} {...stroke} />
            {k === 0 ? (
              <>
                {text(18, 36, 60, '#1f1b16', 9)}
                <rect x='18' y='54' width='84' height='60' rx='10' fill={fill(accent)} {...stroke} />
                {text(28, 70, 46, '#ffffff', 8)}
                {text(28, 86, 30, '#ffffff', 6)}
                {[0, 1, 2].map(r => (
                  <g key={r}>
                    <rect x='18' y={126 + r * 34} width='24' height='24' rx='7' fill={fill('#ffffff')} {...stroke} />
                    {text(50, 130 + r * 34, 50, '#1f1b16', 6)}
                    {text(50, 142 + r * 34, 34, '#4b433a', 5)}
                  </g>
                ))}
              </>
            ) : (
              <>
                <circle cx='60' cy='86' r='42' fill='none' stroke={final ? soft : CHALK} strokeWidth={final ? 12 : 1.6} />
                <path d='M60 44 A42 42 0 1 1 22 104' fill='none' stroke={final ? accent : CHALK} strokeWidth={final ? 12 : 1.6} strokeLinecap='round' />
                {text(40, 80, 40, '#1f1b16', 10)}
                {text(46, 96, 28, '#4b433a', 5)}
                {[0, 1, 2, 3].map(b => (
                  <rect key={b} x={20 + b * 22} y={200 - [30, 48, 22, 40][b]} width='14' height={[30, 48, 22, 40][b]} rx='3' fill={fill(b === 1 ? accent : soft)} {...stroke} />
                ))}
              </>
            )}
            <rect x='18' y='214' width='84' height='18' rx='9' fill={fill(k ? accent : '#1f1b16')} {...stroke} />
          </g>
        ))}
      </svg>
    )
  }

  if (project.kind === 'dashboard') {
    const bars = [40, 62, 48, 80, 66, 96, 74]
    return (
      <svg viewBox='0 0 400 300' className='h-full w-full' aria-hidden>
        <rect x='16' y='20' width='368' height='260' rx='10' fill={fill('#ffffff')} stroke={line} strokeWidth={final ? 0 : 1.8} />
        <rect x='16' y='20' width='70' height='260' rx='10' fill={fill('#1f1b16')} {...stroke} />
        {[0, 1, 2, 3, 4].map(r => <g key={r}>{text(30, 50 + r * 24, 40, r === 1 ? accent : '#efe9df', 6)}</g>)}
        {[0, 1, 2].map(k => (
          <g key={k}>
            <rect x={100 + k * 94} y='36' width='84' height='52' rx='6' fill={fill(k === 0 ? soft : '#f6f2ea')} {...stroke} />
            {text(110 + k * 94, 48, 34, '#4b433a', 5)}
            {text(110 + k * 94, 62, 50, k === 0 ? accent : '#1f1b16', 11)}
          </g>
        ))}
        <rect x='100' y='102' width='176' height='160' rx='6' fill={fill('#f6f2ea')} {...stroke} />
        {bars.map((h, k) => (
          <rect key={k} x={114 + k * 22} y={248 - h} width='13' height={h} rx='3' fill={fill(k === 5 ? accent : soft)} {...stroke} />
        ))}
        <rect x='288' y='102' width='84' height='160' rx='6' fill={fill('#f6f2ea')} {...stroke} />
        <circle cx='330' cy='150' r='28' fill='none' stroke={final ? soft : CHALK} strokeWidth={final ? 10 : 1.6} />
        <path d='M330 122 A28 28 0 0 1 356 162' fill='none' stroke={final ? accent : CHALK} strokeWidth={final ? 10 : 1.6} />
        {[0, 1, 2].map(r => <g key={r}>{text(300, 196 + r * 18, 58 - r * 10, '#4b433a', 5)}</g>)}
      </svg>
    )
  }

  // brand
  return (
    <svg viewBox='0 0 400 300' className='h-full w-full' aria-hidden>
      <rect x='20' y='20' width='360' height='260' rx='8' fill={fill('#fbf8f2')} stroke={line} strokeWidth={final ? 0 : 1.8} />
      <circle cx='130' cy='130' r='70' fill={fill(accent)} {...stroke} />
      {!final && <circle cx='130' cy='130' r='92' fill='none' stroke={CHALK} strokeWidth='1' strokeDasharray='4 6' />}
      {!final && <path d='M30 130 H230 M130 30 V230' stroke={CHALK} strokeWidth='0.8' opacity='0.6' />}
      <path d='M104 160 V112 C 104 96, 132 92, 140 104 C 148 92, 172 96, 168 116 C 164 136, 140 150, 136 160 Z' fill={fill('#fbf8f2')} stroke={final ? 'none' : CHALK} strokeWidth={1.6} />
      <path d='M118 92 C 114 80, 124 74, 122 62 M136 92 C 132 80, 142 74, 140 62' fill='none' stroke={final ? '#fbf8f2' : CHALK} strokeWidth='3' strokeLinecap='round' />
      {text(70, 228, 120, '#1f1b16', 12)}
      {[accent, soft, '#1f1b16', '#efdfbf'].map((c, k) => (
        <rect key={k} x={250 + (k % 2) * 58} y={50 + Math.floor(k / 2) * 58} width='48' height='48' rx='6' fill={fill(c)} {...stroke} />
      ))}
      <text x='250' y='200' fontSize='34' fontWeight='900' fill={final ? '#1f1b16' : 'none'} stroke={final ? 'none' : CHALK} strokeWidth='1' fontFamily='var(--font-shoulders), sans-serif'>
        Aa Bb
      </text>
      {text(250, 222, 100, '#4b433a', 6)}
      {text(250, 236, 76, '#4b433a', 6)}
    </svg>
  )
}

/** A drawing sheet that flips over: blueprint on the front, the finished thing on the back. */
function Sheet({ project, index, dragging }: { project: Project; index: number; dragging: React.RefObject<boolean> }) {
  const reduce = useReducedMotion()
  const [flipped, setFlipped] = useState(false)

  return (
    <motion.article
      aria-label={`${project.title}, ${project.type}, coming soon`}
      data-cursor-label='View'
      onPointerEnter={event => event.pointerType === 'mouse' && setFlipped(true)}
      onPointerLeave={event => event.pointerType === 'mouse' && setFlipped(false)}
      onClick={() => !dragging.current && setFlipped(f => !f)}
      className='w-[min(84vw,440px)] shrink-0 snap-center [perspective:1400px]'
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 17 }}
        className='relative aspect-[4/3.6] [transform-style:preserve-3d]'
      >
        {/* Front: the blueprint */}
        <div className='bg-blueprint bp-grid absolute inset-0 flex flex-col overflow-hidden rounded-[3px] border border-[#eef2ff]/30 p-4 [backface-visibility:hidden]'>
          <div className='flex-1'>
            <Mock project={project} final={false} />
          </div>
          <dl className='text-chalk grid grid-cols-[1fr_auto] border border-[#eef2ff]/60 text-[11px] leading-tight'>
            <div className='border-r border-[#eef2ff]/40 px-2 py-1.5'>
              <dt className='opacity-70'>Drawing</dt>
              <dd className='font-bold'>{project.title}</dd>
            </div>
            <div className='px-2 py-1.5'>
              <dt className='opacity-70'>Sheet</dt>
              <dd>W-{String(index + 1).padStart(2, '0')}</dd>
            </div>
          </dl>
        </div>

        {/* Back: built */}
        <div
          className='absolute inset-0 flex flex-col overflow-hidden rounded-[3px] p-4 [backface-visibility:hidden] [transform:rotateY(180deg)]'
          style={{ backgroundColor: project.soft }}
        >
          <div className='flex-1'>
            <Mock project={project} final />
          </div>
          <div className='flex items-end justify-between gap-3'>
            <div>
              <p className='text-xs' style={{ color: project.accent }}>
                {project.type}
              </p>
              <p className='text-ink font-bold'>{project.title}</p>
            </div>
            <span className='border-ink text-ink rotate-[-6deg] rounded-[3px] border-2 px-2 py-0.5 text-xs font-bold'>Coming soon</span>
          </div>
        </div>
      </motion.div>
    </motion.article>
  )
}

export function Work() {
  const viewport = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const [canDrag, setCanDrag] = useState(false)
  const [limit, setLimit] = useState(0)

  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)')
    const measure = () => {
      setCanDrag(query.matches)
      if (viewport.current && strip.current) setLimit(Math.max(0, strip.current.scrollWidth - viewport.current.clientWidth))
    }
    measure()
    query.addEventListener('change', measure)
    window.addEventListener('resize', measure)
    return () => {
      query.removeEventListener('change', measure)
      window.removeEventListener('resize', measure)
    }
  }, [])

  return (
    <section id='work' data-sb-theme='blueprint' data-sb-label='Work' aria-labelledby='work-title' className='bg-blueprint-deep text-chalk relative overflow-hidden py-24 sm:py-32'>
      <div aria-hidden className='bp-grid pointer-events-none absolute inset-0 opacity-60' />
      <div className='relative mx-auto max-w-[1500px] px-5 sm:px-10 lg:px-[clamp(48px,5.9vw,112px)]'>
        <div className='grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end'>
          <div>
            <p className='text-marker text-sm'>Work</p>
            <SplitReveal text='On the drawing board.' className='font-display mt-2 text-[clamp(3rem,8vw,8rem)] leading-[0.85] font-black' />
            <h2 id='work-title' className='sr-only'>
              Work
            </h2>
          </div>
          <p className='text-chalk/80 max-w-[44ch] text-[1.02rem] leading-[1.8] lg:pb-3'>
            The kinds of projects we take on, drawn up as concept sheets while the case studies are written. Hover a sheet, or tap it,
            to see it built.
          </p>
        </div>
      </div>

      <div
        ref={viewport}
        data-cursor-label={canDrag ? 'Drag' : undefined}
        data-lenis-prevent-touch
        className={`sd-thin-scroll sd-thin-scroll--chalk relative mt-16 ${canDrag ? 'overflow-visible' : 'snap-x snap-mandatory overflow-x-auto'} pb-6`}
      >
        <motion.div
          ref={strip}
          drag={canDrag ? 'x' : false}
          dragConstraints={{ left: -limit, right: 0 }}
          dragElastic={0.12}
          onDragStart={() => (dragging.current = true)}
          onDragEnd={() => window.setTimeout(() => (dragging.current = false), 60)}
          className='flex w-max gap-6 px-5 sm:gap-8 sm:px-10 lg:px-[clamp(48px,5.9vw,112px)]'
        >
          {PROJECTS.map((project, index) => (
            <Sheet key={project.title} project={project} index={index} dragging={dragging} />
          ))}
        </motion.div>
      </div>
      <div className='text-chalk/60 relative mx-auto mt-6 flex max-w-[1500px] items-center gap-3 px-5 text-sm sm:px-10 lg:px-[clamp(48px,5.9vw,112px)]'>
        <Doodle kind='arrow' className='text-marker w-14' />
        {canDrag ? 'Drag the sheets sideways.' : 'Swipe for more sheets.'}
      </div>
    </section>
  )
}

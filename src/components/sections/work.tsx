'use client'

import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Doodle, SplitReveal } from '@/components/fx/effects'

type Screen = 'shathidar' | 'pos' | 'clothify' | 'sunrise-site' | 'sunrise-erp' | 'reconx'

type Project = {
  title: string
  type: 'Website' | 'Software'
  summary: string
  stack: string[]
  screen: Screen
  accent: string
  soft: string
}

// Our own projects, each drawn as the screen it ships with.
const PROJECTS: Project[] = [
  {
    title: 'Clothify',
    type: 'Website',
    summary: 'An online clothing store with collections, cart, checkout and an admin panel for orders.',
    stack: ['Node.js', 'Express', 'SQL'],
    screen: 'clothify',
    accent: '#d63400',
    soft: '#fbe2d6'
  },
  {
    title: 'Shathidar AI',
    type: 'Software',
    summary: 'A voice-controlled desktop assistant: speak a command, chat with AI, or have code fixed.',
    stack: ['React', 'Tauri', 'Rust', 'Gemini'],
    screen: 'shathidar',
    accent: '#0e7490',
    soft: '#d3eef4'
  },
  {
    title: 'Sunrise Multi Steel',
    type: 'Website',
    summary: 'Site for a Gujarat steel maker, with products drawn in sparks and quote requests.',
    stack: ['React', 'WebGL', 'Motion'],
    screen: 'sunrise-site',
    accent: '#b63f0b',
    soft: '#fbe3c7'
  },
  {
    title: 'Steel plant stock and payments',
    type: 'Software',
    summary: 'Stock ledger, supplier payments and receipts for a steel plant office, linked to Tally.',
    stack: ['React', 'Express', 'MySQL'],
    screen: 'sunrise-erp',
    accent: '#9a5500',
    soft: '#fdeccf'
  },
  {
    title: 'GlobalMart POS',
    type: 'Software',
    summary: 'Billing and stock for supermarkets: barcode checkout, GST receipts, shifts and reports.',
    stack: ['React', 'Tauri', 'Node.js'],
    screen: 'pos',
    accent: '#1d5a94',
    soft: '#dbe6f2'
  },
  {
    title: 'ReconX Office Management',
    type: 'Software',
    summary: 'Office management software for a team’s daily running: people, attendance and tasks.',
    stack: ['Web app'],
    screen: 'reconx',
    accent: '#0f766e',
    soft: '#d4eee8'
  }
]

const CHALK = '#eef2ff'

/**
 * Drawing kit for the mock screens. The same calls draw a chalk wireframe on the blueprint
 * side and the finished colours on the back, so both sides always match.
 */
function kit(final: boolean) {
  const paint = (color: string) => (final ? color : 'none')
  const outline = (width = 1.4) => (final ? { stroke: 'none' } : { stroke: CHALK, strokeWidth: width })

  /** Rectangle. */
  const R = (x: number, y: number, w: number, h: number, color: string, r = 4) => (
    <rect x={x} y={y} width={w} height={h} rx={r} fill={paint(color)} {...outline()} />
  )
  /** Rectangle with its own radius per corner: top-left, top-right, bottom-right, bottom-left. */
  const RR = (x: number, y: number, w: number, h: number, color: string, [tl, tr, br, bl]: number[]) => (
    <path
      d={`M${x + tl} ${y} H${x + w - tr} Q${x + w} ${y} ${x + w} ${y + tr} V${y + h - br} Q${x + w} ${y + h} ${x + w - br} ${y + h} H${x + bl} Q${x} ${y + h} ${x} ${y + h - bl} V${y + tl} Q${x} ${y} ${x + tl} ${y} Z`}
      fill={paint(color)}
      {...outline()}
    />
  )
  /** A line of text, drawn as a rounded bar. */
  const L = (x: number, y: number, w: number, color: string, h = 6) => (
    <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={paint(color)} {...outline(1.1)} />
  )
  /** Circle. */
  const C = (cx: number, cy: number, r: number, color: string) => <circle cx={cx} cy={cy} r={r} fill={paint(color)} {...outline()} />
  /** Any filled shape. */
  const P = (d: string, color: string) => <path d={d} fill={paint(color)} {...outline()} strokeLinejoin='round' />

  return { R, RR, L, C, P, final }
}

type Kit = ReturnType<typeof kit>

const each = (n: number, draw: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>)

/* -------------------------------------------------------------- the screens */

function ShathidarScreen({ R, RR, L, C }: Kit) {
  const wave = [6, 14, 22, 10, 26, 18, 8, 20, 28, 12, 16, 6]
  return (
    <>
      {R(16, 20, 368, 260, '#0b0d14', 10)}
      {RR(16, 20, 368, 30, '#11141c', [10, 10, 0, 0])}
      {each(3, i => R(28 + i * 5, 29 - (i === 1 ? 3 : 0), 2.4, 12 + (i === 1 ? 6 : 0), '#22d3ee', 1))}
      {L(48, 32, 46, '#e6e8ee', 7)}
      {R(128, 26, 156, 18, '#1a1e28', 6)}
      {R(131, 28, 48, 14, '#0b0d14', 5)}
      {L(138, 33, 34, '#22d3ee', 4)}
      {L(188, 33, 26, '#8a90a0', 4)}
      {L(224, 33, 50, '#8a90a0', 4)}
      {C(364, 35, 3, '#34d399')}
      {L(318, 33, 36, '#8a90a0', 4)}

      {R(30, 60, 340, 70, '#11141c', 8)}
      {R(44, 72, 74, 20, '#f2f4f8', 6)}
      {L(58, 79, 46, '#0b0d14', 6)}
      {each(wave.length, i => R(262 + i * 8, 82 - wave[i] / 2, 4, wave[i], '#22d3ee', 2))}
      {each(6, i => (
        <>
          {R(44 + i * 53, 104, 47, 15, '#1a1e28', 4)}
          {L(51 + i * 53, 109.5, 32, '#9aa0ad', 4)}
        </>
      ))}

      {R(30, 140, 340, 130, '#07080d', 8)}
      {L(44, 151, 84, '#e6e8ee', 6)}
      {R(132, 149, 30, 10, '#1a1e28', 3)}
      {R(42, 166, 316, 34, '#11141c', 5)}
      {L(52, 173, 36, '#8a90a0', 4)}
      {L(52, 185, 196, '#e6e8ee', 5)}
      {L(52, 210, 120, '#22d3ee', 5)}
      {L(52, 222, 230, '#9aa0ad', 5)}
      {L(52, 232, 170, '#9aa0ad', 5)}
      {R(42, 246, 316, 16, '#11141c', 5)}
      {L(50, 251.5, 5, '#22d3ee', 5)}
      {L(62, 251.5, 170, '#5b6172', 5)}
      {R(322, 248.5, 30, 11, '#3a3f4c', 4)}
    </>
  )
}

function PosScreen({ R, RR, L, C }: Kit) {
  const produce = ['#f5cf3a', '#c8342b', '#3f7d3a', '#f1b9c9', '#d93b2b', '#8fbf5a', '#f2c14e', '#e9e3d6']
  return (
    <>
      {R(16, 20, 368, 260, '#f3ede2', 10)}
      {RR(16, 20, 368, 28, '#1d5a94', [10, 10, 0, 0])}
      {C(32, 34, 7, '#3a77b4')}
      {L(46, 29, 92, '#ffffff', 7)}
      {L(46, 40, 54, '#9cc0e6', 4)}
      {R(280, 28, 56, 12, '#2b6aa6', 6)}
      {C(360, 34, 7, '#f2c79b')}

      {RR(16, 48, 72, 232, '#1d5a94', [0, 0, 0, 10])}
      {R(22, 58, 60, 16, '#2b6aa6', 4)}
      {L(30, 63, 40, '#ffffff', 5)}
      {each(7, i => L(28, 88 + i * 20, 40 + ((i * 7) % 12), '#bcd3ea', 5))}
      {R(22, 246, 60, 16, '#2b6aa6', 4)}

      {R(98, 56, 122, 16, '#ffffff', 5)}
      {L(106, 61, 64, '#c9c0b0', 5)}
      {R(194, 58, 24, 12, '#f26b3a', 4)}
      {R(226, 56, 84, 16, '#ffffff', 5)}
      {L(234, 61, 50, '#c9c0b0', 5)}
      {each(5, i => R(98 + i * 43, 79, 38, 11, i === 0 ? '#1d5a94' : '#e4d9c6', 5))}

      {each(8, i => {
        const x = 98 + (i % 4) * 53.5
        const y = 97 + Math.floor(i / 4) * 89
        return (
          <>
            {R(x, y, 48, 82, '#ffffff', 5)}
            {R(x + 4, y + 4, 40, 34, produce[i], 4)}
            {L(x + 4, y + 45, 32, '#1f1b16', 4)}
            {L(x + 4, y + 53, 22, '#a19784', 3)}
            {L(x + 4, y + 66, 20, '#1d5a94', 6)}
            {C(x + 38, y + 69, 5, '#efe7d8')}
          </>
        )
      })}

      {RR(316, 48, 68, 232, '#e9e0cf', [0, 0, 10, 0])}
      {L(324, 58, 44, '#1d5a94', 5)}
      {C(350, 136, 13, '#d8cdb8')}
      {L(326, 158, 48, '#a19784', 4)}
      {L(332, 166, 36, '#a19784', 4)}
      {L(324, 222, 26, '#1f1b16', 4)}
      {L(324, 234, 50, '#1d5a94', 9)}
      {R(324, 252, 52, 16, '#f26b3a', 5)}
    </>
  )
}

function ClothifyScreen({ R, RR, L, C, P }: Kit) {
  const cards = ['#d9d4c9', '#08080a', '#ff3e00', '#c9c9c2']
  return (
    <>
      {R(20, 20, 360, 260, '#f5f5f0', 8)}
      {RR(20, 20, 360, 22, '#08080a', [8, 8, 0, 0])}
      {C(32, 31, 3, '#ff3e00')}
      {C(42, 31, 3, '#55555a')}
      {C(52, 31, 3, '#55555a')}

      {L(34, 54, 54, '#08080a', 9)}
      {each(3, i => L(222 + i * 32, 56, 24, '#08080a', 5))}
      {R(330, 51, 34, 15, '#ff3e00', 2)}

      {L(34, 82, 150, '#08080a', 16)}
      {L(34, 104, 122, '#08080a', 16)}
      {L(34, 126, 92, '#ff3e00', 16)}
      {L(34, 152, 132, '#6b6b66', 5)}
      {L(34, 162, 104, '#6b6b66', 5)}
      {R(34, 176, 66, 18, '#08080a', 2)}
      {R(106, 176, 58, 18, '#e2e2dc', 2)}

      {R(196, 76, 168, 122, '#e2e2dc', 2)}
      {P('M262 98 L246 105 L236 126 L250 132 L256 122 L256 176 L304 176 L304 122 L310 132 L324 126 L314 105 L298 98 Q280 112 262 98 Z', '#08080a')}
      {R(330, 84, 26, 12, '#ff3e00', 2)}

      {each(4, i => (
        <>
          {R(34 + i * 84, 210, 74, 42, cards[i], 2)}
          {L(34 + i * 84, 258, 48, '#08080a', 5)}
          {L(34 + i * 84, 267, 24, '#ff3e00', 4)}
        </>
      ))}
    </>
  )
}

// An I-beam made of sparks, as on the Sunrise home page
const BEAM: { x: number; y: number; c: string }[] = []
for (let y = 74; y <= 188; y += 6) {
  for (let x = 222; x <= 360; x += 6) {
    const flange = y <= 92 || y >= 170
    const web = x >= 280 && x <= 302
    if (!flange && !web) continue
    const heat = (x * 7 + y * 13) % 10
    BEAM.push({ x, y, c: heat < 3 ? '#ffd27a' : heat < 8 ? '#f59612' : '#c2410c' })
  }
}

function SunriseSiteScreen(k: Kit) {
  const { R, RR, L, C, P, final } = k
  return (
    <>
      {R(20, 20, 360, 260, '#1a1f22', 8)}
      {RR(20, 20, 360, 22, '#252c30', [8, 8, 0, 0])}
      {each(3, i => C(32 + i * 10, 31, 3, '#4f585c'))}

      {L(34, 54, 72, '#f8f9f8', 8)}
      {each(3, i => L(222 + i * 32, 56, 24, '#7e898e', 5))}
      {R(326, 51, 38, 15, '#f59612', 7.5)}

      {L(34, 84, 140, '#f8f9f8', 14)}
      {L(34, 104, 112, '#f8f9f8', 14)}
      {L(34, 124, 84, '#ffa62b', 14)}
      {L(34, 150, 128, '#7e898e', 5)}
      {L(34, 160, 100, '#7e898e', 5)}
      {R(34, 174, 70, 18, '#f59612', 9)}

      {final ? (
        <>
          <ellipse cx='291' cy='131' rx='84' ry='66' fill='#f59612' opacity='0.08' />
          {BEAM.map((dot, i) => (
            <circle key={i} cx={dot.x} cy={dot.y} r='1.9' fill={dot.c} />
          ))}
        </>
      ) : (
        P('M222 74 H360 V92 H302 V170 H360 V188 H222 V170 H280 V92 H222 Z', CHALK)
      )}

      {each(4, i => {
        const x = 34 + i * 84
        return (
          <>
            {R(x, 208, 74, 58, '#252c30', 4)}
            {i === 0 && R(x + 9, 220, 18, 18, '#7e898e', 2)}
            {i === 1 && C(x + 18, 229, 9, '#7e898e')}
            {i === 2 && P(`M${x + 13} 220 H${x + 23} L${x + 28} 229 L${x + 23} 238 H${x + 13} L${x + 8} 229 Z`, '#7e898e')}
            {i === 3 && P(`M${x + 9} 220 H${x + 14} V233 H${x + 27} V238 H${x + 9} Z`, '#7e898e')}
            {L(x + 36, 223, 30, '#eceeed', 5)}
            {L(x + 36, 233, 20, '#7e898e', 4)}
            {L(x + 9, 250, 44, '#4f585c', 4)}
          </>
        )
      })}
    </>
  )
}

function SunriseErpScreen({ R, RR, L }: Kit) {
  const bars = [52, 74, 40, 90, 66, 104, 80]
  const status = ['#e5f3ea', '#fff1dc', '#fbeceb', '#e5f3ea', '#fff1dc', '#e5f3ea']
  return (
    <>
      {R(16, 20, 368, 260, '#ffffff', 10)}
      {RR(16, 20, 72, 260, '#1a1f22', [10, 0, 0, 10])}
      {R(28, 32, 14, 14, '#f8c800', 3)}
      {L(46, 36, 30, '#ffffff', 6)}
      {each(7, i => L(28, 64 + i * 20, 38 + ((i * 5) % 12), i === 1 ? '#f39200' : '#5d666b', 5))}

      {L(100, 34, 96, '#1a1f22', 9)}
      {R(306, 30, 66, 17, '#f39200', 8.5)}

      {each(3, i => {
        const x = 100 + i * 92
        return (
          <>
            {R(x, 58, 84, 46, i === 0 ? '#fff1dc' : '#f4f2ee', 6)}
            {L(x + 8, 68, 40, '#59656b', 5)}
            {L(x + 8, 80, 54, i === 0 ? '#9a5500' : '#1a1f22', 10)}
          </>
        )
      })}

      {R(100, 116, 170, 152, '#f4f2ee', 6)}
      {L(110, 126, 64, '#1a1f22', 6)}
      {each(bars.length, i => R(114 + i * 22, 256 - bars[i], 13, bars[i], i === 5 ? '#f39200' : '#d5d9d8', 3))}

      {R(280, 116, 92, 152, '#f4f2ee', 6)}
      {L(290, 126, 52, '#1a1f22', 6)}
      {each(6, i => (
        <>
          {L(290, 147 + i * 19, 38, '#59656b', 5)}
          {R(336, 145 + i * 19, 28, 9, status[i], 4.5)}
        </>
      ))}
    </>
  )
}

function ReconxScreen({ R, RR, L, C }: Kit) {
  const day = ['#99e0cf', '#99e0cf', '#fde68a', '#99e0cf', '#fecaca', '#eef2f1', '#eef2f1']
  const cards = [3, 2, 2]
  const tag = ['#0f766e', '#f59e0b', '#6366f1']
  const faces = ['#fcd9b8', '#a7f3d0', '#c7d2fe', '#fde68a', '#fbcfe8', '#bae6fd']
  return (
    <>
      {R(16, 20, 368, 260, '#f6f9f8', 10)}
      {RR(16, 20, 368, 30, '#0f766e', [10, 10, 0, 0])}
      {L(30, 31, 58, '#ffffff', 8)}
      {R(148, 28, 112, 14, '#138a80', 7)}
      {C(340, 35, 7, '#fcd9b8')}
      {C(357, 35, 7, '#a7f3d0')}

      {R(30, 62, 150, 132, '#ffffff', 6)}
      {L(40, 72, 64, '#0f2f2b', 6)}
      {each(28, i => R(40 + (i % 7) * 19.5, 88 + Math.floor(i / 7) * 25, 15, 19, day[(i * 3 + Math.floor(i / 7)) % 7], 3))}

      {each(3, col => {
        const x = 192 + col * 62
        return (
          <>
            {R(x, 62, 56, 132, '#eaf2f0', 6)}
            {L(x + 6, 70, 30, '#0f2f2b', 5)}
            {each(cards[col], i => (
              <>
                {R(x + 5, 82 + i * 36, 46, 30, '#ffffff', 4)}
                {L(x + 10, 89 + i * 36, 32, '#46605b', 4)}
                {L(x + 10, 98 + i * 36, 18, tag[col], 4)}
              </>
            ))}
          </>
        )
      })}

      {R(30, 206, 340, 62, '#ffffff', 6)}
      {each(6, i => (
        <>
          {C(58 + i * 54, 228, 11, faces[i])}
          {L(44 + i * 54, 246, 28, '#46605b', 4)}
        </>
      ))}
    </>
  )
}

const SCREENS: Record<Screen, (k: Kit) => ReactNode> = {
  shathidar: ShathidarScreen,
  pos: PosScreen,
  clothify: ClothifyScreen,
  'sunrise-site': SunriseSiteScreen,
  'sunrise-erp': SunriseErpScreen,
  reconx: ReconxScreen
}

/** One project's screen in two states: a chalk wireframe on blueprint, or the finished design in colour. */
function Mock({ project, final }: { project: Project; final: boolean }) {
  return (
    <svg viewBox='0 0 400 300' className='h-full w-full' aria-hidden>
      {SCREENS[project.screen](kit(final))}
    </svg>
  )
}

/** A drawing sheet that flips over: blueprint on the front, the finished thing on the back. */
function Sheet({ project, index, dragging }: { project: Project; index: number; dragging: React.RefObject<boolean> }) {
  const reduce = useReducedMotion()
  const [flipped, setFlipped] = useState(false)

  return (
    <motion.article
      aria-label={`${project.title}, ${project.type}. ${project.summary}`}
      data-cursor-label='View'
      onPointerEnter={event => event.pointerType === 'mouse' && setFlipped(true)}
      onPointerLeave={event => event.pointerType === 'mouse' && setFlipped(false)}
      onClick={() => !dragging.current && setFlipped(f => !f)}
      className='w-[min(84vw,440px)] shrink-0 snap-center [perspective:1400px]'
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 17 }}
        className='relative aspect-[4/4.1] [transform-style:preserve-3d]'
      >
        {/* Front: the blueprint, with a drawing title block */}
        <div className='bg-blueprint bp-grid absolute inset-0 flex flex-col overflow-hidden rounded-[3px] border border-[#eef2ff]/30 p-4 [backface-visibility:hidden]'>
          <div className='min-h-0 flex-1'>
            <Mock project={project} final={false} />
          </div>
          <dl className='text-chalk grid grid-cols-[1fr_auto] border border-[#eef2ff]/60 text-[11px] leading-tight'>
            <div className='border-r border-b border-[#eef2ff]/40 px-2 py-1.5'>
              <dt className='opacity-70'>Drawing</dt>
              <dd className='font-bold'>{project.title}</dd>
            </div>
            <div className='border-b border-[#eef2ff]/40 px-2 py-1.5'>
              <dt className='opacity-70'>Sheet</dt>
              <dd>W-{String(index + 1).padStart(2, '0')}</dd>
            </div>
            <div className='border-r border-[#eef2ff]/40 px-2 py-1.5'>
              <dt className='opacity-70'>Built with</dt>
              <dd>{project.stack.join(', ')}</dd>
            </div>
            <div className='px-2 py-1.5'>
              <dt className='opacity-70'>Type</dt>
              <dd>{project.type}</dd>
            </div>
          </dl>
        </div>

        {/* Back: built */}
        <div
          className='absolute inset-0 flex flex-col overflow-hidden rounded-[3px] p-4 [backface-visibility:hidden] [transform:rotateY(180deg)]'
          style={{ backgroundColor: project.soft }}
        >
          <div className='min-h-0 flex-1'>
            <Mock project={project} final />
          </div>
          <div className='flex items-start justify-between gap-3 pt-1'>
            <div className='min-w-0'>
              <p className='text-ink font-bold'>{project.title}</p>
              <p className='text-muted mt-1 text-[12.5px] leading-snug'>{project.summary}</p>
            </div>
            <span
              className='shrink-0 rotate-[-6deg] rounded-[3px] border-2 px-2 py-0.5 text-xs font-bold'
              style={{ borderColor: project.accent, color: project.accent }}
            >
              {project.type}
            </span>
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
            <SplitReveal text='Off the drawing board.' className='font-display mt-2 text-[clamp(3rem,8vw,8rem)] leading-[0.85] font-black' />
            <h2 id='work-title' className='sr-only'>
              Work
            </h2>
          </div>
          <p className='text-chalk/80 max-w-[44ch] text-[1.02rem] leading-[1.8] lg:pb-3'>
            Two websites and four pieces of software we designed and built, from a clothing store to a steel plant’s stock ledger.
            Hover a sheet, or tap it, to see the finished screen.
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

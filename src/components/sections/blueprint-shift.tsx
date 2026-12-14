'use client'

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'

const PAPER = '#f1ebe1'
const INK = '#1f1b16'
const BLUE = '#1b3a8c'
const CHALK = '#eef2ff'

/** One stroke that draws itself between two points of the scroll. */
function Stroke({
  progress,
  from,
  to,
  color,
  ...props
}: { progress: MotionValue<number>; from: number; to: number; color: MotionValue<string> } & React.ComponentProps<
  typeof motion.path
>) {
  const pathLength = useTransform(progress, [from, to], [0, 1])
  const opacity = useTransform(progress, [from, from + 0.01], [0, 1])
  return <motion.path {...props} fill='none' style={{ pathLength, opacity, stroke: color }} />
}

/** A dimension line with arrowheads and a measurement, as on a real drawing. */
function Dimension({
  progress,
  at,
  x1,
  y1,
  x2,
  y2,
  text,
  color,
  vertical = false
}: {
  progress: MotionValue<number>
  at: number
  x1: number
  y1: number
  x2: number
  y2: number
  text: string
  color: MotionValue<string>
  vertical?: boolean
}) {
  const labelOpacity = useTransform(progress, [at + 0.06, at + 0.1], [0, 1])
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  const head = 7
  const arrows = vertical
    ? `M${x1 - head / 2} ${y1 + head} L${x1} ${y1} L${x1 + head / 2} ${y1 + head} M${x2 - head / 2} ${y2 - head} L${x2} ${y2} L${x2 + head / 2} ${y2 - head}`
    : `M${x1 + head} ${y1 - head / 2} L${x1} ${y1} L${x1 + head} ${y1 + head / 2} M${x2 - head} ${y2 - head / 2} L${x2} ${y2} L${x2 - head} ${y2 + head / 2}`

  return (
    <g>
      <Stroke progress={progress} from={at} to={at + 0.08} color={color} d={`M${x1} ${y1} L${x2} ${y2}`} strokeWidth={1} />
      <Stroke progress={progress} from={at + 0.05} to={at + 0.09} color={color} d={arrows} strokeWidth={1} />
      <motion.text
        x={vertical ? mx - 10 : mx}
        y={vertical ? my : my - 8}
        textAnchor={vertical ? 'end' : 'middle'}
        dominantBaseline={vertical ? 'middle' : 'auto'}
        fontSize='13'
        fontFamily='var(--font-courier), monospace'
        style={{ opacity: labelOpacity, fill: color }}
      >
        {text}
      </motion.text>
    </g>
  )
}

/**
 * Leaving the notebook: the paper turns into drafting film, pencil turns into chalk-white line,
 * and a website, a phone and a brand mark are drawn and dimensioned as you scroll.
 */
export function BlueprintShift() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  // Reduced motion: jump straight to the finished blueprint
  const p = useTransform(scrollYProgress, v => (reduce ? 1 : v))

  const bg = useTransform(p, [0.12, 0.5], [PAPER, BLUE])
  const line = useTransform(p, [0.18, 0.46], [INK, CHALK])
  const gridOpacity = useTransform(p, [0.3, 0.6], [0, 1])
  const ruledOpacity = useTransform(p, [0.05, 0.35], [0.7, 0])
  const firstY = useTransform(p, [0, 0.55], ['0%', '-12%'])
  const firstOpacity = useTransform(p, [0.5, 0.62], [1, 0.25])
  const second = useTransform(p, [0.56, 0.72], [0, 1])
  const secondY = useTransform(p, [0.56, 0.72], [40, 0])
  const titleBlock = useTransform(p, [0.8, 0.9], [0, 1])

  return (
    <section
      ref={ref}
      aria-label='How we work: from sketch to blueprint'
      data-sb-theme='auto'
      className={reduce ? 'relative' : 'relative h-[320vh]'}
    >
      <motion.div data-sb-bg style={{ backgroundColor: bg }} className={reduce ? 'relative' : 'sticky top-0 h-dvh overflow-hidden'}>
        <motion.div aria-hidden className='ruled absolute inset-0' style={{ opacity: ruledOpacity }} />
        <motion.div aria-hidden className='bp-grid absolute inset-0' style={{ opacity: gridOpacity }} />

        <div className='relative mx-auto grid h-full max-w-[1500px] grid-rows-[auto_1fr] gap-6 px-5 py-14 sm:px-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-1 lg:items-center lg:gap-12 lg:px-[clamp(48px,5.9vw,112px)]'>
          <div className='relative'>
            <motion.h2
              style={{ color: line, y: firstY, opacity: firstOpacity }}
              className='font-display text-[clamp(2.8rem,7.2vw,7.5rem)] leading-[0.88] font-black tracking-[-0.01em]'
            >
              Every project starts as a pencil sketch.
            </motion.h2>
            <motion.p
              style={{ opacity: second, y: secondY, color: CHALK }}
              className='font-display mt-4 text-[clamp(2.2rem,5.2vw,5.4rem)] leading-[0.9] font-black'
            >
              Then we engineer it until it ships.
            </motion.p>
          </div>

          <motion.svg viewBox='-40 0 800 520' className='h-full max-h-[70vh] w-full self-center' aria-hidden strokeLinecap='round' strokeLinejoin='round'>
            {/* Desktop browser */}
            <Stroke progress={p} from={0.02} to={0.2} color={line} strokeWidth={2} d='M40 60 H520 Q530 60 530 70 V380 Q530 390 520 390 H50 Q40 390 40 380 Z' />
            <Stroke progress={p} from={0.08} to={0.18} color={line} strokeWidth={1.4} d='M40 92 H530' />
            <Stroke progress={p} from={0.1} to={0.14} color={line} strokeWidth={1.4} d='M60 76 a5 5 0 1 0 0.1 0 M78 76 a5 5 0 1 0 0.1 0 M96 76 a5 5 0 1 0 0.1 0' />
            <Stroke progress={p} from={0.12} to={0.24} color={line} strokeWidth={1.4} d='M70 124 H220 M380 124 H500 M70 170 H330 M70 196 H300 M70 222 H250' />
            <Stroke progress={p} from={0.16} to={0.28} color={line} strokeWidth={1.6} d='M70 250 H170 Q178 250 178 258 V274 Q178 282 170 282 H70 Q62 282 62 274 V258 Q62 250 70 250 Z' />
            <Stroke progress={p} from={0.18} to={0.32} color={line} strokeWidth={1.4} d='M360 150 H500 V290 H360 Z M360 150 L500 290 M500 150 L360 290' />
            <Stroke progress={p} from={0.24} to={0.36} color={line} strokeWidth={1.4} d='M70 310 H200 V370 H70 Z M215 310 H345 V370 H215 Z M360 310 H500 V370 H360 Z' />

            {/* Phone */}
            <Stroke progress={p} from={0.1} to={0.3} color={line} strokeWidth={2} d='M580 120 H700 Q720 120 720 140 V440 Q720 460 700 460 H580 Q560 460 560 440 V140 Q560 120 580 120 Z' />
            <Stroke progress={p} from={0.2} to={0.26} color={line} strokeWidth={1.4} d='M620 134 H660' />
            <Stroke progress={p} from={0.22} to={0.36} color={line} strokeWidth={1.4} d='M576 170 H704 M590 200 a12 12 0 1 0 0.1 0 M612 196 H690 M612 210 H670 M590 246 a12 12 0 1 0 0.1 0 M612 242 H690 M612 256 H660 M590 292 a12 12 0 1 0 0.1 0 M612 288 H690 M612 302 H676' />
            <Stroke progress={p} from={0.28} to={0.4} color={line} strokeWidth={1.4} d='M576 420 H704 M600 440 v-6 M640 440 v-6 M680 440 v-6' />

            {/* Brand mark construction */}
            <Stroke progress={p} from={0.3} to={0.44} color={line} strokeWidth={1.2} strokeDasharray='3 6' d='M150 470 m-36 0 a36 36 0 1 0 72 0 a36 36 0 1 0 -72 0' />
            <Stroke progress={p} from={0.34} to={0.46} color={line} strokeWidth={3} d='M128 444 H134 A26 26 0 0 1 134 496 H128 Z' />
            <Stroke progress={p} from={0.38} to={0.48} color={line} strokeWidth={3} d='M178 450 A12 12 0 1 0 168 470 A12 12 0 1 1 158 490' />

            {/* Dimensions arrive once it is a blueprint */}
            <Dimension progress={p} at={0.6} x1={40} y1={30} x2={530} y2={30} text='1440 px' color={line} />
            <Dimension progress={p} at={0.64} x1={560} y1={490} x2={720} y2={490} text='375 px' color={line} />
            <Dimension progress={p} at={0.68} x1={740} y1={120} x2={740} y2={460} text='812' color={line} vertical />
            <Dimension progress={p} at={0.72} x1={20} y1={60} x2={20} y2={390} text='900' color={line} vertical />
            <Stroke progress={p} from={0.74} to={0.8} color={line} strokeWidth={1} d='M500 150 L560 100 H640' />
            <motion.text
              x='566'
              y='94'
              fontSize='13'
              fontFamily='var(--font-courier), monospace'
              style={{ opacity: useTransform(p, [0.78, 0.82], [0, 1]), fill: line }}
            >
              hero image, 16:9
            </motion.text>

            {/* Title block */}
            <motion.g style={{ opacity: titleBlock }}>
              <rect x='300' y='420' width='230' height='76' fill='none' stroke={CHALK} strokeWidth='1.2' />
              <path d='M300 445 H530 M300 470 H530 M420 445 V496' stroke={CHALK} strokeWidth='1' />
              <text x='310' y='438' fontSize='12' fill={CHALK} fontFamily='var(--font-courier), monospace'>
                Shivam Dynamic: product set
              </text>
              <text x='310' y='462' fontSize='11' fill={CHALK} fontFamily='var(--font-courier), monospace'>
                Drawn DB
              </text>
              <text x='430' y='462' fontSize='11' fill={CHALK} fontFamily='var(--font-courier), monospace'>
                Checked AK
              </text>
              <text x='310' y='487' fontSize='11' fill={CHALK} fontFamily='var(--font-courier), monospace'>
                Scale 1:1
              </text>
              <text x='430' y='487' fontSize='11' fill={CHALK} fontFamily='var(--font-courier), monospace'>
                Since 2023
              </text>
            </motion.g>
          </motion.svg>
        </div>
      </motion.div>
    </section>
  )
}

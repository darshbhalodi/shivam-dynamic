'use client'

import { motion, type Variants } from 'motion/react'
import type { ReactNode } from 'react'

/*
 * Six drawings, one per service. Each one is drawn in graphite first (pencil strokes),
 * then "built": colour fills land on top. Shapes use the `draw` and `fill` variants and the
 * index in `custom` sets their place in the order.
 */

const GRAPHITE = '#4b433a'
const INK = '#1f1b16'
const MARKER = '#ffae21'
const BLUE = '#1b3a8c'
const SKY = '#c9d6f5'
const CREAM = '#fbf8f2'

const draw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  shown: (i: number = 0) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { delay: i * 0.06, duration: 0.9, ease: [0.65, 0, 0.35, 1] },
      opacity: { delay: i * 0.06, duration: 0.01 }
    }
  })
}

const fill: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  shown: (i: number = 0) => ({
    opacity: 1,
    scale: 1,
    transition: { delay: 1.15 + i * 0.09, duration: 0.45, ease: [0.16, 1, 0.3, 1] }
  })
}

const pencil = { fill: 'none', stroke: GRAPHITE, strokeWidth: 1.4, variants: draw }
const solid = (color: string) => ({ fill: color, stroke: 'none', variants: fill, style: { transformBox: 'fill-box' as const, transformOrigin: 'center' } })

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <motion.svg
      viewBox='0 0 480 340'
      role='img'
      aria-label={label}
      className='h-full w-full'
      initial='hidden'
      whileInView='shown'
      viewport={{ once: true, amount: 0.45 }}
      strokeLinecap='round'
      strokeLinejoin='round'
    >
      {children}
    </motion.svg>
  )
}

export function BrandingDrawing() {
  return (
    <Frame label='Logo construction with circles, a brand mark and a colour palette'>
      <motion.circle cx='170' cy='170' r='110' {...pencil} strokeDasharray='3 6' custom={0} />
      <motion.circle cx='170' cy='170' r='72' {...pencil} custom={1} />
      <motion.path d='M40 170 H300 M170 40 V300 M92 92 L248 248' {...pencil} strokeWidth={1} custom={2} />
      <motion.circle cx='170' cy='170' r='72' {...solid(MARKER)} custom={0} />
      <motion.path d='M136 120 H150 A50 50 0 0 1 150 220 H136 Z' {...solid(INK)} custom={1} />
      <motion.path d='M136 120 H150 A50 50 0 0 1 150 220 H136 Z' {...pencil} custom={3} />
      <motion.path d='M206 132 A22 22 0 1 0 190 170 A22 22 0 1 1 172 206' {...pencil} strokeWidth={2} custom={4} />
      <motion.path d='M206 132 A22 22 0 1 0 190 170 A22 22 0 1 1 172 206' fill='none' stroke={CREAM} strokeWidth={10} variants={fill} custom={2} />
      {[0, 1, 2, 3].map(k => (
        <motion.rect key={k} x={330 + (k % 2) * 62} y={70 + Math.floor(k / 2) * 62} width='52' height='52' rx='4' {...pencil} custom={5 + k} />
      ))}
      {[INK, MARKER, BLUE, '#cf5f4c'].map((c, k) => (
        <motion.rect key={c} x={330 + (k % 2) * 62} y={70 + Math.floor(k / 2) * 62} width='52' height='52' rx='4' {...solid(c)} custom={3 + k} />
      ))}
      <motion.path d='M330 230 H444 M330 252 H420 M330 274 H400' {...pencil} custom={9} />
      <motion.text x='330' y='218' fontSize='34' fontWeight='700' fill={INK} fontFamily='var(--font-shoulders), sans-serif' variants={fill} custom={7}>
        Aa Bb 23
      </motion.text>
    </Frame>
  )
}

export function WebsiteDrawing() {
  return (
    <Frame label='A website in a browser window with navigation, hero, cards and a button'>
      <motion.rect x='30' y='26' width='420' height='288' rx='12' {...solid(CREAM)} custom={0} />
      <motion.rect x='30' y='26' width='420' height='288' rx='12' {...pencil} custom={0} />
      <motion.path d='M30 58 H450' {...pencil} custom={1} />
      <motion.path d='M50 42 h0.1 M66 42 h0.1 M82 42 h0.1' {...pencil} strokeWidth={8} custom={2} />
      <motion.rect x='104' y='35' width='200' height='14' rx='7' {...pencil} custom={2} />
      <motion.path d='M54 82 H120 M300 82 H330 M346 82 H376 M392 82 H426' {...pencil} custom={3} />
      <motion.rect x='54' y='104' width='372' height='110' rx='6' {...solid(BLUE)} custom={1} />
      <motion.rect x='54' y='104' width='372' height='110' rx='6' {...pencil} custom={4} />
      <motion.path d='M76 136 H260 M76 158 H220' fill='none' stroke={CREAM} strokeWidth={10} variants={fill} custom={2} />
      <motion.path d='M76 136 H260 M76 158 H220' {...pencil} custom={5} />
      <motion.rect x='76' y='178' width='86' height='22' rx='11' {...solid(MARKER)} custom={3} />
      <motion.rect x='76' y='178' width='86' height='22' rx='11' {...pencil} custom={6} />
      {[0, 1, 2].map(k => (
        <motion.rect key={k} x={54 + k * 128} y='230' width='116' height='66' rx='6' {...pencil} custom={7 + k} />
      ))}
      {[0, 1, 2].map(k => (
        <motion.rect key={`f${k}`} x={66 + k * 128} y='242' width='40' height='40' rx='4' {...solid(SKY)} custom={4 + k} />
      ))}
    </Frame>
  )
}

export function AppDrawing() {
  return (
    <Frame label='A phone running an app with a list, a tab bar and a notification'>
      <motion.rect x='150' y='14' width='150' height='312' rx='26' {...solid(INK)} custom={0} />
      <motion.rect x='158' y='22' width='134' height='296' rx='20' {...solid(CREAM)} custom={1} />
      <motion.rect x='150' y='14' width='150' height='312' rx='26' {...pencil} custom={0} />
      <motion.rect x='158' y='22' width='134' height='296' rx='20' {...pencil} custom={1} />
      <motion.rect x='200' y='28' width='50' height='10' rx='5' {...pencil} custom={2} />
      <motion.rect x='170' y='52' width='110' height='64' rx='10' {...solid(BLUE)} custom={2} />
      <motion.rect x='170' y='52' width='110' height='64' rx='10' {...pencil} custom={3} />
      {[0, 1, 2].map(k => (
        <g key={k}>
          <motion.circle cx='184' cy={144 + k * 44} r='12' {...solid(k === 1 ? MARKER : SKY)} custom={3 + k} />
          <motion.circle cx='184' cy={144 + k * 44} r='12' {...pencil} custom={4 + k} />
          <motion.path d={`M204 ${138 + k * 44} H276 M204 ${152 + k * 44} H252`} {...pencil} custom={5 + k} />
        </g>
      ))}
      <motion.path d='M158 284 H292 M188 300 h0.1 M225 300 h0.1 M262 300 h0.1' {...pencil} custom={8} />
      <motion.rect x='312' y='70' width='140' height='56' rx='12' {...solid(CREAM)} custom={6} />
      <motion.rect x='312' y='70' width='140' height='56' rx='12' {...pencil} custom={9} />
      <motion.circle cx='334' cy='98' r='10' {...solid(MARKER)} custom={7} />
      <motion.path d='M352 90 H434 M352 106 H410' {...pencil} custom={10} />
      <motion.path d='M300 110 Q308 104 312 98' {...pencil} strokeDasharray='3 4' custom={10} />
      <motion.path d='M40 250 H120 M40 268 H100 M40 286 H110' {...pencil} custom={11} />
      <motion.text x='40' y='236' fontSize='13' fill={GRAPHITE} fontFamily='var(--font-courier), monospace' variants={fill} custom={8}>
        Android + iOS
      </motion.text>
    </Frame>
  )
}

export function SoftwareDrawing() {
  const bars = [62, 98, 74, 128, 110, 150]
  return (
    <Frame label='A business dashboard with a sidebar, figures and charts'>
      <motion.rect x='20' y='20' width='440' height='300' rx='10' {...solid(CREAM)} custom={0} />
      <motion.rect x='20' y='20' width='440' height='300' rx='10' {...pencil} custom={0} />
      <motion.rect x='20' y='20' width='92' height='300' rx='10' {...solid(INK)} custom={1} />
      <motion.path d='M112 20 V320' {...pencil} custom={1} />
      <motion.path d='M38 56 H94 M38 84 H86 M38 112 H90 M38 140 H80' {...pencil} custom={2} />
      <motion.path d='M38 56 H94 M38 84 H86 M38 112 H90 M38 140 H80' fill='none' stroke={CREAM} strokeOpacity={0.7} strokeWidth={6} variants={fill} custom={2} />
      {[0, 1, 2].map(k => (
        <motion.rect key={k} x={132 + k * 106} y='40' width='94' height='58' rx='6' {...pencil} custom={3 + k} />
      ))}
      {[0, 1, 2].map(k => (
        <motion.path key={`n${k}`} d={`M${146 + k * 106} 62 H${196 + k * 106}`} fill='none' stroke={k === 0 ? MARKER : BLUE} strokeWidth={10} variants={fill} custom={3 + k} />
      ))}
      <motion.path d='M132 300 H300 M132 120 V300' {...pencil} custom={6} />
      {bars.map((h, k) => (
        <motion.rect key={k} x={146 + k * 25} y={300 - h} width='16' height={h} {...solid(k === 3 ? MARKER : BLUE)} custom={6 + k} />
      ))}
      {bars.map((h, k) => (
        <motion.rect key={`o${k}`} x={146 + k * 25} y={300 - h} width='16' height={h} {...pencil} custom={7 + k} />
      ))}
      <motion.rect x='316' y='120' width='126' height='180' rx='6' {...pencil} custom={9} />
      <motion.path d='M328 270 L356 236 L382 250 L410 196 L432 210' fill='none' stroke={BLUE} strokeWidth={3} variants={draw} custom={14} />
      <motion.path d='M328 150 H420 M328 166 H400' {...pencil} custom={10} />
    </Frame>
  )
}

export function UxDrawing() {
  return (
    <Frame label='Three wireframe screens connected by user-flow arrows, with a sticky note'>
      {[0, 1, 2].map(k => (
        <g key={k}>
          <motion.rect x={24 + k * 152} y={60 + (k % 2) * 24} width='120' height='200' rx='12' {...solid(CREAM)} custom={k} />
          <motion.rect x={24 + k * 152} y={60 + (k % 2) * 24} width='120' height='200' rx='12' {...pencil} custom={k} />
          <motion.path
            d={`M${40 + k * 152} ${86 + (k % 2) * 24} H${128 + k * 152} M${40 + k * 152} ${104 + (k % 2) * 24} H${104 + k * 152}`}
            {...pencil}
            custom={k + 2}
          />
          <motion.rect x={40 + k * 152} y={120 + (k % 2) * 24} width='88' height='70' rx='6' {...pencil} strokeDasharray='4 5' custom={k + 3} />
          <motion.rect x={40 + k * 152} y={206 + (k % 2) * 24} width='88' height='24' rx='12' {...solid(k === 2 ? BLUE : SKY)} custom={k + 1} />
          <motion.rect x={40 + k * 152} y={206 + (k % 2) * 24} width='88' height='24' rx='12' {...pencil} custom={k + 4} />
        </g>
      ))}
      <motion.path d='M128 230 C 150 240, 160 250, 176 250' {...pencil} strokeWidth={1.8} custom={7} />
      <motion.path d='M168 244 L176 250 L168 256' {...pencil} strokeWidth={1.8} custom={8} />
      <motion.path d='M280 254 C 300 250, 310 236, 328 234' {...pencil} strokeWidth={1.8} custom={8} />
      <motion.path d='M320 228 L328 234 L320 240' {...pencil} strokeWidth={1.8} custom={9} />
      <motion.circle cx='84' cy='218' r='16' {...solid(MARKER)} style={{ opacity: 0.6, transformBox: 'fill-box', transformOrigin: 'center' }} variants={fill} custom={5} />
      <motion.rect x='340' y='18' width='112' height='80' {...solid(MARKER)} custom={6} style={{ rotate: 4, transformBox: 'fill-box', transformOrigin: 'center' }} />
      <motion.text x='352' y='50' fontSize='13' fill={INK} fontFamily='var(--font-courier), monospace' variants={fill} custom={7} style={{ rotate: 4 }}>
        Fewer steps
      </motion.text>
      <motion.text x='352' y='70' fontSize='13' fill={INK} fontFamily='var(--font-courier), monospace' variants={fill} custom={7} style={{ rotate: 4 }}>
        to checkout
      </motion.text>
    </Frame>
  )
}

export function OnlineDrawing() {
  return (
    <Frame label='A search magnifier, a server rack, a globe and a social post'>
      <motion.circle cx='92' cy='96' r='52' {...solid(SKY)} custom={0} />
      <motion.circle cx='92' cy='96' r='52' {...pencil} custom={0} />
      <motion.path d='M130 134 L178 182' {...pencil} strokeWidth={10} custom={1} />
      <motion.path d='M130 134 L178 182' fill='none' stroke={INK} strokeWidth={10} variants={fill} custom={1} />
      <motion.path d='M66 86 H118 M66 102 H104' {...pencil} custom={2} />
      {[0, 1, 2].map(k => (
        <g key={k}>
          <motion.rect x='222' y={40 + k * 46} width='120' height='36' rx='5' {...solid(k === 1 ? BLUE : INK)} custom={2 + k} />
          <motion.rect x='222' y={40 + k * 46} width='120' height='36' rx='5' {...pencil} custom={3 + k} />
          <motion.circle cx='240' cy={58 + k * 46} r='4' {...solid('#5a9a4e')} custom={5 + k} />
          <motion.path d={`M258 ${58 + k * 46} H322`} {...pencil} custom={4 + k} />
        </g>
      ))}
      <motion.circle cx='400' cy='248' r='58' {...pencil} custom={7} />
      <motion.ellipse cx='400' cy='248' rx='24' ry='58' {...pencil} custom={8} />
      <motion.path d='M342 248 H458 M352 218 H448 M352 278 H448' {...pencil} custom={9} />
      <motion.circle cx='400' cy='248' r='58' {...solid(MARKER)} style={{ opacity: 0.35, transformBox: 'fill-box', transformOrigin: 'center' }} variants={fill} custom={6} />
      <motion.rect x='40' y='206' width='200' height='112' rx='10' {...solid(CREAM)} custom={6} />
      <motion.rect x='40' y='206' width='200' height='112' rx='10' {...pencil} custom={10} />
      <motion.circle cx='64' cy='230' r='12' {...solid(MARKER)} custom={7} />
      <motion.path d='M84 224 H160 M84 238 H130' {...pencil} custom={11} />
      <motion.rect x='56' y='254' width='168' height='48' rx='5' {...solid(BLUE)} custom={8} />
      <motion.rect x='56' y='254' width='168' height='48' rx='5' {...pencil} custom={12} />
    </Frame>
  )
}

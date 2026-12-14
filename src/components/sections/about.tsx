'use client'

import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import Image from 'next/image'
import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Doodle, SplitReveal } from '@/components/fx/effects'
import { SealMark } from '@/components/seal-mark'
import { play } from '@/lib/sound'

export const TEAM = [
  {
    id: 'darsh',
    name: 'Darsh Bhalodi',
    email: 'darshbhalodi9@gmail.com',
    phone: '+91 70960 80230',
    tel: '+917096080230',
    tilt: -3,
    tape: 'bg-[#ffae21]/55'
  },
  {
    id: 'ayush',
    name: 'Ayush Kavathiya',
    email: 'ayushkavathiya322@gmail.com',
    phone: '+91 92270 98500',
    tel: '+919227098500',
    tilt: 2.4,
    tape: 'bg-[#8fb0e8]/55'
  }
] as const

type Member = (typeof TEAM)[number]

/** A detail you can copy; a blue "Copied" stamp lands on it when you do. */
function CopyChip({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      return
    }
    setCopied(true)
    play('thunk')
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <button
      type='button'
      onClick={copy}
      className='group border-ink/25 hover:border-ink bg-paper relative flex w-full items-center justify-between gap-3 rounded-[3px] border px-3.5 py-2.5 text-left text-sm transition-colors'
    >
      <span className='min-w-0'>
        <span className='text-label block text-[11px]'>{label}</span>
        <span className='block truncate font-bold'>{value}</span>
      </span>
      <span className='text-muted shrink-0 text-xs group-hover:underline'>Copy</span>
      <span className='sr-only' aria-live='polite'>
        {copied ? `${label} copied` : ''}
      </span>
      <AnimatePresence>
        {copied && (
          <motion.span
            aria-hidden
            initial={{ scale: 2.2, opacity: 0, rotate: -24 }}
            animate={{ scale: 1, opacity: 1, rotate: -9 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            transition={{ type: 'spring', stiffness: 600, damping: 22 }}
            className='border-blueprint text-blueprint pointer-events-none absolute top-1/2 right-10 -translate-y-1/2 rounded-[4px] border-[2.5px] px-2.5 py-0.5 text-sm font-bold tracking-wide'
          >
            Copied ✓
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}

/** A Polaroid taped into the notebook. Hover (or tap) and the pencil sketch develops into the photograph. */
function Polaroid({ member, index }: { member: Member; index: number }) {
  const reduce = useReducedMotion()
  const [developed, setDeveloped] = useState(false)
  const rx = useSpring(0, { stiffness: 200, damping: 18 })
  const ry = useSpring(0, { stiffness: 200, damping: 18 })

  const tilt = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || reduce) return
    const r = event.currentTarget.getBoundingClientRect()
    ry.set(((event.clientX - r.left) / r.width - 0.5) * 16)
    rx.set(-((event.clientY - r.top) / r.height - 0.5) * 12)
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 60, rotate: member.tilt * 3 }}
      whileInView={{ opacity: 1, y: 0, rotate: member.tilt }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ delay: index * 0.15, type: 'spring', stiffness: 120, damping: 16 }}
      style={{ rotate: member.tilt }}
      className='relative mx-auto w-full max-w-[400px]'
    >
      <motion.div
        onPointerMove={tilt}
        onPointerEnter={event => event.pointerType === 'mouse' && setDeveloped(true)}
        onPointerLeave={() => {
          rx.set(0)
          ry.set(0)
          setDeveloped(false)
        }}
        onClick={() => setDeveloped(d => !d)}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
        data-cursor='hover'
        className='relative bg-[#fbf8f2] p-3.5 pb-16 shadow-[0_2px_0_rgb(0_0_0/0.05),0_28px_50px_-24px_rgb(60_40_20/0.55)] sm:p-4 sm:pb-20'
      >
        {/* Washi tape */}
        <span
          aria-hidden
          className={`absolute -top-4 left-1/2 h-8 w-32 -translate-x-1/2 ${member.tape} [clip-path:polygon(3%_0,97%_6%,100%_50%,96%_100%,2%_94%,0_48%)]`}
          style={{ rotate: `${-member.tilt * 1.6}deg` }}
        />
        <div className='relative aspect-[4/5] overflow-hidden bg-[#e6dccb]'>
          <Image
            src={`/hero/${member.id}-sketch.webp`}
            alt=''
            fill
            sizes='(min-width: 1024px) 400px, 80vw'
            className='object-cover object-[50%_20%]'
          />
          <Image
            src={`/hero/${member.id}-real.webp`}
            alt={member.name}
            fill
            sizes='(min-width: 1024px) 400px, 80vw'
            className='object-cover object-[50%_20%] transition-[opacity,filter] duration-[1400ms] ease-out'
            style={{
              opacity: developed ? 1 : 0,
              filter: developed ? 'none' : 'sepia(1) contrast(0.6) brightness(1.5) blur(6px)'
            }}
          />
        </div>
        <p className='absolute inset-x-0 bottom-5 text-center text-lg font-bold sm:bottom-7 sm:text-xl'>{member.name}</p>
      </motion.div>
    </motion.div>
  )
}

/** The two founders, taped into the notebook, with their direct contact details. */
export function About() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const rotate = useTransform(scrollYProgress, [0, 1], [-90, 270])

  return (
    <section id='about' data-sb-theme='paper' data-sb-label='About' ref={ref} aria-label='About the founders' className='bg-paper relative overflow-hidden pt-16 pb-28 sm:pt-24'>
      <div className='mx-auto max-w-[1200px] px-5 sm:px-10'>
        <div className='flex flex-col items-center text-center'>
          <motion.div style={{ rotate }} className='w-28 sm:w-36'>
            <SealMark className='w-full' title='Shivam Dynamic seal' />
          </motion.div>
          <SplitReveal
            text='Two engineers. One studio. Building since 2023.'
            className='font-display mt-8 max-w-[14ch] text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.9] font-black'
          />
          <p className='text-muted mt-6 max-w-[52ch] text-[1.02rem] leading-[1.8]'>
            Darsh and Ayush started Shivam Dynamic in 2023. The two of them handle every project themselves, from the first
            sketch to the last line of code, so you always talk to the people doing the work.
          </p>
        </div>

        <div className='relative mt-20 grid gap-16 sm:gap-10 md:grid-cols-2 md:gap-14'>
          <Doodle kind='arrow' className='text-label absolute -top-12 left-[44%] hidden w-28 rotate-[24deg] md:block' delay={0.4} />
          {TEAM.map((member, index) => (
            <div key={member.id} className='flex flex-col items-center'>
              <Polaroid member={member} index={index} />
              <div className='mt-10 w-full max-w-[400px]'>
                <p className='text-center text-sm'>
                  <span className='font-bold'>{member.name}</span>
                  <span className='text-muted'>, co-founder and engineer</span>
                </p>
                <div className='mt-4 grid gap-2.5'>
                  <CopyChip label='Email' value={member.email} />
                  <CopyChip label='Phone' value={member.phone} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className='text-muted mt-12 text-center text-sm'>Hover a photo, or tap it, to develop it.</p>
      </div>
    </section>
  )
}

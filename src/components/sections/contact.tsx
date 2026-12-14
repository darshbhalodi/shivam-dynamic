'use client'

import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Doodle, Magnetic } from '@/components/fx/effects'
import { TEAM } from '@/components/sections/about'
import { play } from '@/lib/sound'

const HEADLINE = ["LET'S", 'BUILD', 'SOMETHING', 'CRAZY.']
const NEEDS = ['Branding', 'Website', 'Mobile app', 'Software', 'UI/UX', 'Not sure yet']
const TO = TEAM.map(member => member.email).join(',')

/** The giant headline: every letter shies away from the cursor and springs back. */
function RepelHeadline() {
  const wrap = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const root = wrap.current
    if (!root) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const letters = [...root.querySelectorAll<HTMLSpanElement>('[data-letter]')]
    const state = letters.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }))
    const mouse = { x: -9999, y: -9999 }
    let frame = 0
    let visible = false

    const tick = () => {
      let moving = false
      letters.forEach((el, i) => {
        const s = state[i]
        const r = el.getBoundingClientRect()
        // Rest position: where the letter would be without its current offset
        const cx = r.left + r.width / 2 - s.x
        const cy = r.top + r.height / 2 - s.y
        const dx = cx - mouse.x
        const dy = cy - mouse.y
        const dist = Math.hypot(dx, dy)
        const reach = 190
        let tx = 0
        let ty = 0
        if (dist < reach) {
          const push = (1 - dist / reach) ** 2 * 46
          tx = (dx / (dist || 1)) * push
          ty = (dy / (dist || 1)) * push
        }
        s.vx = (s.vx + (tx - s.x) * 0.16) * 0.72
        s.vy = (s.vy + (ty - s.y) * 0.16) * 0.72
        s.x += s.vx
        s.y += s.vy
        if (Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(tx - s.x) > 0.05) moving = true
        el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(${(s.x * 0.25).toFixed(2)}deg)`
      })
      frame = moving || visible ? requestAnimationFrame(tick) : 0
    }

    const move = (event: PointerEvent) => {
      mouse.x = event.clientX
      mouse.y = event.clientY
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !frame) frame = requestAnimationFrame(tick)
    })
    observer.observe(root)
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <h2
      ref={wrap}
      aria-label="Let's build something crazy."
      className='font-display text-ink text-[clamp(3.4rem,11.5vw,12.5rem)] leading-[0.82] font-black tracking-[-0.01em] select-none'
    >
      {HEADLINE.map((wordText, w) => (
        <span key={w} aria-hidden className='mr-[0.18em] inline-block whitespace-nowrap'>
          {[...wordText].map((ch, i) => (
            <span key={i} data-letter className={`inline-block will-change-transform ${wordText === 'CRAZY.' ? 'text-blueprint' : ''}`}>
              {ch}
            </span>
          ))}
        </span>
      ))}
    </h2>
  )
}

type Status = 'idle' | 'folding' | 'sent'

/** A notebook page you write on; sending folds it into a paper plane and opens your email app. */
function NotebookForm() {
  const reduce = useReducedMotion()
  const [scope, animate] = useAnimate<HTMLFormElement>()
  const [status, setStatus] = useState<Status>('idle')
  const [needs, setNeeds] = useState<string[]>([])
  const [message, setMessage] = useState('')
  const nameRef = useRef<HTMLInputElement>(null)

  // The Lab's `hire` command starts a note here
  useEffect(() => {
    const prefill = (event: Event) => {
      const detail = (event as CustomEvent<{ message: string }>).detail
      setMessage(current => current || detail.message)
      window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 1300)
    }
    window.addEventListener('sd:prefill', prefill)
    return () => window.removeEventListener('sd:prefill', prefill)
  }, [])

  const toggle = (need: string) => setNeeds(current => (current.includes(need) ? current.filter(n => n !== need) : [...current, need]))

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.reportValidity()) return
    const data = new FormData(form)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const body = [`Name: ${name}`, `Email: ${email}`, needs.length ? `Looking for: ${needs.join(', ')}` : '', '', message.trim()]
      .filter((line, i) => line || i === 3)
      .join('\n')
    const href = `mailto:${TO}?subject=${encodeURIComponent(`Project enquiry from ${name}`)}&body=${encodeURIComponent(body)}`

    setStatus('folding')
    play('scratch')
    if (!reduce) {
      await animate(scope.current, { clipPath: 'polygon(0% 30%, 100% 50%, 0% 70%, 26% 50%)', scale: 0.4, rotate: -8 }, { duration: 0.75, ease: [0.7, 0, 0.3, 1] })
      play('whoosh')
      await animate(scope.current, { x: '70vw', y: '-85vh', rotate: -28, scale: 0.18, opacity: 0 }, { duration: 1.1, ease: [0.5, 0, 0.9, 0.5] })
    }
    window.location.href = href
    setStatus('sent')
  }

  const reset = async () => {
    setStatus('idle')
    setNeeds([])
    setMessage('')
    scope.current?.reset()
    if (!reduce) {
      await animate(scope.current, { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' }, { duration: 0.6, ease: [0.16, 1, 0.3, 1] })
    }
  }

  const field = 'w-full border-0 border-b-[1.5px] border-ink/70 bg-transparent pb-1 pt-1 text-[1.05rem] outline-none transition-colors focus:border-blueprint focus:border-b-[2.5px] placeholder:text-muted/50'

  return (
    <div className='relative'>
      <motion.form
        ref={scope}
        onSubmit={submit}
        aria-label='Project enquiry'
        style={{ clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' }}
        className={`sd-notebook relative bg-[#fbf8f2] px-6 pt-12 pb-10 pl-[84px] shadow-[0_30px_60px_-30px_rgb(60_40_20/0.6)] sm:px-10 sm:pl-[96px] ${status === 'sent' ? 'invisible' : ''}`}
      >
        <span aria-hidden className='absolute -top-3 left-1/2 h-7 w-28 -translate-x-1/2 rotate-2 bg-[#8fb0e8]/55 [clip-path:polygon(3%_0,97%_6%,100%_50%,96%_100%,2%_94%,0_48%)]' />
        <p className='text-label text-sm'>New project</p>

        <div className='mt-6 grid gap-7 sm:grid-cols-2'>
          <label className='block'>
            <span className='text-muted text-sm'>Your name</span>
            <input ref={nameRef} name='name' required autoComplete='name' className={field} placeholder='Riya Patel' />
          </label>
          <label className='block'>
            <span className='text-muted text-sm'>Your email</span>
            <input name='email' type='email' required autoComplete='email' className={field} placeholder='you@company.com' />
          </label>
        </div>

        <fieldset className='mt-8'>
          <legend className='text-muted text-sm'>What do you need?</legend>
          <div className='mt-3 flex flex-wrap gap-2'>
            {NEEDS.map(need => {
              const on = needs.includes(need)
              return (
                <button
                  key={need}
                  type='button'
                  aria-pressed={on}
                  onClick={() => toggle(need)}
                  className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${on ? 'border-ink bg-ink text-paper' : 'border-ink/30 hover:border-ink'}`}
                >
                  {need}
                </button>
              )
            })}
          </div>
        </fieldset>

        <label className='mt-8 block'>
          <span className='text-muted text-sm'>Tell us about it</span>
          <textarea
            name='message'
            required
            rows={5}
            value={message}
            onChange={event => setMessage(event.target.value)}
            className='mt-1 w-full resize-none border-0 bg-transparent text-[1.05rem] leading-[32px] outline-none'
            placeholder='What are you building, and by when?'
          />
        </label>

        <div className='mt-6 flex flex-wrap items-center gap-5'>
          <Magnetic>
            <button
              type='submit'
              disabled={status === 'folding'}
              className='bg-ink text-paper inline-flex items-center gap-3 rounded-[2px] px-7 py-4 font-bold transition-colors hover:bg-[#2e2821]'
            >
              Fold it and send
              <svg aria-hidden viewBox='0 0 24 24' className='size-5' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinejoin='round'>
                <path d='M2 11 L22 3 L15 21 L11 13 Z M11 13 L22 3' />
              </svg>
            </button>
          </Magnetic>
          <p className='text-muted max-w-[30ch] text-xs leading-relaxed'>Opens your email app with the message ready to send to both of us.</p>
        </div>
      </motion.form>

      <AnimatePresence>
        {status === 'sent' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: -3 }}
            animate={{ opacity: 1, scale: 1, rotate: -1.5 }}
            exit={{ opacity: 0 }}
            role='status'
            className='absolute inset-0 flex flex-col items-center justify-center gap-4 text-center'
          >
            <p className='font-display text-[clamp(2.4rem,5vw,4rem)] leading-none font-black'>Plane launched.</p>
            <p className='text-muted max-w-[36ch] text-sm leading-relaxed'>
              Your email app should have opened with the message ready. If it didn&apos;t, write to us directly using the details below.
            </p>
            <button type='button' onClick={reset} className='mt-2 font-bold underline underline-offset-4'>
              Write another
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Contact() {
  return (
    <section id='contact' data-sb-theme='paper' data-sb-label='Contact' aria-label='Contact' className='bg-paper relative overflow-hidden py-24 sm:py-32'>
      <div className='mx-auto max-w-[1500px] px-5 sm:px-10 lg:px-[clamp(48px,5.9vw,112px)]'>
        <RepelHeadline />
        <Doodle kind='underline' className='text-marker -mt-2 w-[min(60vw,520px)]' delay={0.4} />

        <div className='mt-16 grid gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20'>
          <NotebookForm />

          <div>
            <p className='text-label text-sm'>Or reach us directly</p>
            <ul className='mt-6 space-y-10'>
              {TEAM.map(member => (
                <li key={member.id}>
                  <p className='font-display text-[2.2rem] leading-none font-black'>{member.name}</p>
                  <p className='text-muted mt-1 text-sm'>Co-founder, engineer</p>
                  <div className='mt-4 flex flex-wrap gap-2.5'>
                    <Magnetic strength={0.25}>
                      <a href={`mailto:${member.email}`} className='border-ink hover:bg-ink hover:text-paper inline-block rounded-full border px-4 py-2 text-sm transition-colors'>
                        {member.email}
                      </a>
                    </Magnetic>
                    <Magnetic strength={0.25}>
                      <a href={`tel:${member.tel}`} className='border-ink hover:bg-ink hover:text-paper inline-block rounded-full border px-4 py-2 text-sm transition-colors'>
                        {member.phone}
                      </a>
                    </Magnetic>
                    <Magnetic strength={0.25}>
                      <a
                        href={`https://wa.me/${member.tel.replace('+', '')}`}
                        target='_blank'
                        rel='noreferrer'
                        className='inline-block rounded-full border border-[#2f7d4e] bg-[#2f7d4e] px-4 py-2 text-sm text-white transition-colors hover:bg-[#25653f]'
                      >
                        WhatsApp
                      </a>
                    </Magnetic>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

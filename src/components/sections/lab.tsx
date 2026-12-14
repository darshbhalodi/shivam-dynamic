'use client'

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Doodle, SplitReveal } from '@/components/fx/effects'
import { celebrate } from '@/components/fx/konami'
import { scrollToTarget } from '@/components/smooth-scroll'
import { play } from '@/lib/sound'

type Line = { id: number; kind: 'in' | 'out'; text: string }

const HELP = `Commands:
  about        who we are
  services     what we build
  team         the two engineers
  contact      how to reach us
  hire         start a project with us
  ls           look around
  clear        wipe the screen
  sudo make coffee

psst: the Konami code works anywhere on this page.`

const COMMANDS: Record<string, string> = {
  help: HELP,
  about: `Shivam Dynamic is a two-engineer studio, building since 2023.
Graphics, branding, websites, apps, custom software and the online
services around them, all under one roof.`,
  services: `1  Graphic design & branding
2  Website development
3  Mobile app development
4  Custom software
5  UI/UX design
6  Digital & online services (hosting, SEO, social, support)`,
  team: `Darsh Bhalodi     co-founder, engineer   darshbhalodi9@gmail.com
Ayush Kavathiya   co-founder, engineer   ayushkavathiya322@gmail.com`,
  contact: `Darsh   +91 70960 80230   darshbhalodi9@gmail.com
Ayush   +91 92270 98500   ayushkavathiya322@gmail.com
WhatsApp works on both numbers. Or type: hire`,
  ls: 'about.txt   services.txt   team.txt   contact.txt   secret.txt',
  'cat secret.txt': 'Try this anywhere on the page:  ↑ ↑ ↓ ↓ ← → ← → B A',
  whoami: 'guest. Want to be a client? Type: hire',
  'sudo make coffee': `[sudo] password for guest: ********
Checking coffee machine... not found.
Falling back to chai... out of milk.
Shipping a website instead. ☕`,
  konami: 'Cheat code accepted.',
  hire: 'Great. Opening the contact form with a note started for you...'
}

const NAMES = [...Object.keys(COMMANDS), 'clear']
const CHIPS = ['help', 'about', 'services', 'team', 'hire', 'sudo make coffee']

/** An output line that types itself out. */
function Typed({ text, onDone, onTick }: { text: string; onDone?: () => void; onTick: () => void }) {
  const [count, setCount] = useState(0)
  const done = useRef(onDone)
  const tick = useRef(onTick)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(text.length)
      tick.current()
      done.current?.()
      return
    }
    let n = 0
    const step = Math.max(1, Math.round(text.length / 120))
    const timer = window.setInterval(() => {
      n = Math.min(text.length, n + step)
      setCount(n)
      tick.current()
      if (n % 9 === 0) play('tick')
      if (n >= text.length) {
        window.clearInterval(timer)
        done.current?.()
      }
    }, 14)
    return () => window.clearInterval(timer)
  }, [text])

  return <>{text.slice(0, count)}</>
}

export function Lab() {
  const [lines, setLines] = useState<Line[]>([{ id: 0, kind: 'out', text: 'Shivam Dynamic lab, v2023.1\nType help and press Enter.' }])
  const [value, setValue] = useState('')
  const history = useRef<string[]>([])
  const cursor = useRef(-1)
  const nextId = useRef(1)
  const screen = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)

  const toBottom = () => {
    const el = screen.current
    if (el) el.scrollTop = el.scrollHeight
  }

  useEffect(toBottom, [lines])

  const run = (raw: string) => {
    const command = raw.trim().toLowerCase().replace(/\s+/g, ' ')
    if (!command) return
    history.current.unshift(command)
    cursor.current = -1
    if (command === 'clear') {
      setLines([])
      return
    }
    const reply = COMMANDS[command] ?? `command not found: ${command}. Type help.`
    setLines(current => [
      ...current,
      { id: nextId.current++, kind: 'in', text: raw.trim() },
      { id: nextId.current++, kind: 'out', text: reply }
    ])
    if (command === 'konami' || command === 'sudo make coffee') window.setTimeout(celebrate, 500)
  }

  // `hire` waits for its line to finish typing, then glides to the form and starts the note
  const after = (line: Line) => {
    if (line.text !== COMMANDS.hire) return
    window.setTimeout(() => {
      scrollToTarget('#contact form')
      window.dispatchEvent(
        new CustomEvent('sd:prefill', { detail: { message: 'Hi Darsh and Ayush, I would like to hire Shivam Dynamic for ' } })
      )
    }, 350)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    run(value)
    setValue('')
  }

  const keys = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      const next = Math.max(-1, Math.min(history.current.length - 1, cursor.current + (event.key === 'ArrowUp' ? 1 : -1)))
      cursor.current = next
      setValue(next === -1 ? '' : history.current[next])
    }
    if (event.key === 'Tab' && value) {
      const match = NAMES.find(name => name.startsWith(value.toLowerCase()))
      if (match) {
        event.preventDefault()
        setValue(match)
      }
    }
  }

  return (
    <section id='lab' data-sb-theme='paper' data-sb-label='Lab' aria-labelledby='lab-title' className='bg-paper relative overflow-hidden py-24 sm:py-32'>
      <div className='mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:px-[clamp(48px,5.9vw,112px)]'>
        <div className='relative'>
          <p className='text-label text-sm'>Lab</p>
          <SplitReveal text='A terminal for the curious.' className='font-display mt-2 text-[clamp(3rem,6.4vw,6.4rem)] leading-[0.88] font-black' />
          <h2 id='lab-title' className='sr-only'>
            Lab
          </h2>
          <p className='text-muted mt-6 max-w-[40ch] text-[1.02rem] leading-[1.8]'>
            Engineers built this site, so there is a command line in it. Ask it anything on the list, or try to make it brew something.
          </p>
          <div className='text-label mt-8 hidden items-center gap-3 text-sm lg:flex'>
            try <code className='text-ink font-bold'>sudo make coffee</code>
            <Doodle kind='arrow' className='w-20' delay={0.3} />
          </div>
        </div>

        <div>
          <div
            className='overflow-hidden rounded-[8px] bg-[#1f1b16] text-[#f1ebe1] shadow-[0_40px_80px_-40px_rgb(30_20_10/0.8)] ring-1 ring-black/10 transition-shadow focus-within:ring-[3px] focus-within:ring-[#ffae21]/70'
            onClick={() => input.current?.focus({ preventScroll: true })}
          >
            <div className='flex items-center gap-2 border-b border-white/10 px-4 py-3'>
              <span className='size-3 rounded-full bg-[#cf5f4c]' />
              <span className='size-3 rounded-full bg-[#ffae21]' />
              <span className='size-3 rounded-full bg-[#5a9a4e]' />
              <span className='ml-3 text-xs text-white/50'>guest@shivam-dynamic: ~/lab</span>
            </div>
            <div
              ref={screen}
              data-lenis-prevent
              role='log'
              aria-live='polite'
              className='sd-thin-scroll sd-thin-scroll--ink h-[min(420px,60vh)] overflow-y-auto px-5 py-4 text-[13.5px] leading-[1.7] whitespace-pre-wrap sm:text-[14.5px]'
            >
              {lines.map(line =>
                line.kind === 'in' ? (
                  <p key={line.id} className='mt-3'>
                    <span className='text-[#ffae21]'>guest@sd</span>
                    <span className='text-white/50'>:~$ </span>
                    {line.text}
                  </p>
                ) : (
                  <p key={line.id} className='text-[#f1ebe1]/85'>
                    <Typed text={line.text} onTick={toBottom} onDone={() => after(line)} />
                  </p>
                )
              )}
              <form onSubmit={submit} className='mt-3 flex items-center'>
                <label htmlFor='lab-input' className='shrink-0'>
                  <span className='text-[#ffae21]'>guest@sd</span>
                  <span className='text-white/50'>:~$&nbsp;</span>
                  <span className='sr-only'>Command</span>
                </label>
                <input
                  id='lab-input'
                  ref={input}
                  value={value}
                  onChange={event => setValue(event.target.value)}
                  onKeyDown={keys}
                  autoComplete='off'
                  autoCapitalize='off'
                  spellCheck={false}
                  className='min-w-0 flex-1 bg-transparent caret-[#ffae21] outline-none'
                />
              </form>
            </div>
          </div>
          <div className='mt-4 flex flex-wrap gap-2'>
            {CHIPS.map(chip => (
              <button
                key={chip}
                type='button'
                onClick={() => run(chip)}
                className='border-ink/25 hover:border-ink hover:bg-ink hover:text-paper rounded-full border px-3 py-1.5 text-xs transition-colors'
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

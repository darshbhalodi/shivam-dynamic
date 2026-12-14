'use client'

import { useEffect, useRef, useState } from 'react'
import Henry, { ExperienceBadge, MarkerHighlight, NoWrap, SoftBreak, type HenryExperience } from '@/components/ui/henry'
import { Preloader } from '@/components/sections/preloader'
import { PARTNERS, PartnerPortrait } from '@/components/sections/partner-portrait'
import { setScrollLock } from '@/components/smooth-scroll'

const DARSH: HenryExperience = {
  label: 'Darsh Bhalodi',
  role: 'Co-founder · Engineer',
  period: '2023 – Present',
  chip: 'bg-nb-tag-startup',
  dot: 'bg-nb-dot-startup'
}

const AYUSH: HenryExperience = {
  label: 'Ayush Kavathiya',
  role: 'Co-founder · Engineer',
  period: '2023 – Present',
  chip: 'bg-nb-tag-studio',
  dot: 'bg-nb-dot-studio'
}

const SERVICES: HenryExperience = {
  label: 'all online services',
  role: 'Graphics · Web · Apps · Software',
  period: '3+ years',
  chip: 'bg-nb-tag-freelance',
  dot: 'bg-nb-dot-freelance'
}

const NAV = [
  { label: 'Home', key: 'h', href: '#home', current: true },
  { label: 'Services', key: 's', href: '#services' },
  { label: 'Work', key: 'w', href: '#work' },
  { label: 'Lab', key: 'l', href: '#lab' },
  { label: 'Contact', key: 'c', href: '#contact' }
]

const AVATARS = [
  { src: '/team/darsh.webp', alt: 'Darsh Bhalodi' },
  { src: '/team/ayush.webp', alt: 'Ayush Kavathiya' }
]

const [DARSH_FIG, AYUSH_FIG] = PARTNERS

/** True once Henry's greeting has docked into the nav, so the figures draw after the headline lands. */
function useDocked(wrapRef: React.RefObject<HTMLElement | null>, run: number) {
  const [docked, setDocked] = useState(false)

  useEffect(() => {
    setDocked(false)
    const wrap = wrapRef.current
    if (!wrap) return
    const check = () => {
      if (wrap.querySelector('section[data-docked]')) setDocked(true)
    }
    check()
    const observer = new MutationObserver(check)
    observer.observe(wrap, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-docked'] })
    return () => observer.disconnect()
  }, [wrapRef, run])

  return docked
}

export function ShivamHero() {
  const wrapRef = useRef<HTMLDivElement>(null)
  // Remounting Henry restarts its typed greeting, so it plays in view once the preloader lifts
  const [run, setRun] = useState(0)
  const docked = useDocked(wrapRef, run)

  // Hold the page on the hero while the greeting types, and let go once it docks into the nav.
  // Only when the hero is on screen (a reload halfway down the page is not held), and never for
  // longer than a few seconds, so a stalled intro can't trap anyone.
  useEffect(() => {
    if (docked || window.scrollY > window.innerHeight * 0.5) {
      setScrollLock('hero-intro', false)
      return
    }
    window.scrollTo(0, 0)
    setScrollLock('hero-intro', true)
    const failsafe = window.setTimeout(() => setScrollLock('hero-intro', false), 9000)
    return () => {
      window.clearTimeout(failsafe)
      setScrollLock('hero-intro', false)
    }
  }, [docked, run])

  return (
    <>
      <Preloader onReveal={played => played && setRun(r => r + 1)} />

      <div id='home' data-sb-theme='paper' data-sb-label='Home' ref={wrapRef} className='sd-hero bg-paper relative overflow-clip'>
        {/* Laptops and up: the partners stand either side of the copy, drawn on the same sheet */}
        <div key={`figures-${run}`} className='pointer-events-none absolute inset-0 hidden lg:block'>
          <PartnerPortrait
            partner={DARSH_FIG}
            side='left'
            reveal='hover'
            play={docked}
            delay={0.55}
            className='absolute bottom-0 left-[-7vw] w-[min(40vw,92dvh)]'
          />
          <PartnerPortrait
            partner={AYUSH_FIG}
            side='right'
            reveal='hover'
            play={docked}
            delay={0.85}
            stamp
            className='absolute right-[-7vw] bottom-0 w-[min(40vw,92dvh)]'
          />
        </div>

        <Henry
          key={`henry-${run}`}
          greeting='Hi, we’re Shivam Dynamic.'
          label='Engineers since 2023'
          status='Taking new projects'
          nav={NAV}
          headline={
            <>
              We engineer <br />
              everything, from <br />
              graphics to <MarkerHighlight>software</MarkerHighlight>
            </>
          }
          description={
            <>
              A two-engineer studio founded by{' '}
              <NoWrap>
                <ExperienceBadge item={DARSH} />
              </NoWrap>{' '}
              and{' '}
              <NoWrap>
                <ExperienceBadge item={AYUSH} />.
              </NoWrap>
              <SoftBreak /> We design brands, build websites and apps, and ship custom software:{' '}
              <NoWrap>
                <ExperienceBadge item={SERVICES} />,
              </NoWrap>{' '}
              under one roof.
            </>
          }
          primaryAction={{ label: 'Start a project', href: '#contact' }}
          secondaryAction={{ label: 'Meet the engineers', href: '#about' }}
          avatars={AVATARS}
          avatarSize={160}
        />

        {/* Phones and tablets: the pair side by side, tap a sketch to see the photo */}
        <div className='nb-paper relative isolate px-3 pb-16 sm:px-10 lg:hidden' style={{ '--nb-grain': 0.45 } as React.CSSProperties}>
          <div className='relative grid grid-cols-2 gap-2 pt-6 sm:gap-8'>
            <PartnerPortrait partner={DARSH_FIG} side='left' reveal='tap' play={docked} delay={0.2} />
            <PartnerPortrait partner={AYUSH_FIG} side='right' reveal='tap' play={docked} delay={0.45} stamp />
          </div>
          <p className='text-muted relative mt-6 text-center text-sm'>Tap a sketch to see the photo.</p>
        </div>
      </div>
    </>
  )
}

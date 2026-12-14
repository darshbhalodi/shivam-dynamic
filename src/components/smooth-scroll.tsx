'use client'

import Lenis from 'lenis'
import { useEffect, type ReactNode } from 'react'

declare global {
  interface Window {
    __lenis?: Lenis
  }
}

const locks = new Set<string>()

function applyLock() {
  const locked = locks.size > 0
  document.documentElement.classList.toggle('sd-locked', locked)
  if (!window.__lenis) return
  if (locked) window.__lenis.stop()
  else window.__lenis.start()
}

/**
 * Holds the page still while something needs the screen (the preloader, the hero's typed intro).
 * Each caller passes its own key, and scrolling returns only once every key is released.
 */
export function setScrollLock(key: string, on: boolean) {
  if (on) locks.add(key)
  else locks.delete(key)
  applyLock()
}

/** Scrolls smoothly to an element, through Lenis when it is running. */
export function scrollToTarget(target: string | HTMLElement) {
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
  if (!el) return
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: -20, duration: 1.4 })
  else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/**
 * Lenis smooth scrolling, started in an effect so the page tree never remounts,
 * and skipped entirely for people who ask for reduced motion.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({ lerp: 0.1, anchors: true, autoRaf: true })
    window.__lenis = lenis
    applyLock()

    return () => {
      lenis.destroy()
      window.__lenis = undefined
    }
  }, [])

  return <>{children}</>
}

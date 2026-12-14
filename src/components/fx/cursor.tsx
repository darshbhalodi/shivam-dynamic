'use client'

import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { useEffect, useState } from 'react'

const QUERY = '(hover: hover) and (pointer: fine) and (min-width: 1024px)'
const INTERACTIVE = 'a[href], button, select, summary, label, [role="button"], [data-cursor="hover"]'

type Mode = 'hidden' | 'default' | 'hover' | 'text'

/**
 * An ink dot with a trailing ring, everywhere except the Henry hero (which draws its own pixel cursor).
 * The ring grows over anything clickable and turns into a label where an element asks for one
 * (data-cursor-label="View" on work, "Drag" on the canvas).
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false)
  const [mode, setMode] = useState<Mode>('hidden')
  const [label, setLabel] = useState<string | null>(null)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const rx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.5 })
  const ry = useSpring(y, { stiffness: 380, damping: 32, mass: 0.5 })

  useEffect(() => {
    const query = window.matchMedia(QUERY)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setEnabled(query.matches && !reduce.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('sd-cursor', enabled)
    if (!enabled) return

    const move = (event: PointerEvent) => {
      x.set(event.clientX)
      y.set(event.clientY)
      const target = event.target as Element | null
      if (!target || target.closest('[data-slot="henry"]')) {
        setMode('hidden')
        setLabel(null)
        return
      }
      if (target.closest('input, textarea, [contenteditable="true"]')) {
        setMode('text')
        setLabel(null)
        return
      }
      const labelled = target.closest('[data-cursor-label]')
      setLabel(labelled?.getAttribute('data-cursor-label') ?? null)
      setMode(target.closest(INTERACTIVE) ? 'hover' : 'default')
    }
    const leave = () => setMode('hidden')

    window.addEventListener('pointermove', move, { passive: true })
    root.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', leave)
      root.classList.remove('sd-cursor')
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const visible = mode !== 'hidden' && mode !== 'text'

  return (
    <div aria-hidden className='pointer-events-none fixed inset-0 z-[95]'>
      {/* Ring and dot invert what is under them, so they read on paper and on blueprint alike */}
      <motion.div className='absolute top-0 left-0 mix-blend-difference' style={{ x: rx, y: ry }}>
        <motion.div
          className='-translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-white'
          animate={{
            width: label ? 0 : mode === 'hover' ? 58 : 34,
            height: label ? 0 : mode === 'hover' ? 58 : 34,
            opacity: visible && !label ? 1 : 0
          }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        />
      </motion.div>
      <motion.div className='absolute top-0 left-0 mix-blend-difference' style={{ x, y }}>
        <motion.div
          className='size-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white'
          animate={{ opacity: visible && !label ? 1 : 0, scale: mode === 'hover' ? 0.5 : 1 }}
        />
      </motion.div>

      <AnimatePresence>
        {visible && label && (
          <motion.div className='absolute top-0 left-0' style={{ x: rx, y: ry }}>
            <motion.div
              key={label}
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: -8 }}
              exit={{ scale: 0, transition: { duration: 0.15 } }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              className='bg-marker text-ink flex size-[74px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[13px] font-bold shadow-[0_6px_20px_-8px_rgb(0_0_0/0.5)]'
            >
              {label}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

'use client'

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue
} from 'motion/react'
import { useRef, type ComponentType } from 'react'
import {
  AppDrawing,
  BrandingDrawing,
  OnlineDrawing,
  SoftwareDrawing,
  UxDrawing,
  WebsiteDrawing
} from '@/components/sections/service-drawings'

type Service = {
  title: string
  summary: string
  items: string[]
  Drawing: ComponentType
}

const SERVICES: Service[] = [
  {
    title: 'Graphic design & branding',
    summary: 'Logos, identities, packaging, social creatives and print. One brand that looks right on a visiting card and on a billboard.',
    items: ['Logo & identity system', 'Packaging & print', 'Social media creatives', 'Brand guidelines'],
    Drawing: BrandingDrawing
  },
  {
    title: 'Website development',
    summary: 'Fast, search-friendly websites, from a one-page launch to a full online store you can update yourself.',
    items: ['Business websites', 'E-commerce stores', 'Landing pages', 'CMS & admin panels'],
    Drawing: WebsiteDrawing
  },
  {
    title: 'Mobile app development',
    summary: 'Android and iOS apps from one codebase, built to feel native and published to both stores.',
    items: ['Android & iOS apps', 'Cross-platform builds', 'Play Store & App Store launch', 'Notifications & analytics'],
    Drawing: AppDrawing
  },
  {
    title: 'Custom software',
    summary: 'Billing, inventory, CRM and ERP: software shaped around how your business actually runs.',
    items: ['Business management systems', 'Dashboards & reports', 'APIs & integrations', 'Workflow automation'],
    Drawing: SoftwareDrawing
  },
  {
    title: 'UI/UX design',
    summary: 'Research, wireframes and prototypes, so the product is easy to use before a line of code is written.',
    items: ['User flows', 'Wireframes', 'Clickable prototypes', 'Design systems'],
    Drawing: UxDrawing
  },
  {
    title: 'Digital & online services',
    summary: 'Everything after launch: hosting, search ranking, social media and the maintenance that keeps it all running.',
    items: ['Domain & hosting', 'SEO & Google Business', 'Social media management', 'Maintenance & support'],
    Drawing: OnlineDrawing
  }
]

const MARQUEE = ['Graphics', 'Branding', 'Websites', 'Apps', 'Software', 'UI/UX', 'SEO', 'Hosting']

const wrap = (min: number, max: number, v: number) => {
  const range = max - min
  return ((((v - min) % range) + range) % range) + min
}

/** A band of type whose speed and direction follow how fast you scroll. */
function VelocityMarquee() {
  const reduce = useReducedMotion()
  const base = useMotionValue(0)
  const { scrollY } = useScroll()
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const factor = useTransform(velocity, [0, 1000], [0, 4], { clamp: false })
  const x = useTransform(base, v => `${wrap(-50, 0, v)}%`)
  const direction = useRef(-1)

  useAnimationFrame((_, delta) => {
    if (reduce) return
    const f = factor.get()
    if (f < 0) direction.current = 1
    else if (f > 0) direction.current = -1
    const move = direction.current * 2.2 * (delta / 1000)
    base.set(base.get() + move + move * Math.abs(f))
  })

  const row = (
    <span className='flex shrink-0 items-center'>
      {MARQUEE.map(word => (
        <span key={word} className='flex items-center'>
          <span className='px-[0.35em]'>{word}</span>
          <svg aria-hidden viewBox='0 0 40 40' className='text-marker size-[0.42em] shrink-0'>
            <path d='M20 0 L24 16 L40 20 L24 24 L20 40 L16 24 L0 20 L16 16 Z' fill='currentColor' />
          </svg>
        </span>
      ))}
    </span>
  )

  return (
    <div
      aria-hidden
      className='border-chalk/30 overflow-hidden border-y py-3 select-none'
    >
      <motion.div
        style={{ x }}
        className='font-display text-chalk flex w-max text-[clamp(3.4rem,11vw,10rem)] leading-[0.95] font-black uppercase'
      >
        {row}
        {row}
      </motion.div>
    </div>
  )
}

/** A drawing sheet: border frame, zone letters, the drawing, and a title block. */
function Sheet({
  service,
  index,
  total,
  progress
}: {
  service: Service
  index: number
  total: number
  progress: MotionValue<number>
}) {
  const reduce = useReducedMotion()
  const target = 1 - (total - 1 - index) * 0.035
  const scale = useTransform(progress, [index / total, 1], [1, reduce ? 1 : target])
  const shade = useTransform(progress, [index / total, 1], [0, reduce ? 0 : (total - 1 - index) * 0.06])
  const { Drawing } = service
  const sheetNo = `${index + 1} of ${total}`

  return (
    <div className='lg:sticky' style={{ top: `calc(7vh + ${index * 16}px)` }}>
      <motion.article
        style={{ scale, transformOrigin: 'top center' }}
        className='bg-paper text-ink relative mx-auto mb-8 overflow-hidden rounded-[3px] shadow-[0_30px_60px_-30px_rgb(5_15_45/0.65)] lg:mb-[10vh] lg:h-[82vh] lg:min-h-[560px]'
        aria-labelledby={`service-${index}`}
      >
        {/* Drawing frame and zone markers */}
        <div aria-hidden className='border-ink/70 pointer-events-none absolute inset-3 border-[1.5px] sm:inset-4' />
        <div aria-hidden className='border-ink/40 pointer-events-none absolute inset-[22px] border sm:inset-[26px]' />
        <div aria-hidden className='text-muted/70 pointer-events-none absolute inset-x-[26px] top-[6px] hidden justify-around text-[10px] sm:top-[8px] sm:flex'>
          {['1', '2', '3', '4', '5', '6'].map(n => (
            <span key={n}>{n}</span>
          ))}
        </div>
        <div aria-hidden className='text-muted/70 pointer-events-none absolute inset-y-[26px] left-[7px] hidden flex-col justify-around text-[10px] sm:left-[9px] sm:flex'>
          {['A', 'B', 'C', 'D'].map(n => (
            <span key={n}>{n}</span>
          ))}
        </div>

        <div className='relative grid h-full gap-6 p-8 sm:p-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 lg:p-14'>
          <div className='flex flex-col'>
            <p className='text-label text-sm'>Sheet {sheetNo}</p>
            <h3
              id={`service-${index}`}
              className='font-display mt-3 text-[clamp(2.4rem,4.6vw,4.6rem)] leading-[0.9] font-black'
            >
              {service.title}
            </h3>
            <p className='text-muted mt-5 max-w-[38ch] text-[0.98rem] leading-[1.75]'>{service.summary}</p>
            <ul className='mt-6 space-y-2 text-[0.95rem]'>
              {service.items.map(item => (
                <li key={item} className='flex items-baseline gap-3'>
                  <svg aria-hidden viewBox='0 0 16 16' className='text-blueprint size-3 shrink-0 translate-y-[1px]'>
                    <path d='M2 9 L6 13 L14 3' fill='none' stroke='currentColor' strokeWidth='2.2' strokeLinecap='round' strokeLinejoin='round' />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className='relative flex min-h-[240px] flex-col'>
            <div className='relative flex-1'>
              <Drawing />
            </div>

            {/* Title block, bottom right as on any engineering drawing */}
            <dl className='border-ink/70 mt-4 grid grid-cols-3 self-end border text-[11px] leading-tight sm:w-[360px]'>
              <div className='border-ink/40 col-span-3 border-b px-2 py-1.5'>
                <dt className='text-muted'>Drawing</dt>
                <dd className='font-bold'>{service.title}</dd>
              </div>
              <div className='border-ink/40 border-r px-2 py-1.5'>
                <dt className='text-muted'>Drawn</dt>
                <dd>DB</dd>
              </div>
              <div className='border-ink/40 border-r px-2 py-1.5'>
                <dt className='text-muted'>Checked</dt>
                <dd>AK</dd>
              </div>
              <div className='px-2 py-1.5'>
                <dt className='text-muted'>Sheet</dt>
                <dd>{sheetNo}</dd>
              </div>
            </dl>
          </div>
        </div>

        <motion.div aria-hidden style={{ opacity: shade }} className='bg-blueprint-deep pointer-events-none absolute inset-0' />
      </motion.article>
    </div>
  )
}

export function Services() {
  const stackRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ['start start', 'end end'] })

  return (
    <section id='services' data-sb-theme='blueprint' data-sb-label='Services' aria-labelledby='services-title' className='bg-blueprint text-chalk relative'>
      <div aria-hidden className='bp-grid pointer-events-none absolute inset-0' />

      <div className='relative mx-auto max-w-[1500px] px-5 pt-24 sm:px-10 lg:px-[clamp(48px,5.9vw,112px)]'>
        <div className='grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end'>
          <h2 id='services-title' className='font-display text-[clamp(3rem,8vw,8.5rem)] leading-[0.85] font-black'>
            Six drawings, one studio.
          </h2>
          <p className='text-chalk/80 max-w-[44ch] text-[1.02rem] leading-[1.8] lg:pb-3'>
            Everything a business needs to get online, designed and built by the same two engineers. No hand-offs between
            agencies, no lost details.
          </p>
        </div>
      </div>

      <div className='relative mt-14'>
        <VelocityMarquee />
      </div>

      <div ref={stackRef} className='relative mx-auto max-w-[1340px] px-4 pt-16 pb-10 sm:px-8 lg:pb-0'>
        {SERVICES.map((service, index) => (
          <Sheet key={service.title} service={service} index={index} total={SERVICES.length} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  )
}

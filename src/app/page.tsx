import { BlueprintShift } from '@/components/sections/blueprint-shift'
import { Services } from '@/components/sections/services'
import { ShivamHero } from '@/components/sections/shivam-hero'
import { SealMark } from '@/components/seal-mark'

const PARTNERS = [
  { name: 'Darsh Bhalodi', email: 'darshbhalodi9@gmail.com', phone: '+91 70960 80230', tel: '+917096080230' },
  { name: 'Ayush Kavathiya', email: 'ayushkavathiya322@gmail.com', phone: '+91 92270 98500', tel: '+919227098500' }
]

export default function Home() {
  return (
    <>
      <ShivamHero />
      <BlueprintShift />
      <Services />

      <footer id='contact' className='bg-blueprint-deep text-chalk relative overflow-hidden'>
        <div aria-hidden className='bp-grid pointer-events-none absolute inset-0 opacity-50' />
        <div className='relative mx-auto grid max-w-[1500px] gap-12 px-5 py-20 sm:px-10 lg:grid-cols-[auto_1fr] lg:items-center lg:px-[clamp(48px,5.9vw,112px)]'>
          <SealMark ink='#eef2ff' paper='#142c6b' className='w-40 sm:w-52' title='Shivam Dynamic seal' />
          <div>
            <h2 className='font-display text-[clamp(2.6rem,6vw,6rem)] leading-[0.9] font-black'>
              Tell us what you want to build.
            </h2>
            <ul className='mt-10 grid gap-8 sm:grid-cols-2'>
              {PARTNERS.map(partner => (
                <li key={partner.name}>
                  <p className='font-bold'>{partner.name}</p>
                  <p className='text-chalk/70 text-sm'>Co-founder · Engineer</p>
                  <div className='mt-3 flex flex-col gap-1.5'>
                    <a className='hover:text-marker w-fit underline-offset-4 hover:underline' href={`mailto:${partner.email}`}>
                      {partner.email}
                    </a>
                    <a className='hover:text-marker w-fit underline-offset-4 hover:underline' href={`tel:${partner.tel}`}>
                      {partner.phone}
                    </a>
                    <a
                      className='hover:text-marker w-fit underline-offset-4 hover:underline'
                      href={`https://wa.me/${partner.tel.replace('+', '')}`}
                      target='_blank'
                      rel='noreferrer'
                    >
                      WhatsApp
                    </a>
                  </div>
                </li>
              ))}
            </ul>
            <p className='text-chalk/60 mt-14 text-sm'>© 2026 Shivam Dynamic. Engineered since 2023.</p>
          </div>
        </div>
      </footer>
    </>
  )
}

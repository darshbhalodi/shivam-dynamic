import type { Metadata, Viewport } from 'next'
import { Big_Shoulders, Courier_Prime } from 'next/font/google'
import { SmoothScroll } from '@/components/smooth-scroll'
import { Cursor } from '@/components/fx/cursor'
import { SoundToggle } from '@/components/fx/effects'
import { Scrollbar } from '@/components/fx/scrollbar'
import { Konami } from '@/components/fx/konami'
import './globals.css'

const courier = Courier_Prime({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-courier',
  display: 'swap'
})

const shoulders = Big_Shoulders({
  weight: ['700', '900'],
  subsets: ['latin'],
  variable: '--font-shoulders',
  display: 'swap'
})

export const metadata: Metadata = {
  metadataBase: new URL('https://shivamdynamic.com'),
  title: 'Shivam Dynamic | Graphics, Websites, Apps & Software',
  description:
    'Shivam Dynamic is an engineering studio founded in 2023 by Darsh Bhalodi and Ayush Kavathiya. Graphic design, branding, websites, mobile apps, custom software and online services, end to end.',
  openGraph: {
    title: 'Shivam Dynamic',
    description: 'Graphics to software, engineered since 2023.',
    type: 'website'
  }
}

export const viewport: Viewport = {
  themeColor: '#f1ebe1'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en' className={`${courier.variable} ${shoulders.variable}`}>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
        {/* Paper grain over the whole site */}
        <div aria-hidden className='sd-grain' />
        <Scrollbar />
        <SoundToggle />
        <Cursor />
        <Konami />
      </body>
    </html>
  )
}

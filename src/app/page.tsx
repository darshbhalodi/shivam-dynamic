import { About } from '@/components/sections/about'
import { BlueprintShift } from '@/components/sections/blueprint-shift'
import { Contact } from '@/components/sections/contact'
import { Footer } from '@/components/sections/footer'
import { Lab } from '@/components/sections/lab'
import { Process } from '@/components/sections/process'
import { Services } from '@/components/sections/services'
import { ShivamHero } from '@/components/sections/shivam-hero'
import { Stats } from '@/components/sections/stats'
import { Work } from '@/components/sections/work'

export default function Home() {
  return (
    <>
      <ShivamHero />
      <BlueprintShift />
      <Services />
      <Stats />
      <About />
      <Process />
      <Work />
      <Lab />
      <Contact />
      <Footer />
    </>
  )
}

import { Suspense } from 'react'
import { Hero } from '../components/Hero'
import { Destinations } from '../components/Destinations'
import { CustomTrip } from '../components/CustomTrip'
import { HowItWorks } from '../components/HowItWorks'
import { About } from '../components/About'
import { VisionPopup } from '../components/VisionPopup'
import { EventsBanner } from '../components/EventsBanner'
import { Testimonials } from '../components/Testimonials'
import { tr } from '../lib/lang'

export default function Home() {
  return (
    <>
      <Hero
        image={{ desktop: '/imgs/hero-desktop.webp', mobile: '/imgs/hero-mobile.webp' }}
        cutout={{ desktop: '/imgs/hero-cutout-desktop-t.webp', mobile: '/imgs/hero-cutout-mobile-t.webp' }}
      />
      <Suspense fallback={<p className="iv-loading" role="status">{tr('Loading...')}</p>}><Destinations /><CustomTrip /></Suspense>
      <HowItWorks />
      <About />
      <EventsBanner />
      <Testimonials />
      <VisionPopup />
    </>
  )
}

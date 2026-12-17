import { Suspense } from 'react'
import { Hero } from '../components/Hero'
import { Destinations } from '../components/Destinations'
import { CustomTrip } from '../components/CustomTrip'
import { HowItWorks } from '../components/HowItWorks'
import { Gallery } from '../components/Gallery'
import { OfferBar } from '../components/OfferBar'
import { VisionPopup } from '../components/VisionPopup'
import { EventsBanner } from '../components/EventsBanner'
import { Testimonials } from '../components/Testimonials'
import { tr } from '../lib/lang'

export default function Home() {
  return (
    <>
      <Hero />
      <Suspense fallback={<p className="iv-loading" role="status">{tr('Loading...')}</p>}><Destinations /><CustomTrip /></Suspense>
      <HowItWorks />
      <Gallery />
      <OfferBar />
      <EventsBanner />
      <Testimonials />
      <VisionPopup />
    </>
  )
}

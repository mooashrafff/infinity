import { Suspense } from 'react'
import { Hero } from '../components/Hero'
import { Community, HomePartners, OurWork, Together, WhatWeDo, WhoWeAre } from '../components/HomeSections'
import { OfferBar } from '../components/OfferBar'
import { Testimonials } from '../components/Testimonials'

export default function Home() {
  return (
    <>
      <Hero />
      <WhoWeAre />
      <WhatWeDo />
      {/* what we did, then who trusted us, then the people, then what they say */}
      <Suspense fallback={null}>
        <OurWork />
        <HomePartners />
        <OfferBar />
        <Community />
      </Suspense>
      <Testimonials />
      <Together />
    </>
  )
}

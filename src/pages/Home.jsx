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
      <Suspense fallback={null}>
        <OurWork />
        <OfferBar />
        <Community />
      </Suspense>
      <Testimonials />
      <HomePartners />
      <Together />
    </>
  )
}

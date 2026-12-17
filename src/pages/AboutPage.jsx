import { Suspense } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Lines } from '../components/Lines'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { Headline } from '../components/Headline'
import { Button } from '../components/Button'
import ScrollExpand from '../components/ScrollExpand'
import { Vision } from '../components/Vision'
import { Team } from '../components/Team'
import { Values } from '../components/Values'
import { Numbers } from '../components/Numbers'
import { Gallery } from '../components/Gallery'
import { Faq } from '../components/Faq'
import { CtaBanner } from '../components/CtaBanner'
import { tr } from '../lib/lang'

// where the built-in photos are cropped; photos chosen in the admin are centred
const crop = { '/imgs/hero.jpeg': '58% 50%', '/imgs/about-sunset.jpg': '50% 70%', '/imgs/about-group.jpg': '50% 60%' }

export default function AboutPage() {
  const intro = useContent('about_intro')
  const big = useContent('about_photo')
  if (useLocation().hash === '#partners') return <Navigate to="/partners" replace /> // links shared before the partners part moved
  return (
    <>
      <section className="iv-abouthero">
        <div className="iv-abouthero__photos" aria-hidden="true">
          {intro.photos.slice(0, 4).map((p, i) => <img key={i} src={photo(p)} alt="" style={{ objectPosition: crop[p] }} />)}
        </div>
        <div className="iv-abouthero__text">
          <Headline as="h1" size="xl" kicker={intro.kicker}>{intro.title}<span className="iv-dot">.</span></Headline>
          <p className="body-l">
            {intro.text}
          </p>
          <Button variant="primary" href="/our-journey">{tr('Our Journey')}</Button>
        </div>
      </section>
      {!big.hidden && <ScrollExpand
        className="iv-expand"
        src={photo(big.photo)}
        alt=""
        title={big.title}
        scrollHint={tr('Scroll')}
        useWindowScroll
      >
        <Headline as="h2" size="l" tone="white"><Lines text={big.heading} /></Headline>
        <p className="body-l iv-expand__text">{big.text}</p>
      </ScrollExpand>}
      <Vision />
      <Team />
      <Values />
      <Numbers />
      <Gallery />
      <Faq />
      <Suspense fallback={null}><CtaBanner /></Suspense>
    </>
  )
}

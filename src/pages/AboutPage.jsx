import { Navigate, useLocation } from 'react-router-dom'
import { Lines } from '../components/Lines'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { Headline } from '../components/Headline'
import { Button } from '../components/Button'
import ScrollExpand from '../components/ScrollExpand'
import { Vision } from '../components/Vision'
import { Team } from '../components/Team'
import { Numbers } from '../components/Numbers'
import { CtaBanner } from '../components/CtaBanner'
import { tr } from '../lib/lang'

// where the built-in photos are cropped; photos chosen in the admin are centred
const crop = { '/imgs/hero.jpeg': '58% 50%', '/imgs/about-sunset.jpg': '50% 70%', '/imgs/about-group.jpg': '50% 60%' }

// what the built-in photos show; a photo chosen in the admin gets a general description
const about = (p, n) => ({
  '/imgs/hero.jpeg': tr('A traveler with a snorkel mask by the sea'),
  '/imgs/about-sunset.jpg': tr('Sunset over the sea and the mountains'),
  '/imgs/about-group.jpg': tr('An Infinity Vibes group in the desert with a 4x4 car'),
}[p] ?? tr('{name}, photo {n}', { name: tr('Infinity Vibes trips and events'), n }))

export default function AboutPage() {
  const intro = useContent('about_intro')
  const big = useContent('about_photo')
  const [about1, about2] = tr('About Us').split(' ') // the second word is bold, like on the contact page
  if (useLocation().hash === '#partners') return <Navigate to="/partners" replace /> // links shared before the partners part moved
  return (
    <>
      <div className="iv-abouttitle">
        <Headline as="h1" size="xl" kicker={about1}>{about2}<span className="iv-dot">.</span></Headline>
      </div>
      <section className="iv-abouthero">
        <div className="iv-abouthero__photos">
          {intro.photos.slice(0, 4).map((p, i) => <img key={i} src={photo(p)} alt={about(p, i + 1)} style={{ objectPosition: crop[p] }} />)}
        </div>
        <div className="iv-abouthero__text">
          <Headline as="h2" size="xl" kicker={intro.kicker}>{intro.title}<span className="iv-dot">.</span></Headline>
          <p className="body-l">
            {intro.text}
          </p>
          <Button variant="primary" href="/our-journey">{tr('Our Journey')}</Button>
        </div>
      </section>
      {!big.hidden && <ScrollExpand
        className="iv-expand"
        src={photo(big.photo)}
        alt={about(big.photo, 1)}
        title={big.title}
        scrollHint={tr('Scroll')}
        useWindowScroll
      >
        <Headline as="h2" size="l" tone="white"><Lines text={big.heading} /></Headline>
        <p className="body-l iv-expand__text">{big.text}</p>
      </ScrollExpand>}
      <Vision />
      <Team />
      <Numbers />
      {/* the questions themselves live on /faq; here only the way there */}
      <section className="iv-aboutfaq">
        <Headline as="h2" size="m">{tr('Have questions?')}</Headline>
        <p className="body-l">{tr('Trips, events, payments and partnerships: the answers are all in one place.')}</p>
        <Button variant="primary" href="/faq">{tr('See the FAQ')}</Button>
      </section>
      <CtaBanner />
    </>
  )
}

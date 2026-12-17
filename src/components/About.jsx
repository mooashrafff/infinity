import { Headline } from './Headline'
import { OfferBar } from './OfferBar'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'

export function About() {
  const c = useContent('home_about')
  if (c.hidden) return <section className="iv-about iv-about--offer"><OfferBar /></section>
  return (
    <section className="iv-about" id="about-us" aria-label={tr('About Infinity Vibes')}>
      <img className="iv-about__photo" src={photo(c.photo)} alt="" />
      <div className="iv-about__text">
        <Headline as="h2" size="l" className="iv-about__mtitle">{c.line1} {c.line2} {c.line3}<span className="iv-dot">.</span></Headline>
        <div className="iv-about__row">
          <Headline as="div" size="l">{c.line1}</Headline>
          <p className="body">{c.text1}</p>
        </div>
        <Headline as="div" size="l">{c.line2}</Headline>
        <div className="iv-about__row iv-about__row--end">
          <p className="body">{c.text2}</p>
          <Headline as="div" size="l">{c.line3}<span className="iv-dot">.</span></Headline>
        </div>
      </div>
      <OfferBar />
    </section>
  )
}

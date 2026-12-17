import { Headline } from './Headline'
import { Button } from './Button'
import { Lines } from './Lines'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'

// The built-in look: brand blue, a lime star, and the team cut out of their photo (transparent, so it works on both sides for Arabic).
// A photo chosen in the admin replaces all of that and fills the box.
export function Hero() {
  const c = useContent('hero')
  return (
    <section className={`iv-hero ${c.photo ? 'iv-hero--photo' : 'iv-hero--team'}`} style={c.photo ? { '--hero': `url(${photo(c.photo)})` } : undefined}>
      <Headline size="xl" tone="white" className="iv-hero__title"><Lines text={c.title} /></Headline>
      {!c.photo && (
        <>
          <svg className="iv-hero__spark" viewBox="0 0 100 100" aria-hidden="true">
            <path d="M50 0C54 32 68 46 100 50C68 54 54 68 50 100C46 68 32 54 0 50C32 46 46 32 50 0Z" />
          </svg>
          <img className="iv-hero__team" src="/imgs/hero-team.webp" width="1360" height="896" fetchPriority="high" alt={tr('The Infinity Vibes team')} />
        </>
      )}
      <div className="iv-hero__content">
        <p className="body-l iv-hero__sub">
          {c.text}
        </p>
        <div className="iv-hero__actions">
          <Button variant="highlight" href="/destinations">{tr('Book a trip')}</Button>
          <Button variant="outline" href="#how-it-works" className="iv-btn--on-blue">{tr('How it works')}</Button>
        </div>
      </div>
    </section>
  )
}

import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Headline } from './Headline'
import { Button } from './Button'
import { Lines } from './Lines'
import { servicePages } from '../data/links'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'

// The built-in look: brand blue, a lime star and the team cut out of their photo. A photo chosen in the admin replaces it and fills the box.
// The last line of the title is lime. The card at the bottom names the three services (texts of "What we do"), phones get one line with short names.
export function Hero() {
  const c = useContent('hero')
  const services = useContent('home_services')
  const lines = c.title.split('\n')
  return (
    <section className={`iv-hero${c.photo ? ' iv-hero--photo' : ''}`} style={c.photo ? { '--hero': `url(${photo(c.photo)})` } : undefined}>
      <div className="iv-hero__content">
        <Headline size="xl" tone="white" className="iv-hero__title">
          {lines.length > 1 && <><Lines text={lines.slice(0, -1).join('\n')} />{' '}</>}
          <span className="iv-hero__last">{lines.at(-1)}</span>
        </Headline>
        <p className="body-l iv-hero__sub">{c.text}</p>
        <div className="iv-hero__actions">
          <Button variant="highlight" href="/our-journey">{c.button}</Button>
        </div>
      </div>
      {!c.photo && (
        <div className="iv-hero__people">
          <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0C54 32 68 46 100 50C68 54 54 68 50 100C46 68 32 54 0 50C32 46 46 32 50 0Z" /></svg>
          <img src="/imgs/hero-team.webp" width="1360" height="896" fetchPriority="high" alt={tr('The Infinity Vibes team')} />
        </div>
      )}
      <ul className="iv-hero__services">
        {services.items.slice(0, 3).map(({ title }, i) => (
          <li key={i}><Link to={servicePages[i]}><span>{title}</span><b>{[tr('Trips'), tr('Events'), tr('Marketing')][i]}</b><ArrowUpRight size={20} strokeWidth={2.25} aria-hidden="true" /></Link></li>
        ))}
      </ul>
    </section>
  )
}

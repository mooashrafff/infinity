import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Headline } from './Headline'
import { Button } from './Button'
import { Lines } from './Lines'
import tuktuk from '../assets/tuktuk.webp'
import { servicePages } from '../data/links'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'

// the infinity sign, drawn from its middle in one line
const path = 'M200 100C260 20 380 20 380 100S260 180 200 100S20 20 20 100S140 180 200 100Z'

// An endless road: its dashes run and the tuktuk drives along it. All movement is CSS (hero.css), so it starts with the first
// picture of the page. The page is drawn a second time when the app takes over: the tuktuk then carries on from where it was.
function Loop() {
  const [from] = useState(() => (typeof document === 'undefined' ? 0 : document.querySelector('.iv-hero__rider')?.getAnimations?.()[0]?.currentTime ?? 0))
  return (
    <div className="iv-hero__loop" aria-hidden="true">
      <div>
        <svg viewBox="-28 -8 456 216">
          <path className="iv-hero__road" d={path} />
          <path className="iv-hero__dashes" d={path} pathLength="120" />
          {/* one side passes over the other */}
          <path className="iv-hero__edge" d="M183 122L217 78" />
          <path className="iv-hero__road" d="M179 127.5L221 72.5" />
        </svg>
        <div className="iv-hero__rider" style={from ? { '--from': `${-Math.round(from)}ms` } : undefined}><div className="iv-tuk"><img src={tuktuk} alt="" width="2400" height="1920" decoding="sync" /></div></div>
      </div>
    </div>
  )
}

// Brand blue, the title, the infinity line and the buttons to the three services (names of "What we do", short names on phones).
// A photo chosen in the admin goes behind everything, coloured in the brand blue. The last line of the title is lime.
export function Hero() {
  const c = useContent('hero')
  const services = useContent('home_services')
  const lines = c.title.split('\n')
  return (
    <section className="iv-hero">
      {c.photo && <div className="iv-hero__bg"><img src={photo(c.photo)} alt="" fetchPriority="high" /></div>}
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
      <Loop />
      <ul className="iv-hero__services">
        {services.items.slice(0, 3).map(({ title }, i) => (
          <li key={i}>
            <Link to={servicePages[i]}>
              <span>{title}</span><b>{[tr('Trips'), tr('Events'), tr('Marketing')][i]}</b>
              <i><ArrowUpRight aria-hidden="true" /></i>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

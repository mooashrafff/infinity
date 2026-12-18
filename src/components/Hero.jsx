import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Headline } from './Headline'
import { Button } from './Button'
import { Lines } from './Lines'
import { servicePages } from '../data/links'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'
import logo from '../assets/logos/badge-main.png'

// the infinity sign, drawn from its middle in one line
const path = 'M200 100C260 20 380 20 380 100S260 180 200 100S20 20 20 100S140 180 200 100Z'

// The round logo travels along the line. It stands still in the middle for people who turned animations off.
function Loop() {
  const ref = useRef(null)
  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    const set = () => {
      if (!calm.matches) return ref.current?.unpauseAnimations()
      ref.current?.setCurrentTime(0)
      ref.current?.pauseAnimations()
    }
    set()
    calm.addEventListener('change', set)
    return () => calm.removeEventListener('change', set)
  }, [])
  return (
    <svg ref={ref} className="iv-hero__loop" viewBox="-28 -8 456 216" aria-hidden="true">
      <path d={path} />
      <g>
        <circle r="46" />
        <image href={logo} x="-43" y="-43" width="86" height="86" />
        <animateMotion dur="14s" repeatCount="indefinite" path={path} />
      </g>
    </svg>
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

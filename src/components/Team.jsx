import { useEffect, useRef, useState } from 'react'
import { Mail } from 'lucide-react'
import { Headline } from './Headline'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'
import { sampleTeam } from '../data/samples'
import logo from '../assets/logos/wordmark-on-blue.webp'

const initials = (name) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()

// Two straps with the logo printed along them, meeting in a clip. The inner svg cuts the straps off at the clip.
const Lanyard = () => (
  <svg className="iv-team__lanyard" viewBox="0 0 170 126" aria-hidden="true">
    <svg width="170" height="102">
      <g transform="translate(30 0) rotate(61.2)">
        <rect className="iv-team__strap" x="-30" y="-15" width="160" height="30" />
        {[8, 48].map((x) => <image key={x} href={logo} x={x} y="-14" width="38" height="28" />)}
      </g>
      <g transform="translate(85 100) rotate(-61.2)">
        <rect className="iv-team__strap" x="-30" y="-15" width="180" height="30" />
        {[28, 68].map((x) => <image key={x} href={logo} x={x} y="-14" width="38" height="28" />)}
      </g>
    </svg>
    <rect x="65" y="96" width="40" height="12" rx="4" /><rect x="80" y="106" width="10" height="20" rx="5" />
  </svg>
)

// The team as event badges on lanyards: they drop in one by one, sway, and swing when touched.
// Off the site until the first member is added in /admin -> Website -> Meet the team.
export function Team() {
  const { kicker, title, text, items, hidden } = useContent('team')
  const team = items.length ? items : sampleTeam
  const list = useRef(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    if (!list.current) return
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setSeen(true)
      io.disconnect()
    }, { rootMargin: '0px 0px -15% 0px' })
    io.observe(list.current)
    return () => io.disconnect()
  }, [])

  if (hidden || !team.length) return null
  return (
    <section className="iv-team" id="team">
      <div className="iv-team__head">
        <Headline as="h2" size="l" kicker={kicker}>{title}<span className="iv-dot">.</span></Headline>
        {text && <p className="body-l">{text}</p>}
      </div>
      <ul ref={list} className={`iv-team__list${seen ? ' is-in' : ''}`}>
        {team.map((m, i) => (
          <li key={i} style={{ '--i': i }}>
            <div className="iv-team__swing">
              <Lanyard />
              <article className="iv-team__badge">
                <span className="iv-team__slot" aria-hidden="true" />
                <div className="iv-team__photo">{m.photo ? <img src={photo(m.photo)} alt={tr('Photo of {name}', { name: m.name })} loading="lazy" /> : <span aria-hidden="true">{initials(m.name)}</span>}</div>
                <h3>{m.name}</h3>
                <p>{m.title}</p>
                {m.email && (
                  <a className="iv-team__mail" href={`mailto:${m.email}`} aria-label={`${tr('Email')}: ${m.email}`}>
                    <span className="iv-team__address" dir="ltr">{m.email.split('@')[0]}<br />@{m.email.split('@')[1]}</span>
                    <span className="iv-team__short"><Mail size={12} strokeWidth={2.5} aria-hidden="true" />{tr('Mail')}</span>
                  </a>
                )}
              </article>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

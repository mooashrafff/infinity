import { useEffect, useRef, useState } from 'react'
import { Headline } from './Headline'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { sampleTeam } from '../data/samples'

const initials = (name) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()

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
        <Headline as="h2" size="l" tone="white" kicker={kicker}>{title}<span className="iv-dot">.</span></Headline>
        {text && <p className="body-l">{text}</p>}
      </div>
      <ul ref={list} className={`iv-team__list${seen ? ' is-in' : ''}`}>
        {team.map((m, i) => (
          <li key={i} style={{ '--i': i }}>
            <div className="iv-team__swing">
              <svg className="iv-team__lanyard" viewBox="0 0 120 84" aria-hidden="true">
                <path d="M22 0 H38 L66 62 H54 Z" /><path d="M98 0 H82 L54 62 H66 Z" />
                <rect x="51" y="58" width="18" height="10" rx="3" /><rect x="56" y="66" width="8" height="18" rx="4" />
              </svg>
              <article className="iv-team__badge">
                <span className="iv-team__slot" aria-hidden="true" />
                <div className="iv-team__photo">{m.photo ? <img src={photo(m.photo)} alt="" loading="lazy" /> : <span aria-hidden="true">{initials(m.name)}</span>}</div>
                <h3>{m.name}</h3>
                <p>{m.title}</p>
              </article>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

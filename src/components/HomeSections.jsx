import { use, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Bus, Megaphone, Smile } from 'lucide-react'
import { CountUp } from './Numbers'
import { MiniBus } from './MiniBus'
import { JourneyScene } from './JourneyScenes'
import { Headline } from './Headline'
import { BrandCollage } from './BrandCollage'
import { Button } from './Button'
import { Lines } from './Lines'
import { servicePages } from '../data/links'
import { ClientStrip } from './ClientStrip'
import { Ring } from './Barrel'
import { Deck } from './Deck'
import { dates, egp, photo, statusText, tripsPromise } from '../lib/api'
import { useContent, useEvents, waLink } from '../lib/content'
import { path, tr } from '../lib/lang'

// The home page after the hero: who we are, what we do, our work, community, partners, and the closing call.
// The texts are in /admin, Website, Home page.

export function WhoWeAre() {
  const c = useContent('home_who')
  if (c.hidden) return null
  return (
    <section className="iv-who" id="who-we-are">
      <div className="iv-who__text">
        <p className="iv-eyebrow">{c.kicker}</p>
        <Headline as="h2" size="l">{c.title}<span className="iv-dot">.</span></Headline>
        <p className="body-l">{c.text}</p>
        <Link className="iv-who__more" to="/our-journey">{tr('See how we got here')}<ArrowUpRight size={20} strokeWidth={2.25} aria-hidden="true" /></Link>
      </div>
      <ul className="iv-who__doors">
        {c.items.slice(0, 2).map(({ title, body, button }, i) => (
          <li key={i}>
            <Link to={i === 0 ? '/trips' : '/partners'}>
              <h3>{title}</h3>
              <p>{body}</p>
              <span>{button}<ArrowUpRight size={20} strokeWidth={2.25} aria-hidden="true" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

const visual = (src, title) => src
  ? <img className="iv-what__visual" src={photo(src)} alt={title} loading="lazy" />
  : <BrandCollage className="iv-what__visual" />

// Phones: three tilted cards in one line, tapping one shows its text under them. Bigger screens: three columns with everything open.
export function WhatWeDo() {
  const [on, setOn] = useState(0)
  const c = useContent('home_services')
  if (c.hidden) return null
  const items = c.items.slice(0, 3)
  return (
    <section className="iv-what" id="what-we-do">
      <div className="iv-what__head">
        <p className="iv-eyebrow">{c.kicker}</p>
        <Headline as="h2" size="l">{c.title}<span className="iv-dot">.</span></Headline>
      </div>
      <div className="iv-what__fan">
        {items.map(({ photo: src, title }, i) => (
          <button key={i} type="button" aria-label={title} aria-pressed={on === i} aria-controls={`service-${i}`} onClick={() => setOn(i)}>{visual(src, title)}</button>
        ))}
      </div>
      <p className="iv-what__hint">{tr('Tap a card to see more.')}</p>
      <ul className="iv-what__grid">
        {items.map(({ photo: src, title, body, points, button }, i) => (
          <li key={i} id={`service-${i}`} className={on === i ? 'iv-reveal is-on' : 'iv-reveal'}>
            {visual(src, title)}
            <h3>{title}</h3>
            <p>{body}</p>
            <ul>{points.map((x) => <li key={x}>{x}</li>)}</ul>
            <Link to={servicePages[i]}>{button}<ArrowUpRight size={20} strokeWidth={2.25} aria-hidden="true" /></Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

const cover = (src) => src && photo(src)

// Everything we did and do: the trips of /admin first, then the events, then the past trips typed in "Our work"
export function OurWork() {
  const c = useContent('home_work')
  const trips = use(tripsPromise()).slice(0, 4)
  const events = useEvents().slice(0, 5)
  if (c.hidden) return null

  // every event opens its own page, with its own name and text from /admin -> Events
  const eventCards = events.map((e) => ({
    type: 'Event', name: tr(e.short), text: e.card && tr(e.card),
    cover: e.cover, facts: [e.place && tr(e.place), e.guests ? tr('{n} guests', { n: e.guests }) : e.tag && tr(e.tag)], to: e.path, project: true,
  }))
  const tripCards = trips.map((t) => {
    const days = [...new Set(t.options.flatMap((o) => o.departures.map((d) => d.departs_on)))].sort()
    const prices = t.packages.map((p) => p.price).filter((p) => p != null)
    return {
      type: 'Trip', name: t.name, text: t.description, status: t.status, to: `/trips/${t.slug}`,
      cover: t.image ?? t.images[0] ?? '/imgs/about-sunset.jpg',
      facts: [days.length > 0 && dates(days.slice(0, 3)), t.lengths, prices.length > 0 && egp(Math.min(...prices))],
    }
  })
  const past = c.items.map((x) => ({ type: 'Trip', name: x.title, text: x.body, cover: cover(x.photos?.[0]), facts: [] }))
  const cards = [...tripCards, ...eventCards, ...past] // trips first, in their order on the Trips page, then the events
  if (!cards.length) return null

  return (
    <section className="iv-work" id="our-work">
      <div className="iv-work__head">
        <div>
          <p className="iv-eyebrow">{c.kicker}</p>
          <Headline as="h2" size="l" tone="white">{c.title}<span className="iv-dot">.</span></Headline>
        </div>
        <div className="iv-work__all">
          <Button variant="outline" href="/events" className="iv-btn--on-blue">{tr('All events')}</Button>
          <Button variant="outline" href="/trips" className="iv-btn--on-blue">{tr('All trips')}</Button>
        </div>
      </div>
      <Deck cards={cards.map((x, i) => <WorkCard key={i} {...x} />)} />
    </section>
  )
}

// the Our Journey landscape for a trip, found from its address (luxor-aswan -> luxor). Others: Cairo
const places = ['dahab', 'nuweiba', 'siwa', 'sokhna', 'alexandria', 'luxor', 'aswan', 'fayoum', 'white']
const sceneOf = (to = '') => places.find((p) => to.toLowerCase().includes(p)) ?? 'cairo'

// The whole card opens the project or trip on its own page. A past trip is only to look at.
function WorkCard({ type, name, text, status, cover, facts, to, project }) {
  const real = facts.filter(Boolean)
  const action = <>{tr(project ? 'See the project' : 'See the trip')}<ArrowUpRight size={20} strokeWidth={2.25} aria-hidden="true" /></>
  return (
    <article className="iv-work__card" data-name={name}>
      {cover && (
        <div className="iv-work__photos">
          <img src={cover} alt={to && !project ? tr('Infinity Vibes trip to {name}', { name }) : tr('Infinity Vibes in Egypt: {name}', { name })} loading="lazy" />
          <span className={`iv-work__type iv-work__type--${type.toLowerCase()}`}>{tr(type)}</span>
        </div>
      )}
      <div className="iv-work__title">
        <h3>{name}</h3>
        {status && <span className={`iv-status iv-status--${status}`}>{tr(statusText[status])}</span>}
      </div>
      {text && <p>{text}</p>}
      {real.length > 0 && <ul className="iv-work__facts">{real.map((f) => <li key={f}>{f}</li>)}</ul>}
      {/* phones: a little bus drives from Cairo to the trip */}
      {to && !project && (
        <div className="iv-work__route" aria-hidden="true" data-near="">
          <span className="iv-work__scene"><JourneyScene name={sceneOf(to)} /></span>
          <span className="iv-work__sign">{tr('Cairo')}</span>
          <span className="iv-work__sign iv-work__sign--to">{name}</span>
          <span className="iv-work__road"><span className="iv-work__bus"><MiniBus /></span></span>
        </div>
      )}
      {to && <Link className="iv-work__open" to={to} aria-label={`${tr(project ? 'See the project' : 'See the trip')}: ${name}`}>{action}</Link>}
    </article>
  )
}

export function Community() {
  const c = useContent('home_community')
  const gallery = useContent('gallery')
  const events = useContent('events')
  const numbers = useContent('numbers')
  const { number } = useContent('marketing')
  if (c.hidden) return null
  // trips and events in turn, so the ring shows both
  const shots = events.hidden ? [] : events.items.flatMap((e) => e.photos.map((p) => ({ src: photo(p), name: e.name }))).slice(0, 6)
  const own = gallery.photos.map((p) => ({ src: photo(p), name: gallery.title }))
  const ring = Array.from({ length: Math.max(shots.length, own.length) }, (_, i) => [own[i], shots[i]]).flat().filter(Boolean)
  const stats = [...numbers.items.slice(0, 2).map((n) => ({ to: Number(n.to), suffix: n.suffix ?? '', label: n.label })), { to: Number(number), suffix: '+', label: tr('Student marketers') }]
  return (
    <section className="iv-community" id="community">
      <div className="iv-community__head">
        <p className="iv-eyebrow">{c.kicker}</p>
        <Headline as="h2" size="l">{c.title}<span className="iv-dot">.</span></Headline>
        <p className="body-l">{c.text}</p>
        {c.items.length > 0 && <ul className="iv-community__who">{c.items.map((x) => <li key={x}>{x}</li>)}</ul>}
      </div>
      {!gallery.hidden && gallery.photos.length > 0 && (
        <div className="iv-barrel" id="gallery">
          <Ring own={ring} />
          <p className="iv-barrel__hint">{tr('Drag to spin. Tap a photo to see it bigger.')}</p>
        </div>
      )}
      {!numbers.hidden && <dl className="iv-community__stats">{stats.map((s, i) => <Stat key={s.label} {...s} Icon={statIcons[i]} />)}</dl>}
    </section>
  )
}

// a number of Our community: counts up when it comes into view, and again on every tap
const statIcons = [Bus, Smile, Megaphone]
function Stat({ to, suffix, label, Icon }) {
  const [play, setPlay] = useState(0)
  return (
    <div className="iv-stat" onClick={() => setPlay((p) => p + 1)} onMouseEnter={() => setPlay((p) => p + 1)}>
      <dt>{label}</dt>
      <dd>
        <span className="iv-stat__icon" key={`i${play}`} aria-hidden="true"><Icon size={22} strokeWidth={2.25} /></span>
        <CountUp key={play} to={to} suffix={suffix} duration={play ? 900 : 1600} />
      </dd>
    </div>
  )
}

export function HomePartners() {
  return <div className="iv-homeclients"><ClientStrip /></div>
}

export function Together() {
  const c = useContent('home_cta')
  const { whatsapp } = useContent('contact')
  if (c.hidden) return null
  return (
    <section className="iv-together">
      <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0C54 32 68 46 100 50C68 54 54 68 50 100C46 68 32 54 0 50C32 46 46 32 50 0Z" /></svg>
      <Headline as="h2" size="xl"><Lines text={c.title} /></Headline>
      <p className="body-l">{c.text}</p>
      <div>
        <Button href="/partners">{c.button}</Button>
        <Button variant="outline" href={waLink(whatsapp, tr('Hi Infinity Vibes! I have an idea I would like to talk about.'))} target="_blank" rel="noreferrer">{tr('Message us on WhatsApp')}</Button>
      </div>
      <p className="iv-together__more">{tr('Looking for a trip?')} <a href={path('/trips')}>{tr('See all trips')}</a></p>
    </section>
  )
}

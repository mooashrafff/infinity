import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Headline } from './Headline'
import { Popup } from './Popup'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { sampleEvents } from '../data/samples'
import { isAr, tr } from '../lib/lang'

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function EventsSlider() {
  const { items, hidden } = useContent('events')
  const events = items.length ? items : sampleEvents
  const [event, setEvent] = useState(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const track = useRef(null)

  useEffect(() => {
    const el = track.current
    if (!el) return
    const update = () => {
      const x = Math.abs(el.scrollLeft) // negative when the page reads right to left
      setEdge({ start: x < 8, end: x + el.clientWidth > el.scrollWidth - 8 })
    }
    const size = new ResizeObserver(update)
    size.observe(el)
    el.addEventListener('scroll', update, { passive: true })
    return () => {
      size.disconnect()
      el.removeEventListener('scroll', update)
    }
  }, [])

  if (hidden || !events.length) return null
  const slide = (dir) => {
    const card = track.current.firstElementChild
    track.current.scrollBy({ left: (isAr ? -dir : dir) * (card.offsetWidth + 16), behavior: still() ? 'auto' : 'smooth' })
  }

  return (
    <div className="iv-evslider" role="region" aria-label={tr('Our events')}>
      <ul className="iv-evslider__track" ref={track}>
        {events.map((e, i) => (
          <li key={i}>
            <button type="button" className="iv-evslider__card" aria-label={`${e.name}, ${tr('View details')}`} aria-haspopup="dialog" onClick={() => setEvent(e)}>
              {(e.cover || e.photos[0]) && <img src={photo(e.cover || e.photos[0])} alt={tr('Infinity Vibes in Egypt: {name}', { name: e.name })} />}
              <span className="iv-evslider__label"><b>{e.name}</b><small>{tr('View details')}</small></span>
            </button>
          </li>
        ))}
      </ul>
      {!(edge.start && edge.end) && (
        <div className="iv-evslider__nav">
          <button type="button" aria-label={tr('Previous events')} disabled={edge.start} onClick={() => slide(-1)}><ArrowLeft size={22} strokeWidth={2.25} aria-hidden="true" /></button>
          <button type="button" aria-label={tr('Next events')} disabled={edge.end} onClick={() => slide(1)}><ArrowRight size={22} strokeWidth={2.25} aria-hidden="true" /></button>
        </div>
      )}
      {event && <EventDialog event={event} onClose={() => setEvent(null)} />}
    </div>
  )
}

export function EventDialog({ event, onClose }) {
  const { name, client, date, place, guests, photos, about, did } = event
  const facts = [['Client', client], ['Date', date], ['Place', place], ['Guests', guests]].filter(([, v]) => v)
  return (
    <Popup title="event-title" onClose={onClose}>
      {photos.length > 0 && (
        <div className={`iv-evpop__photos${photos.length === 1 ? ' iv-evpop__photos--one' : ''}`} tabIndex={photos.length > 1 ? 0 : undefined} role="group" aria-label={tr('Event photos')}>
          {photos.map((src, i) => <img key={src} src={photo(src)} alt={tr('Infinity Vibes in Egypt: {name}, photo {n}', { name, n: i + 1 })} />)}
        </div>
      )}
      <div className={`iv-evpop__text${photos.length ? '' : ' iv-evpop__text--only'}`}>
        <Headline as="h2" size="m"><span id="event-title">{name}</span><span className="iv-dot">.</span></Headline>
        {facts.length > 0 && <dl>{facts.map(([k, v]) => <div key={k}><dt>{tr(k)}</dt><dd>{v}</dd></div>)}</dl>}
        {about && <p className="body">{about}</p>}
        {did?.length > 0 && <><h3>{tr('What we did')}</h3><ul>{did.map((x) => <li key={x}>{x}</li>)}</ul></>}
      </div>
    </Popup>
  )
}

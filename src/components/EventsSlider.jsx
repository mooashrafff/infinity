import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEvents } from '../lib/content'
import { isAr, tr } from '../lib/lang'

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function EventsSlider() {
  const events = useEvents() // every card opens the page of that event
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

  if (!events.length) return null
  const slide = (dir) => {
    const card = track.current.firstElementChild
    track.current.scrollBy({ left: (isAr ? -dir : dir) * (card.offsetWidth + 16), behavior: still() ? 'auto' : 'smooth' })
  }

  return (
    <div className="iv-evslider" role="region" aria-label={tr('Our events')}>
      <ul className="iv-evslider__track" ref={track}>
        {events.map((ev) => (
          <li key={ev.path}>
            <Link to={ev.path} className="iv-evslider__card" aria-label={`${tr(ev.name)}, ${tr('See the case study')}`}>
              {ev.cover && <img src={ev.cover} alt={tr('Infinity Vibes in Egypt: {name}', { name: tr(ev.name) })} />}
              <span className="iv-evslider__label"><b>{tr(ev.short)}</b><small>{tr('See the case study')}</small></span>
            </Link>
          </li>
        ))}
      </ul>
      {!(edge.start && edge.end) && (
        <div className="iv-evslider__nav">
          <button type="button" aria-label={tr('Previous events')} disabled={edge.start} onClick={() => slide(-1)}><ArrowLeft size={22} strokeWidth={2.25} aria-hidden="true" /></button>
          <button type="button" aria-label={tr('Next events')} disabled={edge.end} onClick={() => slide(1)}><ArrowRight size={22} strokeWidth={2.25} aria-hidden="true" /></button>
        </div>
      )}
    </div>
  )
}

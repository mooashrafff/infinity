import { Headline } from './Headline'
import { useContent } from '../lib/content'

// Reviews typed in the admin (name, trip, text). Shown only once there is one.
// From 3 reviews they move along slowly in a belt (it stops under the mouse or a finger); fewer stay still.
const tones = ['blue', 'lime', 'grey']

function Card({ text, name, trip, i }) {
  return (
    <figure className={`iv-quotes__card iv-quotes__card--${tones[i % 3]}`}>
      <span className="iv-quotes__mark" aria-hidden="true">“</span>
      <blockquote>{text}</blockquote>
      <figcaption>
        <span className="iv-quotes__face" aria-hidden="true">{name.trim().charAt(0)}</span>
        <span><strong>{name}</strong>{trip && <small>{trip}</small>}</span>
      </figcaption>
    </figure>
  )
}

export function Testimonials() {
  const c = useContent('reviews')
  const items = (c.items ?? []).filter((r) => r.text && r.name)
  if (c.hidden || !items.length) return null
  const belt = items.length >= 3
  return (
    <section className="iv-quotes" id="testimonials">
      <Headline as="h2" size="l" kicker={c.kicker}>{c.title}<span className="iv-dot">.</span></Headline>
      <div className={belt ? 'iv-quotes__belt' : 'iv-quotes__grid'}>
        <div className="iv-quotes__track" style={belt ? { '--n': items.length } : undefined}>
          <div className="iv-quotes__group">{items.map((r, i) => <Card key={i} {...r} i={i} />)}</div>
          {belt && <div className="iv-quotes__group" aria-hidden="true">{items.map((r, i) => <Card key={i} {...r} i={i} />)}</div>}
        </div>
      </div>
    </section>
  )
}

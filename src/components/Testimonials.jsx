import { Headline } from './Headline'
import { DatePill } from './DatePill'
import { useContent } from '../lib/content'

// shown only once there are reviews

export function Testimonials() {
  const c = useContent('reviews')
  if (c.hidden || !c.items.length) return null
  return (
    <section className="iv-quotes" id="testimonials">
      <Headline as="h2" size="l" kicker={c.kicker}>{c.title}<span className="iv-dot">.</span></Headline>
      <div className="iv-quotes__grid">
        {c.items.map(({ text, name, trip, tone }, i) => (
          <figure key={i} className={`iv-quotes__card iv-quotes__card--${tone}`}>
            <blockquote className="body-l">{text}</blockquote>
            <figcaption>
              <strong>{name}</strong>
              {trip && <DatePill tone={tone === 'blue' ? 'lime' : 'blue'}>{trip}</DatePill>}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

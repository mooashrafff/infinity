import { Headline } from './Headline'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'

// topic: show one group only, e.g. "Trips" on a trip page
export function Faq({ topic }) {
  const c = useContent('faq')
  const items = topic ? c.items.filter((x) => x.topic === tr(topic)) : c.items
  if (c.hidden || !items.length) return null
  return (
    <section className="iv-faq" id="faq">
      <Headline as="h2" size="l" className="iv-light" kicker={c.kicker}>{c.title}<span className="iv-dot">.</span></Headline>
      {[...new Set(items.map((x) => x.topic))].map((t) => (
        <div key={t} className="iv-faq__list">
          {!topic && <h3 className="iv-faq__topic">{t}</h3>}
          {items.filter((x) => x.topic === t).map(({ q, a }, i) => (
            <details key={i} className="iv-faq__item">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      ))}
    </section>
  )
}

import { Headline } from './Headline'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'

// topic: show one group only, e.g. "Trips" on a trip page, where `first` holds the questions about that trip. page: it is the whole page
export function Faq({ topic, first = [], page }) {
  const c = useContent('faq')
  const items = topic ? [...first.map((x) => ({ ...x, topic: tr(topic) })), ...c.items.filter((x) => x.topic === tr(topic))] : c.items
  if ((c.hidden && !page) || !items.length) return null
  return (
    <section className="iv-faq" id="faq">
      <Headline as={page ? 'h1' : 'h2'} size="l" className="iv-light" kicker={c.kicker}>{c.title}<span className="iv-dot">.</span></Headline>
      {[...new Set(items.map((x) => x.topic))].map((t) => (
        <div key={t} className="iv-faq__list">
          {!topic && <h2 className="iv-faq__topic">{t}</h2>}
          {items.filter((x) => x.topic === t).map(({ q, a }, i) => (
            <details key={i} className="iv-faq__item">
              <summary><h3>{q}</h3></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      ))}
    </section>
  )
}

import { Headline } from './Headline'
import { useContent } from '../lib/content'

export function Values() {
  const c = useContent('values')
  if (c.hidden) return null
  return (
    <section className="iv-values" id="values">
      <Headline as="h2" size="l" className="iv-light">{c.title}<span className="iv-dot">.</span></Headline>
      <div className="iv-values__grid">
        {c.items.map(({ title, body }, i) => (
          <article key={i} className="iv-values__card">
            <span className="iv-values__num">{String(i + 1).padStart(2, '0')}</span>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

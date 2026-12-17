import { Headline } from './Headline'
import { Button } from './Button'
import { useContent } from '../lib/content'
import { Lines } from './Lines'
import { tr } from '../lib/lang'

// the second card is the featured one
export function HowItWorks() {
  const c = useContent('steps')
  if (c.hidden) return null
  return (
    <section className="iv-how" id="how-it-works">
      <div className="iv-how__head">
        <Headline as="h2" size="l" className="iv-light">{c.title}<span className="iv-dot">.</span></Headline>
        <p className="body-l">{c.text}</p>
      </div>
      <ol className="iv-how__grid">
        {c.items.map(({ title, body }, i) => ({ title, body, n: String(i + 1).padStart(2, '0'), featured: i === 1 })).map(({ n, title, body, featured }) => (
          <li key={n} className={`iv-how__card${featured ? ' iv-how__card--featured' : ''}`}>
            {featured && <span className="iv-how__orb" aria-hidden="true" />}
            <span className="iv-how__num">{n}</span>
            <div className="iv-how__text">
              <Headline as="h3" size="s" tone={featured ? 'white' : 'ink'}><Lines text={title} /></Headline>
              {featured && <p className="body">{body}</p>}
              {featured && <Button variant="highlight" href="/destinations">{tr('Book by request')}</Button>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

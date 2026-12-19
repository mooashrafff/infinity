import { Headline } from './Headline'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'

// real photos of brands at our events
export function MarketingProof() {
  const c = useContent('marketing_proof')
  const items = c.items.filter((x) => x.photo)
  if (c.hidden || !items.length) return null
  return (
    <section className="iv-proof">
      <div className="iv-proof__head">
        <Headline as="h2" size="l" kicker={c.kicker}>{c.title}<span className="iv-dot">.</span></Headline>
        <p className="body-l">{c.text}</p>
      </div>
      <ul className="iv-proof__list">
        {items.map(({ photo: src, title }, i) => (
          <li key={i} className="iv-reveal"><figure><img src={photo(src)} alt={title} loading="lazy" /><figcaption>{title}</figcaption></figure></li>
        ))}
      </ul>
    </section>
  )
}

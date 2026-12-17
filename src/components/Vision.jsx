import { Headline } from './Headline'
import { useContent } from '../lib/content'

export function Vision() {
  const c = useContent('vision')
  if (c.hidden) return null
  return (
    <section className="iv-vision" id="our-vision">
      <Headline as="h2" size="l" kicker={c.kicker}>{c.title}<span className="iv-dot">.</span></Headline>
      <p className="body-l">{c.text1}</p>
      <ul className="iv-vision__lines">
        {c.items.map(({ start, end }, i) => <li key={i}>{start} <strong>{end}</strong></li>)}
      </ul>
      <p className="body-l">{c.text2}</p>
      <div className="iv-vision__close">
        <Headline as="p" size="l" kicker={c.close1}>{c.close2}</Headline>
        <p className="caption">{c.sign}</p>
      </div>
    </section>
  )
}

import { Headline } from './Headline'
import { useContent } from '../lib/content'

// every service as a comparison: how a traditional agency does it, crossed out, next to how we do it
export function MarketingServices() {
  const c = useContent('marketing_services')
  if (c.hidden || !c.items.length) return null
  return (
    <section className="iv-ways" id="services">
      <div className="iv-ways__head">
        <Headline as="h2" size="l" kicker={c.kicker}>{c.title}<span className="iv-dot">.</span></Headline>
        <p className="body-l">{c.text}</p>
      </div>
      <ul className="iv-ways__list">
        {c.items.map(({ title, old, ours }, i) => (
          <li key={i}>
            <h3>{title}</h3>
            {old && <p className="iv-ways__old"><span>{c.old_label}</span><s>{old}</s></p>}
            <p className="iv-ways__ours"><span>{c.our_label}</span>{ours}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

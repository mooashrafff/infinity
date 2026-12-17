import { ScanLine, Ticket } from 'lucide-react'
import { Headline } from './Headline'
import { Button } from './Button'
import { useContent, waLink } from '../lib/content'
import { tr } from '../lib/lang'

const icons = [Ticket, ScanLine]

// highlighted on purpose: these systems are sold on their own, not only with our events
export function EventTech() {
  const c = useContent('event_tech')
  const { whatsapp } = useContent('contact')
  if (c.hidden) return null
  return (
    <section className="iv-tech" id="systems">
      <div className="iv-tech__head">
        {c.tag && <span className="iv-tech__tag caption">{c.tag}</span>}
        <Headline as="h2" size="l" kicker={c.kicker}>{c.title}<span className="iv-dot">.</span></Headline>
        <p className="body-l">{c.text}</p>
        <Button href={waLink(whatsapp, tr('Hi Infinity Vibes! I would like to know more about your ticketing and attendance systems.'))} target="_blank" rel="noreferrer">{c.button}</Button>
      </div>
      <ul className="iv-tech__cards">
        {c.items.map(({ title, body }, i) => {
          const Icon = icons[i % icons.length]
          return (
            <li key={i}>
              <span className="iv-tech__icon"><Icon size={26} strokeWidth={2.25} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

import { Headline } from '../components/Headline'
import { MessageCircle } from 'lucide-react'
import { Button } from '../components/Button'
import { EventsSlider } from '../components/EventsSlider'
import { EventTech } from '../components/EventTech'
import { ClientStrip } from '../components/ClientStrip'
import { useContent, waLink } from '../lib/content'
import { path, tr } from '../lib/lang'

export default function EventsPage() {
  const c = useContent('events_page')
  const { whatsapp } = useContent('contact')
  return (
    <section className="iv-events">
      <div className="iv-events__head">
        <Headline as="h1" size="l" kicker={c.kicker}>{c.title}<span className="iv-dot">.</span></Headline>
        <p className="body-l">{c.text}</p>
      </div>
      <EventsSlider />
      <EventTech />
      <ClientStrip />
      <Headline as="h2" size="l" className="iv-events__how">{c.how}<span className="iv-dot">.</span></Headline>
      <ol className="iv-events__grid">
        {c.items.map(({ title, body }, i) => (
          <li key={i} className="iv-events__card">
            <span className="iv-events__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <h3>{title}</h3>
            <p>{body}</p>
          </li>
        ))}
        <li className="iv-events__card iv-events__card--cta">
          <svg className="iv-events__star" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0C54 32 68 46 100 50C68 54 54 68 50 100C46 68 32 54 0 50C32 46 46 32 50 0Z" /></svg>
          <div>
            <h3>{c.cta}</h3>
            <p>{tr('Tell us your idea and the date. We plan the rest with you.')}</p>
          </div>
          <Button variant="highlight" href={waLink(whatsapp, tr('Hi Infinity Vibes! I would like to plan an event with you.'))} target="_blank" rel="noreferrer">
            <MessageCircle size={20} strokeWidth={2.25} aria-hidden="true" />{c.button}
          </Button>
          <p className="iv-events__brands">{tr('Are you a brand?')} <a href={path('/partners')}>{tr('Sponsor an event or partner with us')}</a></p>
        </li>
      </ol>
    </section>
  )
}

import { Headline } from '../components/Headline'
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
        <Headline as="h1" size="xl" kicker={c.kicker}>{c.title}<span className="iv-dot">.</span></Headline>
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
          <h3>{c.cta}</h3>
          <Button variant="highlight" href={waLink(whatsapp, tr('Hi Infinity Vibes! I would like to plan an event with you.'))} target="_blank" rel="noreferrer">{c.button}</Button>
        </li>
      </ol>
      <p className="iv-events__brands body-l">{tr('Are you a brand?')} <a href={path('/marketing#partners')}>{tr('Sponsor an event or partner with us')}</a></p>
    </section>
  )
}

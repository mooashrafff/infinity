import { Headline } from './Headline'
import { Button } from './Button'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'

export function EventsBanner() {
  const c = useContent('events_banner')
  if (c.hidden) return null
  return (
    <section className="iv-eventsbar" aria-label={tr('Events')}>
      <div>
        <Headline as="h2" size="l" tone="white">{c.title}<span className="iv-dot">.</span></Headline>
        <p className="body-l">{c.text}</p>
      </div>
      <Button variant="highlight" href="/events">{c.button}</Button>
    </section>
  )
}

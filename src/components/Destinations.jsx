import { Headline } from './Headline'
import { Button } from './Button'
import { DestinationCard } from './DestinationCard'
import { use } from 'react'
import { tripsPromise } from '../lib/api'
import { tr } from '../lib/lang'

export function Destinations() {
  const destinations = use(tripsPromise())
  return (
    <section className="iv-dest" id="destinations">
      <Headline as="h2" size="l" kicker={tr('Now booking')}>{tr('Active destinations')}<span className="iv-dot">.</span></Headline>
      <Button variant="outline" href="/destinations" className="iv-dest__more">{tr('Show all')}</Button>
      <div className="iv-dest__grid">
        {destinations.map((d) => <DestinationCard key={d.slug} {...d} />)}
      </div>
    </section>
  )
}

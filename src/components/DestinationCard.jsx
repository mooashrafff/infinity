import { Headline } from './Headline'
import { Button } from './Button'
import { day, egp, nextDeparture } from '../lib/api'
import { tr } from '../lib/lang'

// Phones: name and button on top of the photo. Wide screens: photo on top, details underneath (see destinations.css)
// ponytail: sunset placeholder until a trip sets `cover_image` in Supabase
export function DestinationCard({ name, slug, tone, image = '/imgs/about-sunset.jpg', description, options, packages }) {
  const lengths = [...new Set(options.map((o) => o.length))]
  const prices = packages.map((p) => p.price).filter((p) => p != null)
  const from = new Set(prices).size > 1 ? `${tr('From')} ` : ''
  const next = nextDeparture({ options })
  const text = description || (next ? tr('Next trip: {date}', { date: day(next.date) }) : tr('New dates coming soon'))
  return (
    <article className={`iv-dest__card iv-dest__card--${tone}`}>
      <div className="iv-dest__photo">
        <img src={image} alt="" />
        {lengths.length > 0 && <ul className="iv-dest__lengths">{lengths.map((l) => <li key={l}>{l}</li>)}</ul>}
      </div>
      <Headline as="h3" size="m">{name}</Headline>
      <p className="iv-dest__price">{prices.length ? <>{from}{egp(Math.min(...prices))}</> : tr('Price on request')}</p>
      <p className="iv-dest__text">{text}</p>
      <Button variant="outline" className="iv-btn--on-blue iv-dest__book" href={`/destinations/${slug}`} aria-label={`${tr('Book now')}: ${name}`}>{tr('Book now')}</Button>
      <Button variant="outline" className="iv-dest__view" href={`/destinations/${slug}`} aria-label={`${tr('View details')}: ${name}`}>{tr('View details')}</Button>
    </article>
  )
}

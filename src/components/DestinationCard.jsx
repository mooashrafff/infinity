import { CalendarDays } from 'lucide-react'
import { Headline } from './Headline'
import { Button } from './Button'
import { dates, egp, statusText } from '../lib/api'
import { tr } from '../lib/lang'

// The "View details" link covers the whole card, "Book now" is only its look on phones.
// Phones: name and button on top of the photo. Wide screens: photo on top, details underneath (see destinations.css)
// ponytail: sunset placeholder until a trip sets `cover_image` in Supabase
export function DestinationCard({ name, slug, tone, image = '/imgs/about-sunset.jpg', description, options, packages, status }) {
  const lengths = [...new Set(options.map((o) => o.length))]
  const prices = packages.map((p) => p.price).filter((p) => p != null)
  const from = new Set(prices).size > 1 ? `${tr('From')} ` : ''
  const book = tr(status === 'full' ? 'Details' : 'Book now')
  const all = [...new Set(options.flatMap((o) => o.departures.map((d) => d.departs_on)))].sort()
  return (
    <article className={`iv-dest__card iv-dest__card--${tone}`}>
      <div className="iv-dest__photo">
        <img src={image} alt={tr('Infinity Vibes trip to {name}', { name })} />
        {lengths.length > 0 && <ul className="iv-dest__lengths">{lengths.map((l) => <li key={l}>{l}</li>)}</ul>}
        <span className={`iv-status iv-status--${status}`}>{tr(statusText[status])}</span>
      </div>
      <Headline as="h3" size="m">{name}</Headline>
      <p className="iv-dest__price">{prices.length ? <>{from}{egp(Math.min(...prices))}</> : tr('Price on request')}</p>
      {all.length > 0 && <p className="iv-dest__when"><CalendarDays size={18} strokeWidth={2.25} aria-hidden="true" />{dates(all.slice(0, 3), 'short')}{all.length > 3 && ` +${all.length - 3}`}</p>}
      {description && <p className="iv-dest__text">{description}</p>}
      <span className="iv-btn iv-btn--outline iv-btn--on-blue iv-dest__book" aria-hidden="true">{book}</span>
      <Button variant="outline" className="iv-dest__view" href={`/trips/${slug}`} aria-label={`${tr('View details')}: ${name}`}>{tr('View details')}</Button>
    </article>
  )
}

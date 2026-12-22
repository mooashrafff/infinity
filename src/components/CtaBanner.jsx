import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Headline } from './Headline'
import { Button } from './Button'
import { useContent } from '../lib/content'
import { path, tr } from '../lib/lang'

// The end of the About page: the three ways to work with us, trips, events and brands.
const ways = [
  { name: 'Plan a trip', meta: 'Group and custom trips', to: '/trips' },
  { name: 'Plan an event', meta: 'From idea to reality', to: '/events' },
  { name: 'Work with us', meta: 'Marketing and partnerships', to: '/marketing' },
]

export function CtaBanner() {
  const c = useContent('cta')
  if (c.hidden) return null
  return (
    <section className="iv-cta">
      <div className="iv-cta__lead">
        <Headline as="h2" size="l" tone="white">{c.title}<span className="iv-cta__dot">.</span></Headline>
        <Button variant="highlight" href="/contact">{c.button}</Button>
      </div>
      <ul className="iv-cta__list">
        {ways.map(({ name, meta, to }) => (
          <li key={to}>
            <Link className="iv-cta__row" to={path(to)}>
              <span className="iv-cta__name">{tr(name)}</span>
              <span className="iv-cta__meta">{tr(meta)}</span>
              <ArrowUpRight size={22} strokeWidth={2.25} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

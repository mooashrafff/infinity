import { Camera, Gift, PartyPopper, Tag } from 'lucide-react'
import { Headline } from './Headline'
import { PartnerForm } from './PartnerForm'
import { useContent } from '../lib/content'

// icon and colour by position, repeating after four cards
const looks = [[Gift, 'blue'], [Camera, 'lime'], [PartyPopper, 'grey'], [Tag, 'black']]

export function Partners() {
  const c = useContent('partners')
  return (
    <section className="iv-partners" id="partners">
      <Headline as="h2" size="l" kicker={c.kicker}>{c.title}</Headline>
      <div className="iv-partners__grid">
        {c.items.map((x, i) => [x, ...looks[i % looks.length]]).map(([{ title, body }, Icon, tone], i) => (
          <article key={i} className={`iv-partners__card iv-partners__card--${tone}`}>
            <span className="iv-partners__icon"><Icon size={26} strokeWidth={2.25} aria-hidden="true" /></span>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
      <PartnerForm />
    </section>
  )
}

import { useContent } from '../lib/content'
import { path } from '../lib/lang'

// the grey deal box shows only while there is an offer
export function OfferBar() {
  const c = useContent('offer')
  return (
    <section className="iv-offer" aria-label={c.button}>
      {c.big && (
        <div className="iv-offer__deal">
          <span className="iv-offer__big">{c.big}</span>
          {c.small && <span className="iv-offer__small">{c.small}</span>}
        </div>
      )}
      <a className="iv-offer__cta" href={path('/destinations')}>{c.button} <span className="iv-offer__arrow" aria-hidden="true">→</span></a>
    </section>
  )
}

import { Headline } from '../components/Headline'
import { Button } from '../components/Button'
import { CountUp } from '../components/Numbers'
import { MarketingServices } from '../components/MarketingServices'
import { Partners } from '../components/Partners'
import { Faq } from '../components/Faq'
import { useContent, waLink } from '../lib/content'
import { tr } from '../lib/lang'

export default function MarketingPage() {
  const c = useContent('marketing')
  const { whatsapp } = useContent('contact')
  return (
    <>
      <section className="iv-mkt">
        <div className="iv-mkt__head">
          <Headline as="h1" size="xl" kicker={c.kicker}>{c.title}<span className="iv-dot">.</span></Headline>
          <p className="body-l">{c.text}</p>
        </div>
        <div className="iv-mkt__reach">
          <p className="iv-mkt__number"><CountUp to={c.number} suffix="+" /></p>
          <div className="iv-mkt__about">
            <h2>{c.reach}</h2>
            <p className="body-l">{c.reach_text}</p>
            <div className="iv-mkt__actions">
              <Button href={waLink(whatsapp, tr('Hi Infinity Vibes! I would like to know more about your marketing services.'))} target="_blank" rel="noreferrer">{c.button}</Button>
              <Button variant="outline" href="#partners">{tr('Become a partner')}</Button>
            </div>
          </div>
        </div>
      </section>
      <MarketingServices />
      <Partners />
      <Faq topic="Partners & sponsors" />
    </>
  )
}

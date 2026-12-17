import { Navigate, useLocation } from 'react-router-dom'
import { Headline } from '../components/Headline'
import { Button } from '../components/Button'
import { CountUp } from '../components/Numbers'
import { StudentNetwork } from '../components/StudentNetwork'
import { MarketingProof } from '../components/MarketingProof'
import { MarketingServices } from '../components/MarketingServices'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'

export default function MarketingPage() {
  const { hash } = useLocation()
  const c = useContent('marketing')
  if (hash === '#partners') return <Navigate to="/partners" replace /> // links shared before partners got their own page
  return (
    <>
      <section className="iv-mkt">
        <div className="iv-mkt__head">
          <Headline as="h1" size="xl" tone="white" kicker={c.kicker}>{c.title}</Headline>
          <p className="body-l">{c.text}</p>
          <div className="iv-mkt__actions">
            <Button variant="highlight" href="/contact">{c.button}</Button>
            <Button variant="outline" href="/partners" className="iv-btn--on-blue">{tr('Become a partner')}</Button>
          </div>
        </div>
        <StudentNetwork label={tr('Your brand')} />
        <div className="iv-mkt__reach">
          <p className="iv-mkt__number"><CountUp to={c.number} suffix="+" /></p>
          <h2>{c.reach}</h2>
          <p>{c.reach_text}</p>
        </div>
      </section>
      <MarketingProof />
      <MarketingServices />
    </>
  )
}

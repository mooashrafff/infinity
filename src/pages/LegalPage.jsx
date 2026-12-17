import { Headline } from '../components/Headline'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'

export default function LegalPage({ doc }) {
  const { title, updated, intro, sections } = useContent(doc)
  return (
    <article className="iv-legal">
      <Headline as="h1" size="l" kicker={tr('Legal')}>{title}<span className="iv-dot">.</span></Headline>
      <p className="caption">{tr('Last updated {date}', { date: updated })}</p>
      <p className="body-l">{intro}</p>
      {sections.map((s, i) => (
        <section key={i}>
          <h2>{i + 1}. {s.h}</h2>
          {s.p.map((t, j) => <p key={j} className="body">{t}</p>)}
        </section>
      ))}
    </article>
  )
}

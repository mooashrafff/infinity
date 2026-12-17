import { Headline } from '../components/Headline'
import { useContent } from '../lib/content'

export default function LegalPage({ doc }) {
  const { title, updated, intro, sections } = useContent(doc)
  return (
    <article className="iv-legal">
      <Headline as="h1" size="l" kicker="Legal">{title}<span className="iv-dot">.</span></Headline>
      <p className="caption">Last updated {updated}</p>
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

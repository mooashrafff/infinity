import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Armchair, BadgeCheck, Building2, CalendarClock, Camera, Check, ClipboardList, Gift, Handshake, Megaphone, Mic, Palette, Route, ShieldCheck, Speaker, Ticket, Truck, Users, Utensils } from 'lucide-react'
import { Button } from '../components/Button'
import { pages } from '../data/seo'
import { eventHead } from '../lib/events'
import { useContent, useEvents, waLink } from '../lib/content'
import { setSeo } from '../lib/seo'
import { isAr, tr } from '../lib/lang'

// One page per event, as a case study: the events of src/data/caseStudies.js and of /admin -> Events.
// A part without content is left out. Only say what Infinity Vibes really did at the event.
const icons = { list: ClipboardList, vip: BadgeCheck, access: ShieldCheck, flow: Route, seat: Armchair, team: Users }
// the lines of an event from /admin get an icon from their words (English, as saved)
const guess = [
  [/vip/i, BadgeCheck], [/operation|on-ground/i, Users],
  [/stage|light|sound|screen|production|audio/i, Speaker], [/venue|supplier|location/i, Building2],
  [/invitation|registration|ticket|check-in|attendance/i, Ticket], [/schedul|timing|agenda|activit/i, CalendarClock],
  [/competition|giveaway|gift|prize/i, Gift], [/sponsor|partner/i, Handshake], [/marketing|social|ugc|promot|media/i, Megaphone],
  [/photo|video|film|content/i, Camera], [/access|security|entry|gate/i, ShieldCheck],
  [/seat/i, Armchair], [/flow|arrival|departure/i, Route], [/usher|team|staff|host/i, Users], [/guest|list/i, ClipboardList],
  [/catering|food|drink/i, Utensils], [/transport|bus|logistic/i, Truck], [/speaker|mc|present/i, Mic],
  [/design|brand|decor|concept/i, Palette], [/plan|organi|coordinat|execution|manag/i, ClipboardList],
]
const iconFor = ({ icon, title }) => icons[icon] ?? guess.find(([re]) => re.test(title))?.[1] ?? Check

export default function CaseStudyPage({ notFound }) {
  const { slug } = useParams()
  const ev = useEvents().find((e) => e.slug === slug)
  const { whatsapp } = useContent('contact')
  // events of the admin set their own title; the case studies have theirs in seo.js
  useEffect(() => { if (ev && !pages[ev.path]) setSeo(eventHead(ev, tr)) }, [ev])
  if (!ev) return notFound

  const name = tr(ev.name)
  const { cover, gallery = [], team, duties = [], paragraphs = [] } = ev
  const lines = !duties.some((d) => d.body) // only lines (events of /admin): the line is the title, not in capitals
  return (
    <article className="iv-cs" data-theme-cs={ev.theme ?? 'brand'}>
      <header className={`iv-cs__hero${cover ? ' iv-cs__hero--photo' : ''}`}>
        {cover && <img className="iv-cs__cover" src={cover} alt={ev.coverAlt ? tr(ev.coverAlt, { name }) : tr('Infinity Vibes in Egypt: {name}', { name })} fetchPriority="high" />}
        <div className="iv-cs__hero-in">
          <Link className="iv-cs__back" to="/events"><ArrowLeft size={18} aria-hidden="true" />{tr('All events')}</Link>
          <p className="iv-cs__tag">{tr('Case study')}{ev.tag && <> · {tr(ev.tag)}</>}</p>
          {ev.arabicName && !isAr && <p className="iv-cs__ar" lang="ar" dir="rtl">{ev.arabicName}</p>}
          <h1 className="iv-cs__name">{name}</h1>
          {ev.line && <p className="iv-cs__line">{tr(ev.line)}</p>}
          {ev.facts.length > 0 && (
            <dl className="iv-cs__facts">
              {ev.facts.map(([k, v]) => <div key={k}><dt>{tr(k)}</dt><dd>{tr(v)}</dd></div>)}
            </dl>
          )}
        </div>
        <span className="iv-cs__band" aria-hidden="true"><i /><i /><i /></span>
      </header>

      {paragraphs.length > 0 && (
        <section className="iv-cs__overview iv-cs__rise" aria-labelledby="cs-overview">
          {ev.overviewTitle
            ? <><p className="iv-cs__kicker">{tr('Project overview')}</p><h2 id="cs-overview">{tr(ev.overviewTitle)}</h2></>
            : <h2 id="cs-overview" className="iv-cs__kicker">{tr('Project overview')}</h2>}
          <div className={`iv-cs__cols${paragraphs.length === 1 ? ' iv-cs__cols--one' : ''}`}>
            {paragraphs.map((p) => <p key={p}>{tr(p)}</p>)}
          </div>
          {ev.role && <p className="iv-cs__role"><b>{tr('Our role')}</b>{tr(ev.role)}</p>}
        </section>
      )}

      {duties.length > 0 && (
        <section className="iv-cs__duties" aria-labelledby="cs-duties">
          <div className="iv-cs__head">
            {ev.dutiesTitle
              ? <><p className="iv-cs__kicker">{tr('Our responsibilities')}</p><h2 id="cs-duties">{tr(ev.dutiesTitle)}</h2></>
              : <><p className="iv-cs__kicker">{tr('Our responsibilities')}</p><h2 id="cs-duties">{tr('What we did')}<span className="iv-dot">.</span></h2></>}
          </div>
          <ol className={`iv-cs__cards${lines ? ' iv-cs__cards--lines' : ''}`}>
            {duties.map(({ icon, title, body }, i) => {
              const Icon = iconFor({ icon, title })
              return (
                <li key={title} className="iv-cs__card iv-cs__rise">
                  <span className="iv-cs__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <Icon className="iv-cs__icon" size={30} strokeWidth={1.75} aria-hidden="true" />
                  <h3>{tr(title)}</h3>
                  {body && <p>{tr(body)}</p>}
                </li>
              )
            })}
          </ol>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="iv-cs__gallery" aria-labelledby="cs-gallery">
          <div className="iv-cs__head">
            <p className="iv-cs__kicker">{tr('Event gallery')}</p>
            <h2 id="cs-gallery">{tr('From the venue.')}</h2>
          </div>
          <ul className={`iv-cs__grid iv-cs__grid--${gallery.length > 5 ? 'more' : gallery.length}`}>
            {gallery.map(({ src, caption }, i) => (
              <li key={src} className="iv-cs__rise">
                <figure>
                  <img src={src} alt={caption ? tr(caption) : tr('{name}, photo {n}', { name, n: i + 1 })} loading="lazy" />
                  {caption && <figcaption>{tr(caption)}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      {team && (
        <section className="iv-cs__team" aria-labelledby="cs-team">
          <img className="iv-cs__rise" src={team} alt={ev.teamAlt ? tr(ev.teamAlt) : tr('The Infinity Vibes team at {name}', { name })} loading="lazy" />
          <div className="iv-cs__team-text iv-cs__rise">
            <p className="iv-cs__kicker">{tr('The team on the ground')}</p>
            <h2 id="cs-team">{tr(ev.teamTitle || 'The people behind it.')}</h2>
            {ev.teamText && <p>{tr(ev.teamText)}</p>}
          </div>
        </section>
      )}

      <section className="iv-cs__close" aria-labelledby="cs-close">
        <h2 id="cs-close" className="iv-cs__rise">{tr(ev.closing || 'Have an event in mind?')}</h2>
        <div className="iv-cs__actions">
          <Button variant="highlight" href={waLink(whatsapp, tr(ev.whatsapp ?? 'Hi Infinity Vibes! I would like to plan an event with you.'))} target="_blank" rel="noreferrer">{tr('Plan your event with us')}</Button>
          <Button variant="outline" href="/events">{tr('All events')}</Button>
        </div>
      </section>
    </article>
  )
}

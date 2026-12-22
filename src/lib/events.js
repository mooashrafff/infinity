// Every event has its own page at /events/<name>: the ones written in src/data/caseStudies.js first, then the events of /admin.
// Plain functions, so the build can use them too (vite.config.js makes a page per event for Google).
import { caseStudies } from '../data/caseStudies'
import { photoUrl } from './head'

const slugify = (s = '') => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70)

// an event from /admin -> the same shape as a case study. The address comes from the English name
function fromAdmin(e, slug) {
  const photos = (e.photos ?? []).filter(Boolean).map(photoUrl)
  const cover = e.cover ? photoUrl(e.cover) : photos[0] ?? ''
  return {
    admin: true, guests: e.guests,
    slug, path: `/events/${slug}`, name: e.name, short: e.name, place: e.place, tag: e.date, line: e.line,
    card: e.about,
    facts: [['Client', e.client], ['Date', e.date], ['Place', e.place], ['Guests', e.guests], ['Category', e.category]].filter(([, v]) => v),
    paragraphs: (e.about ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
    duties: (e.did ?? []).filter(Boolean).map((title) => ({ title })),
    cover, gallery: photos.filter((p) => p !== cover).map((src) => ({ src })),
    team: e.team ? photoUrl(e.team) : '', teamText: e.team_text, closing: e.closing,
  }
}

// content = all saved content as it is in the database (English): the texts are translated on the page,
// and the addresses stay the same in both languages
export function allEvents(content = {}) {
  const saved = content.events?.hidden ? [] : content.events?.items ?? []
  const used = new Set(caseStudies.map((c) => c.slug))
  const own = saved.map((e, i) => {
    const base = slugify(e.name) || `event-${i + 1}`
    let slug = base
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`
    used.add(slug)
    return fromAdmin(e, slug)
  })
  return [...caseStudies, ...own]
}

// title and description for Google and link previews. t = translate
export function eventHead(ev, t) {
  const name = t(ev.name)
  const about = ev.paragraphs[0] ? t(ev.paragraphs[0]) : ''
  const description = about.length > 160 ? `${about.slice(0, about.lastIndexOf(' ', 155))}...` : about || t('{name}, an event by Infinity Vibes in Egypt.', { name })
  return { path: ev.path, title: t('{name} | Infinity Vibes', { name }), description, image: ev.cover ? new URL(ev.cover, 'https://www.infinityvibes.net').href : undefined }
}

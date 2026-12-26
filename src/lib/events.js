// Every event of /admin -> Events has its own page at /events/<address>.
// Plain functions, so the build can use them too (vite.config.js makes a page per event for Google).
import { withNewEvents } from '../data/caseStudies'
import { photoUrl } from './head'

const slugify = (s = '') => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70)
const lines = (v) => (Array.isArray(v) ? v : []).map((x) => (typeof x === 'string' ? x.trim() : x)).filter(Boolean)

// an event as saved in /admin -> what the page shows. The texts stay in English: the page translates them
function toPage(e, slug) {
  const pics = lines(e.photos).map(photoUrl)
  const captions = lines(e.captions)
  const cover = e.cover ? photoUrl(e.cover) : pics[0] ?? ''
  const paragraphs = (e.about ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  const cards = (e.cards ?? []).filter((c) => c.title)
  return {
    admin: true, slug, path: `/events/${slug}`,
    theme: e.theme === 'Red & green' ? 'palestine' : 'brand',
    name: e.name, short: e.short || e.name, arabicName: e.arabic_name, place: e.place, tag: e.date, line: e.line, guests: e.guests,
    card: e.card || paragraphs[0],
    facts: [['Client', e.client], ['Date', e.date], ['Place', e.place], ['Guests', e.guests], ['Category', e.category]].filter(([, v]) => v),
    overviewTitle: e.overview_title, paragraphs, role: e.role,
    dutiesTitle: e.duties_title,
    duties: cards.length ? cards.map(({ title, body }) => ({ title, body })) : lines(e.did).map((title) => ({ title })),
    cover,
    gallery: pics.map((src, i) => ({ src, caption: captions[i] })).filter((p) => p.src !== cover),
    team: e.team ? photoUrl(e.team) : '', teamTitle: e.team_title, teamText: e.team_text,
    closing: e.closing, whatsapp: e.whatsapp, searchTitle: e.search_title, searchText: e.search_text,
  }
}

// content = all saved content as it is in the database (English)
export function allEvents(content = {}) {
  const value = content.events ?? {}
  if (value.hidden) return []
  const saved = (withNewEvents(value) ?? value).items ?? [] // with the events of caseStudies.js, until /admin has saved them
  const used = new Set()
  return saved.filter((e) => e?.name).map((e, i) => {
    const base = slugify(e.address || e.name) || `event-${i + 1}`
    let slug = base
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`
    used.add(slug)
    return toPage(e, slug)
  })
}

// title and description for Google and link previews. t = translate
export function eventHead(ev, t) {
  const name = t(ev.short)
  const about = ev.paragraphs[0] ? t(ev.paragraphs[0]) : ''
  const description = ev.searchText ? t(ev.searchText) : about.length > 160 ? `${about.slice(0, about.lastIndexOf(' ', 155))}...` : about || t('{name}, an event by Infinity Vibes in Egypt.', { name })
  return { path: ev.path, title: ev.searchTitle ? t(ev.searchTitle) : t('{name} | Infinity Vibes', { name }), description, image: ev.cover ? new URL(ev.cover, 'https://www.infinityvibes.net').href : undefined }
}

// What search engines and link previews (WhatsApp, Instagram) read in the <head>. Plain functions without browser or Vite code,
// because three places use them: the app, the build (vite.config.js) and Cloudflare (functions/), which fills in trip pages live.
import { SITE, arPath } from '../data/seo.js'

// everything the site shows about a trip. `*` keeps it working before newer columns are added
export const tripQuery = 'trips?published=eq.true&order=sort&select=*,'
  + 'trip_options(id,label,departures(*)),packages(*)'
  + '&trip_options.order=sort&trip_options.departures.order=departs_on&packages.order=sort'

// Every duration with its own hotels (a package without option_id is for all of them). A duration that still misses its dates or hotels
// stays off the site as long as another one is ready, so the team can fill in a new one in peace
export function withHotels(t) {
  const all = t.trip_options.map((o) => ({ ...o, packages: t.packages.filter((p) => (p.option_id ?? o.id) === o.id) }))
  const ready = all.filter((o) => o.departures.length && o.packages.length)
  if (!ready.length) return { ...t, trip_options: all }
  return { ...t, trip_options: ready, packages: t.packages.filter((p) => ready.some((o) => o.packages.includes(p))) }
}

// trips.cover_image / images hold a path in the "trips" Storage bucket ('dahab/cover.webp'), a full URL, or a site path ('/imgs/x.jpg')
// uploaded photos come from our own address (photoFile.js), so Google Images can show them
export const photoUrl = (v) => (/^(https?:)?\/|^data:/.test(v) ? v : `/photos/${v.split('/').map(encodeURIComponent).join('/')}`)

const full = (url) => (url.startsWith('/') ? SITE + url : url)

// seats left per departure, only for dates with a limit: { id: 4 }. Booking numbers themselves stay private
export const seatMap = (rows) => Object.fromEntries((Array.isArray(rows) ? rows : []).map((r) => [r.departure_id, r.seats_left]))

// places left on a date: 0 = sold out (full, or closed by the team for the date or the whole trip), null = no limit
export const placesLeft = (trip, d, seats) => (trip.sold_out || d.sold_out ? 0 : seats[d.id] ?? null)

const FEW = 5

// soon: no dates yet, full: every date is sold out, few: up to 5 places in total, open: the rest
export function availability(left, closed) {
  if (closed) return 'full'
  if (!left.length) return 'soon'
  const free = left.filter((n) => n !== 0)
  if (!free.length) return 'full'
  return free.every((n) => n != null) && free.reduce((a, b) => a + b, 0) <= FEW ? 'few' : 'open'
}

// trip = a row from tripQuery, t = translate(text, values)
export function tripHead({ trip: row, seats, t, lang }) {
  const trip = withHotels(row)
  const locale = lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'
  const name = t(trip.name)
  const path = `/trips/${trip.slug}`
  const url = SITE + (lang === 'ar' ? arPath(path) : path)
  const lengths = trip.trip_options.map((o) => t(o.label)).filter(Boolean).join(` ${t('or')} `)
  const departures = trip.trip_options.flatMap((o) => o.departures).sort((a, b) => a.departs_on.localeCompare(b.departs_on))
  const priced = trip.packages.filter((p) => p.price_egp != null)
  const day = (iso) => new Date(`${iso}T00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long' })
  const state = availability(departures.map((d) => placesLeft(trip, d, seats)), trip.sold_out)
  const facts = [
    priced.length && t('From {price} EGP per person.', { price: Math.min(...priced.map((p) => p.price_egp)).toLocaleString('en-US') }),
    state === 'full' ? `${t('Sold out')}.` : departures.length && `${t('Next trip: {date}', { date: day(departures.find((d) => placesLeft(trip, d, seats) !== 0).departs_on) })}.`,
  ].filter(Boolean)
  const description = [t('Join the Infinity Vibes group trip from Cairo to {name}.', { name: lengths ? `${name} (${lengths})` : name }), ...facts, t('Locals and visitors from abroad are welcome.'), state !== 'full' && t('Book your place online.')].filter(Boolean).join(' ')
  const pictures = [trip.cover_image, ...trip.images].filter(Boolean).map((v) => full(photoUrl(v)))
  return {
    path,
    title: t('{name} Trip from Cairo, Egypt | Infinity Vibes', { name }),
    description,
    image: pictures[0],
    data: {
      '@context': 'https://schema.org',
      '@type': 'TouristTrip',
      name,
      description: trip.description ? t(trip.description) : description,
      url,
      touristType: ['Solo travellers', 'Young travellers', 'International visitors to Egypt'],
      ...(pictures.length && { image: pictures }),
      provider: { '@id': `${SITE}/#business` },
      ...(departures.length && {
        subTrip: departures.map((d) => ({ '@type': 'Trip', name: `${name}, ${day(d.departs_on)}`, departureTime: d.departs_on, provider: { '@id': `${SITE}/#business` } })),
      }),
      ...(priced.length && {
        offers: priced.map((p) => ({
          '@type': 'Offer', name: t(p.name), price: p.price_egp, priceCurrency: 'EGP', url,
          availability: `https://schema.org/${{ full: 'SoldOut', few: 'LimitedAvailability', open: 'InStock', soon: 'PreOrder' }[state]}`,
        })),
      }),
    },
  }
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// the two languages of a page, so Google shows each visitor the right one
export const versions = (path) => [['en', SITE + path], ['ar', SITE + arPath(path)], ['x-default', SITE + path]]

// Fills the part of index.html between the seo marks, so it can be done again on a page that already has one.
// path = null: a page that should not be in search results
export function pageHtml(html, { lang = 'en', path, title, description, image = `${SITE}/imgs/og.jpg`, data, body }) {
  const url = path && SITE + (lang === 'ar' ? arPath(path) : path)
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    ...(path ? [
      `<link rel="canonical" href="${url}" />`,
      `<meta property="og:url" content="${url}" />`,
      ...versions(path).map(([l, href]) => `<link rel="alternate" hreflang="${l}" href="${href}" />`),
    ] : ['<meta name="robots" content="noindex" />']),
    ...(data ? [`<script type="application/ld+json" id="iv-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n    ')
  let out = html
    .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => `<!--seo-->\n    ${head}\n    <!--/seo-->`)
    .replace(/<html[^>]*>/, lang === 'ar' ? '<html lang="ar" dir="rtl">' : '<html lang="en">')
  if (body) out = out.replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
  return out
}

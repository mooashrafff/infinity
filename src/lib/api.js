import { contentPromise } from './content'
import { availability, photoUrl, placesLeft, seatMap, tripQuery, withHotels } from './head'
import { isAr, locale, tr, trAll } from './lang'

// Plain PostgREST calls to Supabase, no client lib. Schema: supabase/migrations
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export async function rest(path, init = {}) {
  if (!url || !key) throw new Error('The site is not connected to its database yet.')
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...init.headers },
  })
  const body = await res.json().catch(() => null)
  // raise exception messages from create_reservation are written for guests, show them as is
  if (!res.ok) throw new Error(res.status < 500 && body?.code === 'P0001' ? body.message : 'Something went wrong, please try again.')
  return body
}

export const photo = photoUrl

// if our own address can't give a photo (functions/photos), it still comes straight from the storage
export const photoRescue = () => document.addEventListener('error', ({ target: img }) => {
  const path = img.tagName === 'IMG' && img.getAttribute('src')?.match(/^\/photos\/(.+)/)?.[1]
  if (path && url) img.src = `${url}/storage/v1/object/public/trips/${path}`
}, true)

// places left on the dates that have a limit. If it can't be read the dates simply show as available: booking checks again
let left
export const seatsPromise = () => (left ??= rest('rpc/seats_left').then(seatMap, () => ({})))

// '4 Days / 3 Nights' stays as it is, two of them become '4 or 5 Days'
const lengths = (labels) => {
  const days = labels.map((l) => l.match(/^\s*(\d+) ?days?\b/i)?.[1])
  const or = ` ${tr('or')} `
  return labels.length > 1 && days.every(Boolean) ? tr('{list} Days', { list: [...new Set(days)].join(or) }) : labels.map((l) => tr(l)).join(or)
}

const toPackage = (p) => ({ id: p.id, name: tr(p.name), board: tr(p.board ?? ''), price: p.price_egp })
const toTrip = (t, seats) => ({
  row: t,
  slug: t.slug,
  name: tr(t.name),
  search: `${t.name} ${tr(t.name)}`.toLowerCase(), // both languages find it
  tone: t.tone,
  image: t.cover_image ? photo(t.cover_image) : undefined,
  images: t.images.map(photo),
  description: tr(t.description ?? ''),
  inclusions: trAll(t.inclusions),
  extras: trAll(t.extras ?? []),
  meeting: t.meeting_point && tr(t.meeting_point),
  lengths: lengths(t.trip_options.map((o) => o.label)),
  options: t.trip_options.map((o) => ({ id: o.id, length: tr(o.label), packages: o.packages.map(toPackage), departures: o.departures.map((d) => ({ ...d, left: placesLeft(t, d, seats) })) })),
  status: availability(t.trip_options.flatMap((o) => o.departures.map((d) => placesLeft(t, d, seats))), t.sold_out),
  packages: t.packages.map(toPackage),
})

// one fetch per page load, shared by every component. A failure stays cached (React's use() needs a stable promise), retry = reload
let trips
export const tripsPromise = () => (trips ??= Promise.all([rest(tripQuery), seatsPromise(), isAr && contentPromise()]).then(([rows, seats]) => rows.map((r) => toTrip(withHotels(r), seats))))

// -> reservation id
export const createReservation = (args) => rest('rpc/create_reservation', { method: 'POST', body: JSON.stringify(args) })

// shared by the nav search and the destinations page
export const matches = (trip, q) => trip.search.includes(q.trim().toLowerCase())

export const egp = (n) => `${n.toLocaleString('en-US')} ${tr('EGP')}`

// '2026-11-05' -> '5 November' (date only, so no timezone shift)
export const day = (iso, month = 'long') => new Date(`${iso}T00:00`).toLocaleDateString(locale, { day: 'numeric', month })
export const month = (iso) => new Date(`${iso}T00:00`).toLocaleDateString(locale, { month: 'long' })
export const statusText = { open: 'Available', few: 'Few spots left', full: 'Sold out', soon: 'New dates soon' }
// '14, 21 & 28 January', '30 January & 6 February'
export const dates = (list, style = 'long') => list.map((d, i) => (list[i + 1]?.slice(0, 7) === d.slice(0, 7) ? String(Number(d.slice(8))) : day(d, style))).reduce((out, d, i) => out + (isAr ? ' و' : i < list.length - 1 ? ', ' : ' & ') + d)
export const nextDeparture = (trip) => trip.options
  .flatMap((o) => o.departures.filter((d) => d.left !== 0).map((d) => ({ date: d.departs_on, length: o.length })))
  .sort((a, b) => a.date.localeCompare(b.date))[0]
